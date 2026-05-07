# Tech Spec — Name Voting

**Date:** 2026-05-07
**Status:** Draft
**PRD:** `tasks/prd-votacao-de-nomes/prd.md`

---

## Resumo Executivo

Single-page Next.js 14 (App Router) application where anonymous visitors suggest names and cast a single vote per browser session. The frontend subscribes directly to Firestore's `onSnapshot` for live scoreboard updates, while name suggestions and votes are processed through Next.js API Routes using the Firebase client SDK for server-side validation. The one-vote limit is enforced client-side via `localStorage` — no server-side enforcement is needed per the PRD's explicit scope decision.

---

## Arquitetura do Sistema

### Visão Geral dos Componentes

**Frontend — Next.js App Router**
- `app/page.tsx` — page shell (server component); mounts client components
- `components/NameList.tsx` — subscribes to Firestore `onSnapshot`; renders names sorted by votes descending
- `components/NameItem.tsx` — single name row with vote button; button is disabled when `votedId` is set
- `components/SuggestForm.tsx` — controlled input (max 50 chars), client-side validation before submit, posts to `/api/names`
- `hooks/useVoting.ts` — reads/writes `localStorage`; exposes `votedId` and `castVote(id)`

**Backend — Next.js API Routes**
- `app/api/names/route.ts` — `POST`: validates name (1–50 chars), writes new document to Firestore
- `app/api/names/[id]/vote/route.ts` — `POST`: atomically increments `votes` field via Firestore `increment()`

**Firebase**
- Firestore collection `names`; documents `{ name, votes, createdAt }`
- Client SDK initialized once in `lib/firebase.ts`; shared by both API Routes and client `onSnapshot`

---

## Design de Implementação

### Interfaces Principais

```typescript
// lib/types.ts
import type { Timestamp } from 'firebase/firestore';

export interface NameDocument {
  id: string;
  name: string;
  votes: number;
  createdAt: Timestamp;
}

// hooks/useVoting.ts
export interface UseVotingReturn {
  votedId: string | null;
  castVote: (id: string) => void;
}
```

### Modelos de Dados

**Firestore collection: `names`**

| Field | Type | Notes |
|-------|------|-------|
| `name` | `string` | 1–50 chars; set on creation |
| `votes` | `number` | starts at `0`; incremented atomically with `increment(1)` |
| `createdAt` | `Timestamp` | `serverTimestamp()` on creation; used for tiebreaking sort |

**`localStorage`**

| Key | Value |
|-----|-------|
| `name_vote` | Firestore document ID of the voted name, or absent if not yet voted |

### Endpoints de API

| Method | Path | Success | Body |
|--------|------|---------|------|
| `POST` | `/api/names` | `201 Created` | `{ name: string }` |
| `POST` | `/api/names/[id]/vote` | `204 No Content` | — |

**POST /api/names — validation logic:**
1. Guard: empty string → `400 { error: 'Name is required' }`
2. Guard: length > `MAX_NAME_LENGTH` → `400 { error: 'Name exceeds 50 characters' }`
3. Write `{ name, votes: 0, createdAt: serverTimestamp() }` to Firestore

**POST /api/names/[id]/vote — logic:**
1. Resolve document ref from `params.id`
2. Guard: `getDoc` → document does not exist → `404 { error: 'Name not found' }`
3. `updateDoc(ref, { votes: increment(1) })` → `204`

### Validação em Duas Camadas

Name input validation runs at two levels — both layers use the same constants from `lib/constants.ts`:

**Client-side (`SuggestForm`) — runs on submit, before the API call:**
- Show inline error and abort if input is empty: `"Name cannot be empty"`
- Show inline error and abort if length > `MAX_NAME_LENGTH`: `"Name must be 50 characters or fewer"`
- `<input maxLength={MAX_NAME_LENGTH}>` as a hard browser-level cap (secondary UX guard)

**Server-side (API Route) — second line of defense:**
- Re-applies the same empty + length checks independently
- Returns structured `400` errors regardless of what the client sent
- Ensures the constraint holds even if the client validation is bypassed

---

## Pontos de Integração

**Firebase Firestore**
- Package: `firebase` (`^10.x`); ships its own types — no `@types/` install needed
- Init: `lib/firebase.ts` reads `NEXT_PUBLIC_FIREBASE_*` env vars; exports `db` (Firestore instance)
- Real-time reads: `onSnapshot(collection(db, 'names'), callback)` inside `NameList` — unsubscribed on component unmount
- Error mode: `onSnapshot` error callback logs to console; network loss shows stale data (no UX blocker)
- Security rules: allow `read` always; allow `create` if `name` is string and `name.size() <= 50`; allow `update` only for `votes` field; deny `delete`

