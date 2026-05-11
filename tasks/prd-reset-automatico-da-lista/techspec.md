# Tech Spec — Automatic Vote List Reset

## Overview

Adds an optional time-based auto-reset to the Firestore `names` collection. A new singleton module `lib/reset-scheduler.ts` holds all timer state. The only code change outside of that module is a single call in `POST /api/names` after a successful `addDoc`. When `RESET_INTERVAL_MINUTES` is absent or invalid the system is behaviourally identical to today.

---

## Architecture

```
POST /api/names (route.ts)
  → addDoc succeeds
  → resetScheduler.notifyNameAdded()        ← new, fire-and-forget
      └─ if intervalMs is null → no-op
         if timer already active  → no-op
         else → setTimeout(executeReset, intervalMs), store handle on globalThis

setTimeout fires (executeReset):
  → g.__resetTimer = null          ← cleared before async work
  → getDocs(collection(db, 'names'))
  → writeBatch: delete all docs in chunks of 500
  → commit batches serially
  → on error: console.error('[ResetScheduler] failed to reset names', err)
```

### Singleton anchoring in Next.js dev mode

Module-level variables are reset on hot-reload. Timer state is anchored on `globalThis` to survive re-evaluations and guarantee at most one active timer per process:

```typescript
const g = globalThis as typeof globalThis & {
  __resetTimer?: NodeJS.Timeout | null;
};
```

---

## Component Design

### `lib/reset-scheduler.ts` (new)

**Public interface:**

```typescript
export interface IResetScheduler {
  notifyNameAdded(): void;
}

export const resetScheduler: IResetScheduler;
```

**Module-load behaviour:**

```typescript
const MS_PER_MINUTE = 60_000;

const raw = process.env.RESET_INTERVAL_MINUTES;
const parsed = parseInt(raw ?? '', 10);
const intervalMs: number | null =
  Number.isFinite(parsed) && parsed > 0 ? parsed * MS_PER_MINUTE : null;
```

`intervalMs` is computed once. If `null`, every `notifyNameAdded()` call is a no-op.

**`notifyNameAdded()` logic:**

1. `if (intervalMs === null) return`
2. `if (g.__resetTimer != null) return`  ← timer already armed; no double-arm
3. `g.__resetTimer = setTimeout(executeReset, intervalMs)`

**`executeReset()` logic:**

1. `g.__resetTimer = null`  ← cleared first to avoid edge cases on rapid re-entry
2. `const snapshot = await getDocs(collection(db, 'names'))`
3. Chunk `snapshot.docs` into arrays of `MAX_BATCH_SIZE` (500)
4. For each chunk: create `writeBatch`, call `batch.delete(doc.ref)` for every doc, `await batch.commit()`
5. Wrap steps 2–4 in `try/catch`; on error log with `console.error('[ResetScheduler] failed to reset names', err)`

**Constants (module-scoped):**

```typescript
const MS_PER_MINUTE = 60_000;
const MAX_BATCH_SIZE = 500;
```

### `app/api/names/route.ts` (modified)

One import and one call added after the successful `addDoc` response is assembled:

```typescript
import { resetScheduler } from '@/lib/reset-scheduler';

// existing: const docRef = await addDoc(...)
resetScheduler.notifyNameAdded();
// existing: return NextResponse.json(...)
```

The call is synchronous and never throws — the scheduler catches its own async errors internally.

---

## Data Models

No new Firestore collections or document schemas. The scheduler reads and deletes from the existing `names` collection using the shape already defined in `lib/types.ts`.

---

## Environment Configuration

| Variable | Expected value | Behaviour when absent/invalid |
|---|---|---|
| `RESET_INTERVAL_MINUTES` | Positive integer string (`"30"`) | Feature disabled; no timer, no Firestore calls |

Invalid values (non-numeric, `"0"`, negative, empty string) are treated identically to absent.

---

## Integration Points

