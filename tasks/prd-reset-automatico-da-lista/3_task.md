# Tarefa 3.0: Criar `tests/lib/reset-scheduler.spec.ts`

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar o arquivo de testes unitários completo para `lib/reset-scheduler.ts`, cobrindo todos os cenários listados na tech spec: no-ops por env var inválida, arme do timer, execução do reset com 0/≤500/>500 documentos, re-arme pós-disparo e tratamento de erro do Firestore.

<requirements>
- Usar `jest.useFakeTimers()` para controlar `setTimeout` sem espera real
- Usar `jest.resetModules()` para forçar reavaliação do módulo a cada grupo de testes que precisar de um `intervalMs` diferente
- Definir `globalThis.__resetTimer = null` dentro de cada `it` antes do re-import
- Mockar `firebase/firestore/lite` (collection, getDocs, writeBatch) e `@/lib/firebase-server` (db) no topo do arquivo
- Cobrir os 11 cenários listados na tech spec
- Seguir as regras de projeto: mocks dentro do `it`, sem `beforeEach` para configuração de mocks, sem `any`
- Cobertura >= 80% em Stmts, Branch, Funcs, Lines para `lib/reset-scheduler.ts`
</requirements>

## Subtarefas

- [ ] 3.1 Adicionar `jest.useFakeTimers()` no topo e `jest.useRealTimers()` no `afterAll`
- [ ] 3.2 Mockar `firebase/firestore/lite` com `collection`, `getDocs`, `writeBatch` como `jest.fn()`
- [ ] 3.3 Mockar `@/lib/firebase-server` com `{ db: {} }`
- [ ] 3.4 Criar helper `loadScheduler(envValue?)` que faz `jest.resetModules()`, seta a env var, reseta `globalThis.__resetTimer` e re-importa o módulo
- [ ] 3.5 Escrever testes de no-op: ausente, `'0'`, `'-1'`, `'abc'`
- [ ] 3.6 Escrever testes de arme: primeira chamada arma timer; segunda não duplica
- [ ] 3.7 Escrever teste de `executeReset` com 0 docs (getDocs retorna vazio, writeBatch não chamado)
- [ ] 3.8 Escrever teste de `executeReset` com ≤500 docs (1 batch commitado)
- [ ] 3.9 Escrever teste de `executeReset` com >500 docs (2 batches commitados serialmente)
- [ ] 3.10 Escrever teste de re-arme: após timer disparar, nova chamada a `notifyNameAdded()` cria novo timer
- [ ] 3.11 Escrever teste de erro do Firestore: `getDocs` lança, `console.error` chamado, `g.__resetTimer` é null

## Detalhes de Implementação

Ver `techspec.md` — seção **Testing Strategy > `tests/lib/reset-scheduler.spec.ts`**.

**Estrutura do helper de re-import:**

```typescript
async function loadScheduler(envValue?: string) {
  jest.resetModules();
  if (envValue !== undefined) {
    process.env.RESET_INTERVAL_MINUTES = envValue;
  } else {
    delete process.env.RESET_INTERVAL_MINUTES;
  }
  (globalThis as Record<string, unknown>).__resetTimer = null;
  return import('@/lib/reset-scheduler');
}
```

**Mock de writeBatch (retorna objeto com `delete` e `commit`):**

```typescript
const mockCommit = jest.fn().mockResolvedValue(undefined);
const mockDelete = jest.fn();
const mockBatch = { delete: mockDelete, commit: mockCommit };

jest.mocked(writeBatch).mockReturnValue(mockBatch as never);
```

**Teste de >500 docs — simular 501 documentos:**

```typescript
const fakeDocs = Array.from({ length: 501 }, (_, i) => ({ ref: `ref-${i}` }));
jest.mocked(getDocs).mockResolvedValue({ docs: fakeDocs } as never);
```

Após `jest.runAllTimersAsync()`, `writeBatch` deve ter sido chamado 2x e `mockCommit` 2x.

**Cenários completos a cobrir:**

| Cenário | Assert |
|---|---|
| `RESET_INTERVAL_MINUTES` ausente | `setTimeout` não chamado |
| `RESET_INTERVAL_MINUTES=0` | `setTimeout` não chamado |
| `RESET_INTERVAL_MINUTES=-1` | `setTimeout` não chamado |
| `RESET_INTERVAL_MINUTES=abc` | `setTimeout` não chamado |
| Primeira chamada com intervalo válido | `setTimeout` chamado 1x com `intervalMs` correto |
| Segunda chamada antes do disparo | `setTimeout` ainda chamado apenas 1x |
| Timer dispara, 0 docs | `getDocs` chamado; `writeBatch` não chamado; `__resetTimer` é null |
| Timer dispara, ≤500 docs | 1 batch commitado; todos os refs deletados |
| Timer dispara, >500 docs | 2 batches commitados |
| `notifyNameAdded()` após disparo | Novo `setTimeout` criado |
| `getDocs` lança erro | `console.error` chamado com `'[ResetScheduler] failed to reset names'`; `__resetTimer` é null |

## Critérios de Sucesso

- `npx jest tests/lib/reset-scheduler.spec.ts` passa com todos os cenários verdes
- Cobertura de `lib/reset-scheduler.ts` >= 80% em todos os quatro metrics
- `npm run build` passa sem erros de TypeScript

## Arquivos Relevantes

- `tests/lib/reset-scheduler.spec.ts` *(criar)*
- `lib/reset-scheduler.ts` *(módulo sob teste — deve existir, completar Tarefa 1.0 antes)*
