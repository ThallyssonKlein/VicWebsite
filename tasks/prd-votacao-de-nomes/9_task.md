# Tarefa 9.0: Componente `SuggestForm` — controlled input, client validation, `maxLength`

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar o componente `SuggestForm` com campo de texto controlado, validação client-side antes do submit e `maxLength` como barreira de UX. O formulário posta para `POST /api/names`.

<requirements>
- Input controlado (controlled component com `useState`)
- `maxLength={MAX_NAME_LENGTH}` no `<input>` como barreira de UX
- Validação client-side no submit: bloqueia se vazio ou > `MAX_NAME_LENGTH` e exibe mensagem inline
- Após submit bem-sucedido, limpa o campo
- Label acessível no input (WCAG AA mínimo)
- Mensagens de erro inline (não alert/confirm)
- É um Client Component (`'use client'`)
- Constantes `MAX_NAME_LENGTH` importadas de `lib/constants.ts` — nunca literals
</requirements>

## Subtarefas

- [ ] 9.1 Criar `components/SuggestForm.tsx` como Client Component
- [ ] 9.2 Implementar input controlado com `useState` para o valor e para a mensagem de erro
- [ ] 9.3 Adicionar `maxLength={MAX_NAME_LENGTH}` e `aria-label` (ou `<label>`) no input
- [ ] 9.4 Implementar validação no submit: `"Name cannot be empty"` e `"Name must be 50 characters or fewer"`
- [ ] 9.5 Implementar chamada `POST /api/names` com `{ name }` no body
- [ ] 9.6 Limpar o campo e o erro após submit bem-sucedido
- [ ] 9.7 Rodar `npm run build` sem erros de TypeScript

## Detalhes de Implementação

Ver `techspec.md` — seção **Validação em Duas Camadas > Client-side** para as mensagens de erro exatas e a lógica de validação.

Mensagens de erro exatas:
- Campo vazio: `"Name cannot be empty"`
- Excede limite: `"Name must be 50 characters or fewer"`

## Critérios de Sucesso

- O formulário bloqueia submits inválidos com mensagem inline visível
- O campo limpa após submit bem-sucedido
- O nome sugerido aparece imediatamente na lista (via `onSnapshot`)
- Input é acessível (label associado ou `aria-label`)
- `npm run build` passa sem erros

## Arquivos relevantes

- `components/SuggestForm.tsx`
- `lib/constants.ts`