**Vercel**
- Env vars required: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`
- Set in Vercel dashboard and locally in `.env.local` (not committed)

---

## Abordagem de Testes

### Testes Unitários

**`hooks/useVoting.ts`**
- Returns `null` when `localStorage` is empty
- Returns the stored ID after `castVote(id)` is called
- Mock: `window.localStorage` via `jest-localstorage-mock` or manual `Storage` mock inside `it`

**`app/api/names/route.ts`**
- Returns `400` when name is empty string
- Returns `400` when name exceeds `MAX_NAME_LENGTH`
- Returns `201` on valid name
- Mock: `firebase/firestore` module (`addDoc`, `serverTimestamp`)

**`app/api/names/[id]/vote/route.ts`**
- Returns `404` when document does not exist
- Returns `204` on success
- Mock: `firebase/firestore` module (`getDoc`, `updateDoc`, `increment`)

All mock setup lives inside each `it` block per the mock-locality rule.

### Testes de Integração

Not required for MVP. Firestore interactions are fully covered by mocking the SDK in unit tests.

---

## Sequenciamento de Desenvolvimento

### Ordem de Construção

1. **Firebase setup** — create Firestore project, write security rules, configure `lib/firebase.ts` and env vars
2. **Types + constants** — `lib/types.ts` (`NameDocument`), `lib/constants.ts` (`MAX_NAME_LENGTH`, `STORAGE_KEY`)
3. **API Route: POST /api/names** — validation guards + Firestore `addDoc`
4. **API Route: POST /api/names/[id]/vote** — existence check + `increment(1)`
5. **`useVoting` hook** — `localStorage` read/write
6. **`NameList` component** — `onSnapshot` subscription, sorted display, cleanup on unmount
7. **`NameItem` component** — vote button with accessible label, disabled state
8. **`SuggestForm` component** — controlled input, `maxLength={50}`, accessible label
9. **`app/page.tsx`** — compose components; responsive layout

### Dependências Técnicas

- Firebase project created with Firestore in **Native mode** (not Datastore)
- Vercel project linked to the repository before deploy step
- `.env.local` populated locally before running the dev server

---

## Monitoramento e Observabilidade

- API Routes log errors to `console.error` with class-prefix style: `[NamesRoute]`, `[VoteRoute]`
- `onSnapshot` error callback logs `[NameList] Firestore subscription error` to console
- Vercel deployment logs capture all server-side `console.error` output
- No external logging service required for MVP

---

## Considerações Técnicas

### Decisões Principais

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Next.js router | App Router | Current standard for new projects; server components reduce client bundle |
| Real-time strategy | Firestore `onSnapshot` (client-side) | Native WebSocket-backed push; polling via API Routes would require SSE/long-poll complexity |
| Firestore SDK in API Routes | Client SDK (`firebase`) | No Admin SDK needed; security rules enforce constraints at the database layer |
| Vote enforcement | `localStorage` only | Explicitly resolved in PRD (Q02); server-side enforcement requires auth, which is out of scope |
| List sorting | Client-side by `votes` desc | Low cardinality list; `orderBy('votes', 'desc')` in the `onSnapshot` query is equally viable and preferred to avoid client-side sort on every snapshot |

### Riscos Conhecidos

| Risk | Mitigation |
|------|-----------|
| Vote bypass by clearing localStorage | Accepted per PRD — no mitigation in scope |
| Firestore write race on votes | `increment()` is atomic server-side — no conflict possible |
| Duplicate name suggestions | Out of scope per PRD (RF09, no moderation) |
| Firestore quota exhaustion on viral traffic | Out of scope for MVP; Firestore free tier handles low-traffic personal sites |

### Conformidade com Padrões

Rules aplicáveis a este projeto:

- **`esm-imports`** — all files use `import`/`export`; no `require()`
- **`async-await`** — API route handlers use `async/await` + `try/catch`; no `.then()` chains
- **`no-magic-numbers`** — `MAX_NAME_LENGTH = 50` and `STORAGE_KEY = 'name_vote'` in `lib/constants.ts`
- **`no-any`** — `unknown` in catch blocks; explicit `NameDocument` type for all Firestore payloads
- **`meaningful-names`** — `castVote`, `votedId`, `NameDocument`, `suggestName` as meaningful identifiers
- **`early-return`** — validation guards in API routes return early; no nested `if` wrapping happy path
- **`functions`** — each component and hook has a single responsibility; no side effects in render
- **`error-handling`** — errors bubble to route boundary; only the route handler logs and responds
- **`language`** — all identifiers, log messages, and test descriptions in English
- **`package-manager`** — npm only; `package-lock.json` is the only lockfile
- **`unit-tests`** — all mock setup inside `it` blocks; Firestore SDK mocked, not real database
- **`install-types`** — `firebase` ships its own types; no `@types/firebase` needed

### Arquivos Relevantes

```
app/
  page.tsx
  api/
    names/
      route.ts
      [id]/
        vote/
          route.ts
components/
  NameList.tsx
  NameItem.tsx
  SuggestForm.tsx
hooks/
  useVoting.ts
lib/
  firebase.ts
  types.ts
  constants.ts
tests/
  api/
    names.spec.ts
    vote.spec.ts
  hooks/
    useVoting.spec.ts
.env.local            # not committed — NEXT_PUBLIC_FIREBASE_* vars
```
