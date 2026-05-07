# Tarefa 7.0: Componente `NameList` — `onSnapshot`, sorted display, cleanup

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar o componente `NameList` que assina a coleção `names` do Firestore via `onSnapshot`, renderiza os nomes ordenados por votos (decrescente) e cancela a assinatura ao desmontar o componente.

<requirements>
- Usa `onSnapshot` com `orderBy('votes', 'desc')` para manter a lista ordenada em tempo real
- Cancela o listener (`unsubscribe`) no cleanup do `useEffect`
- Erros do `onSnapshot` são logados no console com prefixo `[NameList]` — não bloqueiam a UI
- É um Client Component (`'use client'`)
- Recebe `votedId` e `castVote` como props para repassar a cada `NameItem`
- Renderiza um `NameItem` para cada documento da coleção
</requirements>

## Subtarefas

- [ ] 7.1 Criar `components/NameList.tsx` como Client Component
- [ ] 7.2 Implementar o `useEffect` com `onSnapshot` + `orderBy('votes', 'desc')`
- [ ] 7.3 Implementar o cleanup: retornar `unsubscribe` no `useEffect`
- [ ] 7.4 Adicionar callback de erro no `onSnapshot` que loga `[NameList] Firestore subscription error`
- [ ] 7.5 Renderizar a lista de `NameItem` passando `votedId` e `castVote`
- [ ] 7.6 Rodar `npm run build` sem erros de TypeScript

## Detalhes de Implementação

Ver `techspec.md` — seção **Visão Geral dos Componentes > NameList** e **Pontos de Integração > Firebase Firestore** para os detalhes de `onSnapshot` e tratamento de erros.

## Critérios de Sucesso

- `NameList` renderiza sem erros no browser
- A lista atualiza em tempo real quando novos nomes são sugeridos ou votos são registrados
- O listener é cancelado ao desmontar o componente (verificável com React DevTools)
- `npm run build` passa sem erros

## Arquivos relevantes

- `components/NameList.tsx`
- `components/NameItem.tsx`
- `lib/firebase.ts`
- `lib/types.ts`
