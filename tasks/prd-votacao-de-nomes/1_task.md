# Tarefa 1.0: Project Setup — Next.js 14, Firebase SDK, tsconfig, `.env.local` template

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Inicializar o projeto Next.js 14 com App Router, instalar o Firebase SDK, configurar TypeScript e criar o template do `.env.local` com todas as variáveis necessárias para o Firebase.

<requirements>
- Next.js 14 com App Router (não Pages Router)
- Firebase SDK `^10.x` instalado via npm
- TypeScript configurado (strict mode)
- Arquivo `.env.local.example` com todas as variáveis `NEXT_PUBLIC_FIREBASE_*`
- `.env.local` adicionado ao `.gitignore`
- Apenas `package-lock.json` como lockfile (não yarn.lock, não pnpm-lock.yaml)
</requirements>

## Subtarefas

- [ ] 1.1 Criar projeto Next.js 14 com App Router via `npx create-next-app@latest`
- [ ] 1.2 Instalar `firebase@^10.x` via `npm install firebase`
- [ ] 1.3 Verificar que `tsconfig.json` está com `strict: true` e paths aliases configurados
- [ ] 1.4 Criar `.env.local.example` com as 6 variáveis `NEXT_PUBLIC_FIREBASE_*` (sem valores reais)
- [ ] 1.5 Garantir que `.env.local` está no `.gitignore`
- [ ] 1.6 Rodar `npm run build` e confirmar que o projeto compila sem erros

## Detalhes de Implementação

Ver `techspec.md` — seção **Pontos de Integração > Vercel** para a lista completa de variáveis de ambiente necessárias.

As variáveis requeridas são:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

## Critérios de Sucesso

- `npm run build` passa sem erros de TypeScript
- `npm run dev` inicia o servidor sem erros
- O arquivo `.env.local.example` existe e contém as 6 variáveis com valores vazios
- Não existe `yarn.lock` nem `pnpm-lock.yaml` no repositório
- `firebase` aparece em `dependencies` no `package.json`

## Arquivos relevantes

- `package.json`
- `tsconfig.json`
- `.env.local.example`
- `.gitignore`
