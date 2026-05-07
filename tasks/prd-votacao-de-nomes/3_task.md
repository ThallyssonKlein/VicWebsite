# Tarefa 3.0: Shared Types & Constants — `lib/types.ts`, `lib/constants.ts`

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar os arquivos de tipos compartilhados e constantes que serão usados por todos os outros módulos do projeto. Esta tarefa é um pré-requisito para todas as tasks de backend e frontend.

<requirements>
- `lib/types.ts` define a interface `NameDocument` com os campos corretos do Firestore
- `lib/constants.ts` define `MAX_NAME_LENGTH = 50` e `STORAGE_KEY = 'name_vote'`
- Nenhum magic number ou string literal no código — tudo sai deste arquivo
- Sem uso de `any` — tipos explícitos em todos os lugares
- Importar `Timestamp` do `firebase/firestore` para o tipo de `createdAt`
</requirements>

## Subtarefas

- [ ] 3.1 Criar `lib/types.ts` com a interface `NameDocument` (`id`, `name`, `votes`, `createdAt`)
- [ ] 3.2 Criar `lib/constants.ts` com `MAX_NAME_LENGTH` e `STORAGE_KEY`
- [ ] 3.3 Rodar `npm run build` para confirmar que os tipos compilam sem erros

## Detalhes de Implementação

Ver `techspec.md` — seções **Interfaces Principais** e **Modelos de Dados** para os tipos e constantes exatos.

```typescript
// lib/types.ts
import type { Timestamp } from 'firebase/firestore';

export interface NameDocument {
  id: string;
  name: string;
  votes: number;
  createdAt: Timestamp;
}
```

```typescript
// lib/constants.ts
export const MAX_NAME_LENGTH = 50;
export const STORAGE_KEY = 'name_vote';
```

## Critérios de Sucesso

- `lib/types.ts` e `lib/constants.ts` existem e exportam os valores corretos
- `npm run build` passa sem erros de TypeScript
- Nenhum arquivo do projeto usa os literais `50` ou `'name_vote'` diretamente — sempre importam de `constants.ts`

## Arquivos relevantes

- `lib/types.ts`
- `lib/constants.ts`
