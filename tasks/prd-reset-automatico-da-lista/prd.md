# PRD — Reset Automático da Lista de Votação

## Visão Geral

A lista de nomes para votação acumula sugestões indefinidamente. Sem um mecanismo de limpeza, rodadas de votação distintas ficam misturadas, tornando o resultado confuso. Esta funcionalidade permite que a lista seja zerada automaticamente após um intervalo de tempo configurável via variável de ambiente, possibilitando que cada sessão de votação tenha um começo limpo sem intervenção manual.

## Objetivos

- Permitir que o operador configure o intervalo de reset sem alterar código, apenas definindo uma env var.
- Garantir que cada rodada de votação comece com uma lista vazia após o tempo configurado.
- Não impactar a experiência do usuário durante uma sessão ativa — o reset ocorre silenciosamente.
- Manter a feature totalmente desabilitada quando a env var não estiver presente, preservando o comportamento atual.

## Histórias de Usuário

- Como **operador**, quero definir `RESET_INTERVAL_MINUTES=30` e ter a lista zerada automaticamente após 30 minutos da primeira sugestão, para que cada rodada de votação seja independente.
- Como **visitante**, quero que minha experiência durante uma sessão ativa não seja interrompida por mensagens ou erros, para que eu possa sugerir e votar normalmente.
- Como **operador**, quero que, sem a env var configurada, o sistema se comporte exatamente como antes, para que o deploy não quebre ambientes que não precisam dessa funcionalidade.

## Funcionalidades Principais

### 1. Controle do intervalo via env var

- **RF-01**: O sistema deve ler a variável de ambiente `RESET_INTERVAL_MINUTES` na inicialização do servidor.
- **RF-02**: Se `RESET_INTERVAL_MINUTES` não estiver definida ou for um valor inválido (não numérico, zero ou negativo), o reset automático não deve ser ativado.
- **RF-03**: O valor deve ser interpretado como número inteiro de minutos.

### 2. Início do timer na primeira sugestão da sessão

- **RF-04**: O timer de reset deve iniciar quando o primeiro nome for inserido na lista após o início de uma sessão (i.e., após a lista estar vazia).
- **RF-05**: O timer deve ser reiniciado a zero sempre que um reset ocorrer, aguardando o próximo primeiro nome para iniciar nova contagem.
- **RF-06**: Se a lista já contiver nomes ao subir o servidor (estado persistido no Firestore), o timer não deve ser iniciado automaticamente — ele aguarda a próxima inserção.

### 3. Execução do reset

- **RF-07**: Ao expirar o timer, todos os documentos da coleção `names` no Firestore devem ser deletados.
- **RF-08**: O reset deve ser executado pela própria lógica do servidor Next.js, sem dependência de serviços externos de agendamento.
- **RF-09**: Após o reset, o sistema deve retornar ao estado de espera: lista vazia, timer inativo, aguardando nova inserção.

### 4. Comportamento silencioso no frontend

- **RF-10**: Nenhuma notificação, countdown ou mensagem deve ser exibida ao usuário antes ou depois do reset.
- **RF-11**: O usuário percebe o reset apenas na próxima atualização da lista (polling ou refresh), quando ela aparece vazia.

## Experiência do Usuário

**Fluxo principal com a feature habilitada:**

1. Operador define `RESET_INTERVAL_MINUTES=30` e sobe o servidor.
2. Visitante sugere o primeiro nome → timer de 30 minutos inicia internamente.
3. Outros visitantes sugerem nomes e votam normalmente durante os 30 minutos.
4. Após 30 minutos: todos os documentos são deletados silenciosamente.
5. Na próxima atualização do cliente, a lista aparece vazia.
6. Quando o próximo nome for sugerido, o timer de 30 minutos recomeça.

**Fluxo com a feature desabilitada (padrão):**

- Sem `RESET_INTERVAL_MINUTES`, o comportamento é idêntico ao atual: lista persiste indefinidamente.

## Restrições Técnicas de Alto Nível

- A solução deve operar inteiramente dentro do processo Node.js do servidor Next.js, sem dependência de cron externo (ex: Vercel Cron, Cloud Scheduler).
- O Firestore é o único armazenamento dos nomes; o reset deve remover os documentos diretamente dessa coleção.
- A lógica de agendamento deve ser inicializada uma única vez na vida do processo servidor, sem duplicação em caso de hot-reload em desenvolvimento.
- A env var deve ser lida em tempo de inicialização do servidor, não a cada request.

## Fora de Escopo

- Reset manual via interface do usuário ou endpoint administrativo.
- Notificações ao usuário (toast, countdown, banner) antes ou após o reset.
- Reinício do timer a cada nova sugestão (somente o primeiro nome de cada sessão inicia o timer).
- Persistência do estado do timer entre reinicializações do servidor.
- Agendamento baseado em horário fixo (ex: "zerar toda meia-noite").
- Exclusão seletiva (ex: apagar apenas nomes sem votos).

## Questões em Aberto

- Nenhuma questão em aberto — todos os pontos foram esclarecidos antes da redação deste PRD.
