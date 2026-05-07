# Tarefa 8.0: Componente `NameItem` — vote button, disabled state, accessible label

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar o componente `NameItem` que renderiza uma linha da lista com o nome, contagem de votos e botão de votar. O botão deve ser desabilitado quando o visitante já votou (`votedId` está definido).

<requirements>
- Recebe as props: `item: NameDocument`, `votedId: string | null`, `castVote: (id: string) => void`
- O botão de votar fica `disabled` quando `votedId !== null` (visitante já votou)
- O botão tem `aria-label` descritivo para acessibilidade (WCAG AA mínimo)
- Ao clicar em "Vote", chama `POST /api/names/[id]/vote` e depois `castVote(item.id)`
- Exibe o nome e a contagem de votos
- É um Client Component (`'use client'`)
</requirements>

## Subtarefas

- [ ] 8.1 Criar `components/NameItem.tsx` como Client Component
- [ ] 8.2 Implementar o layout: nome + contagem de votos + botão
- [ ] 8.3 Adicionar `disabled={votedId !== null}` no botão de votar
- [ ] 8.4 Adicionar `aria-label` no botão (ex: `aria-label={`Vote for ${item.name}`}`)
- [ ] 8.5 Implementar o handler de clique: `fetch` → `POST /api/names/${item.id}/vote` → `castVote(item.id)`
- [ ] 8.6 Rodar `npm run build` sem erros de TypeScript

## Detalhes de Implementação

Ver `techspec.md` — seção **Visão Geral dos Componentes > NameItem** e **Endpoints de API** para a chamada de vote.

O handler de clique deve:
1. Fazer `POST /api/names/${item.id}/vote`
2. Em caso de sucesso, chamar `castVote(item.id)` para atualizar o `localStorage`
3. A contagem de votos atualiza automaticamente via `onSnapshot` no `NameList`

## Critérios de Sucesso

- O botão de votar está acessível (verificável com leitor de tela ou axe DevTools)
- O botão fica desabilitado após o primeiro voto
- A contagem de votos atualiza em tempo real após o voto
- `npm run build` passa sem erros

## Arquivos relevantes

- `components/NameItem.tsx`
- `hooks/useVoting.ts`
- `lib/types.ts`
