# Resumo de Tarefas de Implementação de Name Voting

## Tarefas

- [x] 1.0 Project Setup — Next.js 14, Firebase SDK, tsconfig, `.env.local` template
- [x] 2.0 Firebase & Infrastructure — Firestore project, security rules, `lib/firebase.ts`, env vars
- [x] 3.0 Shared Types & Constants — `lib/types.ts`, `lib/constants.ts`
- [x] 4.0 API Route: `POST /api/names` — validação + `addDoc` + unit tests
- [x] 5.0 API Route: `POST /api/names/[id]/vote` — existence check + `increment(1)` + unit tests
- [x] 6.0 Hook `useVoting` — localStorage read/write + unit tests
- [x] 7.0 Componente `NameList` — `onSnapshot`, sorted display, cleanup
- [x] 8.0 Componente `NameItem` — vote button, disabled state, accessible label
- [x] 9.0 Componente `SuggestForm` — controlled input, client validation, `maxLength`
- [x] 10.0 `app/page.tsx` — composição dos componentes + layout responsivo
