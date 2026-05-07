# Tarefa 2.0: Firebase & Infrastructure — Firestore project, security rules, `lib/firebase.ts`, env vars

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar o projeto Firebase com Firestore em Native mode, configurar as security rules, inicializar o SDK do Firebase no código via `lib/firebase.ts` e popular o `.env.local` com as credenciais reais.

<requirements>
- Firestore criado em **Native mode** (não Datastore mode)
- Security rules configuradas conforme a techspec: read sempre permitido; create com validação de string e tamanho; update apenas do campo `votes`; delete negado
- `lib/firebase.ts` inicializa o app Firebase uma única vez e exporta a instância `db`
- Todas as 6 variáveis `NEXT_PUBLIC_FIREBASE_*` populadas no `.env.local` local
- SDK do lado cliente (`firebase`) — não Admin SDK
</requirements>

## Subtarefas

- [ ] 2.1 Criar projeto no Firebase Console e habilitar Firestore em Native mode
- [ ] 2.2 Criar `lib/firebase.ts` que lê as env vars e exporta `db` (instância do Firestore)
- [ ] 2.3 Configurar security rules no Firestore conforme a techspec
- [ ] 2.4 Popular `.env.local` com as credenciais reais do projeto Firebase
- [ ] 2.5 Testar a conexão: rodar `npm run dev` e verificar que não há erros de inicialização do Firebase no console

## Detalhes de Implementação

Ver `techspec.md` — seção **Pontos de Integração > Firebase Firestore** para as security rules completas e detalhes de inicialização do SDK.

Security rules a configurar:
```
allow read: if true;
allow create: if request.resource.data.name is string && request.resource.data.name.size() <= 50;
allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly(['votes']);
allow delete: if false;
```

## Critérios de Sucesso

- `lib/firebase.ts` exporta `db` sem erros de TypeScript
- As security rules estão publicadas no Firestore
- `npm run dev` inicia sem erros de configuração do Firebase
- Nenhuma credencial real está commitada no repositório (`.env.local` está no `.gitignore`)

## Arquivos relevantes

- `lib/firebase.ts`
- `.env.local` (não commitado)
- Firebase Console — Firestore Security Rules
