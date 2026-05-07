# Tarefa 5.0: API Route `POST /api/names/[id]/vote` — existence check + `increment(1)` + unit tests

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar o endpoint `POST /api/names/[id]/vote` que verifica se o documento existe e incrementa atomicamente o campo `votes` via `increment(1)`. Inclui a escrita dos unit tests correspondentes.

<requirements>
- Retorna `404` se o documento não existir no Firestore
- Retorna `204 No Content` em caso de sucesso (sem body)
- Usa `increment(1)` do Firestore para incremento atômico — não lê o valor atual
- Logs de erro com prefixo `[VoteRoute]`
- Unit tests: módulo `firebase/firestore` mockado; mocks criados dentro de cada `it`
</requirements>

## Subtarefas

- [ ] 5.1 Criar `app/api/names/[id]/vote/route.ts` com o handler `POST`
- [ ] 5.2 Implementar guard: `getDoc` → documento não existe → `404 { error: 'Name not found' }`
- [ ] 5.3 Implementar happy path: `updateDoc(ref, { votes: increment(1) })` → `204`
- [ ] 5.4 Criar `tests/api/vote.spec.ts` com os 2 cenários de teste
- [ ] 5.5 Rodar `npx jest tests/api/vote.spec.ts` e confirmar que passa
- [ ] 5.6 Rodar `npm run lint-fix` e `npm run build` sem erros

## Detalhes de Implementação

Ver `techspec.md` — seção **Endpoints de API > POST /api/names/[id]/vote** para a lógica de verificação e incremento.

Cenários de teste obrigatórios:
- Retorna `404` quando o documento não existe
- Retorna `204` quando o documento existe

Mocks necessários: `firebase/firestore` — `getDoc`, `updateDoc`, `increment`, `doc`

## Critérios de Sucesso

- `tests/api/vote.spec.ts` passa com 2 testes verdes
- Cobertura >= 80% em Stmts, Branch, Funcs, Lines para `app/api/names/[id]/vote/route.ts`
- `npm run lint-fix` sem erros residuais
- `npm run build` passa

## Arquivos relevantes

- `app/api/names/[id]/vote/route.ts`
- `tests/api/vote.spec.ts`
- `lib/firebase.ts`
