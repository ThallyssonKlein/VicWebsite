# Tarefa 6.0: Hook `useVoting` — localStorage read/write + unit tests

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar o custom hook `useVoting` que lê e escreve no `localStorage` para controlar o estado de "já votou" do visitante. Expõe `votedId` e `castVote`. Inclui unit tests.

<requirements>
- `votedId` retorna `null` quando `localStorage` está vazio
- `votedId` retorna o ID do documento votado após `castVote(id)` ser chamado
- A chave usada no `localStorage` é `STORAGE_KEY` importado de `lib/constants.ts` — nunca um string literal
- `castVote` persiste o ID no `localStorage` e atualiza o estado do hook
- Hook é um Client Component (precisa de `'use client'` ou ser importado apenas por client components)
- Unit tests com `localStorage` mockado dentro de cada `it`
</requirements>

## Subtarefas

- [ ] 6.1 Criar `hooks/useVoting.ts` com a interface `UseVotingReturn`
- [ ] 6.2 Implementar leitura do `localStorage` ao montar o hook (`votedId` inicial)
- [ ] 6.3 Implementar `castVote(id)`: grava no `localStorage` e atualiza o estado
- [ ] 6.4 Criar `tests/hooks/useVoting.spec.ts` com os 2 cenários de teste
- [ ] 6.5 Rodar `npx jest tests/hooks/useVoting.spec.ts` e confirmar que passa
- [ ] 6.6 Rodar `npm run lint-fix` e `npm run build` sem erros

## Detalhes de Implementação

Ver `techspec.md` — seções **Interfaces Principais** (interface `UseVotingReturn`) e **Modelos de Dados > localStorage** para a chave e valor usados.

Cenários de teste obrigatórios:
- Retorna `votedId = null` quando `localStorage` está vazio
- Retorna o ID armazenado após `castVote(id)` ser chamado

Mock necessário: `window.localStorage` via mock manual dentro de cada `it`

## Critérios de Sucesso

- `tests/hooks/useVoting.spec.ts` passa com 2 testes verdes
- Cobertura >= 80% em Stmts, Branch, Funcs, Lines para `hooks/useVoting.ts`
- `npm run lint-fix` sem erros residuais
- `npm run build` passa

## Arquivos relevantes

- `hooks/useVoting.ts`
- `tests/hooks/useVoting.spec.ts`
- `lib/constants.ts`
