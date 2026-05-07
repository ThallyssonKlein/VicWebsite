# Tarefa 10.0: `app/page.tsx` — composição dos componentes + layout responsivo

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar a página principal (`app/page.tsx`) que compõe todos os componentes (`SuggestForm`, `NameList`) e aplica o layout responsivo funcional em desktop e mobile.

<requirements>
- `app/page.tsx` é um Server Component (sem `'use client'`)
- Monta `SuggestForm` e `NameList` como client components filhos
- `useVoting` é instanciado no client (dentro de `NameList` ou em um wrapper client)
- Layout responsivo: funcional em desktop e mobile (RF responsividade do PRD)
- Acessibilidade: estrutura semântica com headings corretos
- Design livre — sem restrições visuais conforme PRD (Q04 resolvida)
</requirements>

## Subtarefas

- [ ] 10.1 Implementar `app/page.tsx` como Server Component que monta os client components
- [ ] 10.2 Compor `SuggestForm` e `NameList` na página com layout básico
- [ ] 10.3 Aplicar CSS/Tailwind para layout responsivo (mobile-first)
- [ ] 10.4 Verificar headings e estrutura semântica (h1, main, section)
- [ ] 10.5 Testar no browser: sugerir nome, votar, verificar atualização em tempo real
- [ ] 10.6 Testar no mobile (DevTools responsive mode): verificar usabilidade
- [ ] 10.7 Rodar `npm run build` sem erros

## Detalhes de Implementação

Ver `techspec.md` — seção **Visão Geral dos Componentes > `app/page.tsx`** para a estrutura de componentes.

O fluxo completo a validar manualmente:
1. Visitante acessa a página → vê lista de nomes
2. Visitante sugere um nome → aparece na lista imediatamente
3. Visitante vota → botões desabilitam, placar atualiza em tempo real

## Critérios de Sucesso

- O fluxo completo funciona de ponta a ponta no browser
- A página é responsiva no mobile (320px mínimo)
- `npm run build` passa sem erros
- `npm run lint-fix` sem erros residuais
- Todos os testes passam: `npm test`

## Arquivos relevantes

- `app/page.tsx`
- `components/NameList.tsx`
- `components/SuggestForm.tsx`
- `hooks/useVoting.ts`