| From | To | Contract |
|---|---|---|
| `POST /api/names` route | `resetScheduler.notifyNameAdded()` | Synchronous, void, never throws |
| `executeReset` | Firestore `names` collection | `getDocs` + `writeBatch` using `firebase/firestore/lite` and `db` from `lib/firebase-server.ts` |

**Failure modes:**

| Failure | Impact | Recovery |
|---|---|---|
| Firestore throws during reset | Error logged; `g.__resetTimer` already null; next insertion re-arms timer | Self-healing on next name insertion |
| Server restart while timer is pending | Timer lost (in-memory only; per PRD "Fora de Escopo") | Next insertion re-arms from scratch — consistent with RF-06 |
| `writeBatch` partial commit (network split mid-batch) | Some docs deleted, some remain | Subsequent reset (after next insertion re-arms) will clean the remainder |

---

## Impact Analysis

| File | Change | Risk |
|---|---|---|
| `lib/reset-scheduler.ts` | New module | Low — isolated, no callers except `names/route.ts` |
| `app/api/names/route.ts` | +1 import, +1 fire-and-forget call | Low — does not alter response shape or timing |
| `tests/lib/reset-scheduler.spec.ts` | New test file | — |
| `tests/api/names.spec.ts` | Add scheduler mock + 2 assertions | Low |
| `lib/constants.ts` | No change needed | — |

No frontend changes. No changes to vote route. No schema migrations.

---

## Testing Strategy

### `tests/lib/reset-scheduler.spec.ts` (new)

Use `jest.useFakeTimers()` to control `setTimeout` without real waiting.

**Mock setup (file-level):**

```typescript
jest.mock('firebase/firestore/lite', () => ({
  collection: jest.fn(),
  getDocs: jest.fn(),
  writeBatch: jest.fn(),
}));
jest.mock('@/lib/firebase-server', () => ({ db: {} }));
```

`globalThis.__resetTimer` must be explicitly set to `null` inside each `it` block before re-importing the module (use `jest.resetModules()` to force a fresh module evaluation per test group, isolating `intervalMs`).

**Test cases:**

| Scenario | Assert |
|---|---|
| `RESET_INTERVAL_MINUTES` absent | `notifyNameAdded()` is no-op; `setTimeout` not called |
| `RESET_INTERVAL_MINUTES=0` | Same no-op |
| `RESET_INTERVAL_MINUTES=-1` | Same no-op |
| `RESET_INTERVAL_MINUTES=abc` | Same no-op |
| First `notifyNameAdded()` with valid interval | `setTimeout` called once with correct `intervalMs` |
| Second `notifyNameAdded()` before timer fires | `setTimeout` still called only once (no double-arm) |
| Timer fires with 0 docs | `getDocs` called; no `writeBatch`; `g.__resetTimer` is null |
| Timer fires with ≤500 docs | One batch committed; all `deleteDoc` refs passed |
| Timer fires with >500 docs | Two batches committed serially |
| `notifyNameAdded()` after timer fires | Timer re-armed (new `setTimeout`) |
| Firestore `getDocs` throws | `console.error` called with `'[ResetScheduler] failed to reset names'`; `g.__resetTimer` is null |

### `tests/api/names.spec.ts` (modified)

Add at file level:

```typescript
jest.mock('@/lib/reset-scheduler', () => ({
  resetScheduler: { notifyNameAdded: jest.fn() },
}));
```

Add two assertions inside existing `it` blocks:
- `returns 201 on valid name` → `expect(resetScheduler.notifyNameAdded).toHaveBeenCalledTimes(1)`
- `returns 400 when name is empty` → `expect(resetScheduler.notifyNameAdded).not.toHaveBeenCalled()`

---

## Observability

This is a Next.js app; `nbra-logger` is not available. Logging follows the existing route handler convention (`console.error`).

| Event | Level | Message |
|---|---|---|
| Reset executes (all docs deleted) | — | No log — silent per RF-10 |
| Reset fails (Firestore error) | `console.error` | `[ResetScheduler] failed to reset names` + error object |
| Feature disabled at load | — | No log |

No metrics instrumentation — the app has no metrics infrastructure.
