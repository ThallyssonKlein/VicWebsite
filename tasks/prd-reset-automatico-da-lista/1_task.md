# Tarefa 1.0: Criar `lib/reset-scheduler.ts`

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar o módulo singleton `lib/reset-scheduler.ts` responsável por ler a env var `RESET_INTERVAL_MINUTES`, armar um `setTimeout` na primeira sugestão de cada sessão e deletar todos os documentos da coleção `names` no Firestore quando o timer expirar.

<requirements>
- Ler `RESET_INTERVAL_MINUTES` uma única vez no module load (não a cada request)
- Se ausente ou inválida (não numérico, zero, negativo), `intervalMs` deve ser `null` e a feature fica inteiramente desabilitada
- Ancorar o handle do timer em `globalThis.__resetTimer` para sobreviver ao hot-reload do Next.js em dev
- `notifyNameAdded()` deve ser no-op se `intervalMs === null` ou se o timer já está ativo
- `executeReset()` deve zerar `globalThis.__resetTimer` antes do trabalho async, deletar docs em batches de 500 e capturar erros com `console.error('[ResetScheduler] failed to reset names', err)`
- Nenhum log de sucesso — o reset é silencioso (RF-10)
- Exportar a interface `IResetScheduler` e o singleton `resetScheduler`
</requirements>

## Subtarefas

- [ ] 1.1 Declarar constantes de módulo: `MS_PER_MINUTE = 60_000` e `MAX_BATCH_SIZE = 500`
- [ ] 1.2 Ler e parsear `RESET_INTERVAL_MINUTES`; computar `intervalMs: number | null`
- [ ] 1.3 Declarar a extensão de `globalThis` com `__resetTimer?: NodeJS.Timeout | null`
- [ ] 1.4 Implementar `notifyNameAdded()` com as três guards: `intervalMs null`, timer ativo, e arme do `setTimeout`
- [ ] 1.5 Implementar `executeReset()`: limpar handle, `getDocs`, chunkar em 500, `writeBatch` serial, `try/catch`
- [ ] 1.6 Exportar `IResetScheduler` (interface) e `resetScheduler` (singleton)

## Detalhes de Implementação

Ver `techspec.md` — seções **Component Design** e **Singleton anchoring in Next.js dev mode**.

Estrutura esperada do módulo:

```typescript
// Constantes
const MS_PER_MINUTE = 60_000;
const MAX_BATCH_SIZE = 500;

// Leitura da env var (uma vez)
const raw = process.env.RESET_INTERVAL_MINUTES;
const parsed = parseInt(raw ?? '', 10);
const intervalMs: number | null =
  Number.isFinite(parsed) && parsed > 0 ? parsed * MS_PER_MINUTE : null;

// Ancoragem no globalThis
const g = globalThis as typeof globalThis & {
  __resetTimer?: NodeJS.Timeout | null;
};

// Interface pública
export interface IResetScheduler {
  notifyNameAdded(): void;
}

// Implementação e export do singleton
export const resetScheduler: IResetScheduler = { notifyNameAdded };
```

**`executeReset` — lógica de batch:**
```typescript
async function executeReset(): Promise<void> {
  g.__resetTimer = null;
  try {
    const snapshot = await getDocs(collection(db, 'names'));
    const docs = snapshot.docs;
    for (let i = 0; i < docs.length; i += MAX_BATCH_SIZE) {
      const batch = writeBatch(db);
      docs.slice(i, i + MAX_BATCH_SIZE).forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }
  } catch (err: unknown) {
    console.error('[ResetScheduler] failed to reset names', err);
  }
}
```

**Imports necessários:**
```typescript
import { collection, getDocs, writeBatch } from 'firebase/firestore/lite';
import { db } from '@/lib/firebase-server';
```

## Critérios de Sucesso

- `RESET_INTERVAL_MINUTES` ausente/inválida → `notifyNameAdded()` retorna imediatamente sem side effects
- `RESET_INTERVAL_MINUTES=30` → `notifyNameAdded()` arma `setTimeout` de 1 800 000 ms na primeira chamada
- Segunda chamada antes do timer disparar → nenhum novo `setTimeout` é criado
- Timer dispara → todos os docs deletados em batches de até 500; `g.__resetTimer` é null ao final
- Firestore lança erro → `console.error` chamado com `'[ResetScheduler] failed to reset names'`; `g.__resetTimer` permanece null
- `npm run build` passa sem erros de TypeScript

## Arquivos Relevantes

- `lib/reset-scheduler.ts` *(criar)*
- `lib/firebase-server.ts` *(importar `db`)*
- `lib/types.ts` *(referência ao shape da coleção `names`)*
