# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run build        # Compile TypeScript + resolve path aliases (tsc && tsc-alias)
npm test             # Run all tests with coverage
npm run lint         # Lint TypeScript files
npm run lint-fix     # Auto-fix linting issues
```

To run a single test file:
```bash
npx jest tests/path/to/file.spec.ts
npx jest --testNamePattern="test name" tests/path/to/file.spec.ts
```

## Architecture

This is a **TypeScript library** undergoing refactoring toward hexagonal architecture. It provides a multi-tenant admin API framework for Connectplace BackOffice operations.

> **Refactoring in progress:** Some routes and modules already follow the hexagonal pattern (Route → Controller → UseCase → Repository Port → Adapter). Others are still in their original structure and have not been migrated yet. When working on a module, check whether it has already been refactored before assuming a consistent pattern.

### Layers

```
HTTP Routes (Express)
  → Controllers           src/adapter/inbound/http/controller/
  → Use Cases             src/application/usecases/
  → Ports (interfaces)    src/application/ports/
  → Outbound Adapters     src/adapter/outbound/mongodb/
  → External: MongoDB, Redis, Azure Storage Queue
```

### Path Aliases

- `@adapter/*` → `src/adapter/*`
- `@application/*` → `src/application/*`
- `@tests/*` → `tests/*`

### Key Entry Points

- **`src/index.ts`** — Exports `RouterFactory`, repositories, and use cases for consumers
- **`src/router-factory.ts`** — Factory that wires all 10 Express route handlers together
- **`src/database/mongodb/connection.ts`** — Multi-tenant MongoDB connection builder (one connection per tenant DB, determined by the `db` HTTP header)

### Domain Modules

Each domain area follows the same pattern: `Route → Controller → UseCase → Repository Port → MongoDB Adapter`

| Module | Route file | Use Case |
|---|---|---|
| Settings | `settings.ts` | `SettingUseCase.ts` |
| Domain data | `domain.ts` | `DomainUseCase.ts` |
| Cache | `cache.ts` | `ManageCacheUseCase.ts` |
| Queue | `queue.ts` | `queueUseCase.ts` |
| File storage | `fileStorage.ts` | — |
| Reprocessing | `reprocessDomain.ts` | `ReprocessDomainUseCase.ts` |

### Ports Convention

- **Inbound ports** (`src/application/ports/inbound/`) — Use case interfaces (e.g., `ISettingUseCase`)
- **Outbound ports** (`src/application/ports/outbound/`) — Repository interfaces (e.g., `ISettingRepositoryPort`)

### Testing Pattern

Tests live under `tests/` mirroring `src/` structure. Use cases are unit-tested by mocking the repository with `jest.fn()`. There are no integration tests hitting real databases.

```typescript
// Typical use case test pattern
const mockRepo = { findAll: jest.fn(), create: jest.fn(), ... }
const useCase = new SettingUseCase(mockRepo)
expect(mockRepo.findAll).toHaveBeenCalledWith(...)
```
