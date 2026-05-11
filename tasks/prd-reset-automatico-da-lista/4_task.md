# Tarefa 4.0: Atualizar `tests/api/names.spec.ts`

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Adicionar o mock do `resetScheduler` no arquivo de testes existente da rota `POST /api/names` e incluir duas assertions: uma confirmando que `notifyNameAdded` é chamado em POST válido e outra confirmando que não é chamado em POST inválido.

<requirements>
- Adicionar `jest.mock('@/lib/reset-scheduler', ...)` no topo do arquivo (nível de módulo)
- NÃO alterar os testes existentes — apenas acrescentar as duas assertions nos `it` corretos
- Usar `jest.mocked()` para acessar o mock de forma tipada dentro dos `it`
- Não introduzir `beforeEach` para resetar o mock — se necessário, usar `mockClear()` dentro do `it`
</requirements>

## Subtarefas

- [ ] 4.1 Adicionar no topo do arquivo: `jest.mock('@/lib/reset-scheduler', () => ({ resetScheduler: { notifyNameAdded: jest.fn() } }))`
- [ ] 4.2 No `it` que testa retorno 201 com nome válido, adicionar: `expect(resetScheduler.notifyNameAdded).toHaveBeenCalledTimes(1)`
- [ ] 4.3 No `it` que testa retorno 400 com nome vazio, adicionar: `expect(resetScheduler.notifyNameAdded).not.toHaveBeenCalled()`
- [ ] 4.4 Garantir que o import do `resetScheduler` está disponível no escopo dos `it` (import no topo do arquivo de teste)

## Detalhes de Implementação

Ver `techspec.md` — seção **Testing Strategy > `tests/api/names.spec.ts` (modified)**.

**Mock a adicionar no topo do arquivo:**

```typescript
import { resetScheduler } from '@/lib/reset-scheduler';

jest.mock('@/lib/reset-scheduler', () => ({
  resetScheduler: { notifyNameAdded: jest.fn() },
}));
```

**Assertions a adicionar nos `it` existentes:**

```typescript
// No it 'returns 201 on valid name':
expect(jest.mocked(resetScheduler.notifyNameAdded)).toHaveBeenCalledTimes(1);

// No it 'returns 400 when name is empty':
expect(jest.mocked(resetScheduler.notifyNameAdded)).not.toHaveBeenCalled();
```

Se os dois `it` executarem no mesmo describe e o mock não for resetado entre eles, usar `mockClear()` no início do segundo teste para garantir isolamento:

```typescript
// No início do it 'returns 400 when name is empty':
jest.mocked(resetScheduler.notifyNameAdded).mockClear();
```

## Critérios de Sucesso

- `npx jest tests/api/names.spec.ts` passa com todos os testes verdes (existentes + novos)
- As duas novas assertions estão presentes e validam o comportamento descrito na tech spec
- `npm run build` passa sem erros de TypeScript

## Arquivos Relevantes

- `tests/api/names.spec.ts` *(modificar)*
- `lib/reset-scheduler.ts` *(deve existir para o mock ser válido — completar Tarefa 1.0 antes)*
- `app/api/names/route.ts` *(deve ter a chamada ao scheduler — completar Tarefa 2.0 antes)*
