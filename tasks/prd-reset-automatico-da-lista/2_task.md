# Tarefa 2.0: Atualizar `app/api/names/route.ts`

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Integrar o `resetScheduler` no handler `POST /api/names`, chamando `notifyNameAdded()` após um `addDoc` bem-sucedido. A mudança é mínima: um import e uma linha de chamada.

<requirements>
- A chamada a `resetScheduler.notifyNameAdded()` deve ocorrer após o `addDoc` ter sido concluído com sucesso
- A chamada é synchronous e fire-and-forget — não deve alterar o shape da resposta nem o tempo de resposta percebido
- A chamada NÃO deve ocorrer em paths de erro (ex: nome vazio, addDoc lançar exceção)
- Não alterar o status code, o body da resposta nem o comportamento existente de validação
</requirements>

## Subtarefas

- [ ] 2.1 Adicionar o import: `import { resetScheduler } from '@/lib/reset-scheduler'`
- [ ] 2.2 Inserir `resetScheduler.notifyNameAdded()` logo após o `addDoc` e antes do `return NextResponse.json(...)`
- [ ] 2.3 Confirmar que a chamada está dentro do bloco de sucesso (após validação e após `addDoc`)

## Detalhes de Implementação

Ver `techspec.md` — seção **`app/api/names/route.ts` (modified)**.

Posição exata da chamada:

```typescript
import { resetScheduler } from '@/lib/reset-scheduler';

// ... dentro do handler POST:
const docRef = await addDoc(/* ... */);
resetScheduler.notifyNameAdded();          // ← inserir aqui
return NextResponse.json({ id: docRef.id }, { status: HTTP_CREATED });
```

A função `notifyNameAdded()` é síncrona e nunca lança exceção — o scheduler captura seus próprios erros internamente.

## Critérios de Sucesso

- `POST /api/names` com nome válido retorna 201 e chama `notifyNameAdded()` exatamente uma vez
- `POST /api/names` com nome inválido retorna 400 e não chama `notifyNameAdded()`
- `npm run build` passa sem erros de TypeScript

## Arquivos Relevantes

- `app/api/names/route.ts` *(modificar)*
- `lib/reset-scheduler.ts` *(importar — deve existir, completar Tarefa 1.0 antes)*
