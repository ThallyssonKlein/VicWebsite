# Tarefa 4.0: API Route `POST /api/names` — validação + `addDoc` + unit tests

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Implementar o endpoint `POST /api/names` que valida o nome recebido e persiste um novo documento no Firestore. Inclui a escrita dos unit tests correspondentes.

<requirements>
- Retorna `400` se o nome for string vazia
- Retorna `400` se o nome exceder `MAX_NAME_LENGTH` (50 chars)
- Retorna `201` com o documento criado em caso de sucesso
- Escreve `{ name, votes: 0, createdAt: serverTimestamp() }` no Firestore
- Usa `early return` para os guards de validação
- Logs de erro com prefixo `[NamesRoute]`
- Unit tests: módulo `firebase/firestore` mockado; mocks criados dentro de cada `it`
</requirements>

## Subtarefas

- [ ] 4.1 Criar `app/api/names/route.ts` com o handler `POST`
- [ ] 4.2 Implementar guard: nome vazio → `400 { error: 'Name is required' }`
- [ ] 4.3 Implementar guard: nome > `MAX_NAME_LENGTH` → `400 { error: 'Name exceeds 50 characters' }`
- [ ] 4.4 Implementar happy path: `addDoc` no Firestore → `201 Created`
- [ ] 4.5 Criar `tests/api/names.spec.ts` com os 3 cenários de teste
- [ ] 4.6 Rodar `npx jest tests/api/names.spec.ts` e confirmar que passa
- [ ] 4.7 Rodar `npm run lint-fix` e `npm run build` sem erros

## Detalhes de Implementação

Ver `techspec.md` — seção **Endpoints de API > POST /api/names** para a lógica de validação e os cenários de teste esperados.

Cenários de teste obrigatórios:
- Retorna `400` quando o nome é string vazia
- Retorna `400` quando o nome excede `MAX_NAME_LENGTH`
- Retorna `201` para um nome válido

Mocks necessários: `firebase/firestore` — `addDoc`, `serverTimestamp`, `collection`

## Critérios de Sucesso

- `tests/api/names.spec.ts` passa com 3 testes verdes
- Cobertura >= 80% em Stmts, Branch, Funcs, Lines para `app/api/names/route.ts`
- `npm run lint-fix` sem erros residuais
- `npm run build` passa

## Arquivos relevantes

- `app/api/names/route.ts`
- `tests/api/names.spec.ts`
- `lib/constants.ts`
- `lib/firebase.ts`
