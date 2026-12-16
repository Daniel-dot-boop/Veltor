# Configuração final das notificações automáticas do VELTOR

Esta etapa habilita lembretes Web Push no Chrome/Android mesmo quando o PWA está fechado. Não altera `finance_data`, `rapid-handler` ou `copilot`.

## 1. Aplicar a tabela no Supabase
1. Abra o projeto Supabase usado pelo VELTOR.
2. Entre em SQL Editor > New query.
3. Abra `supabase/migrations/202612160001_web_push_notifications.sql`, copie tudo e execute.
4. Confirme que as tabelas `push_subscriptions` e `push_notifications_sent` foram criadas.

## 2. Publicar a função
1. No Supabase, abra Edge Functions > Deploy a new function > Via Editor (ou envie a pasta `supabase/functions/send-finance-reminders` pelo método de deploy disponível).
2. O nome precisa ser exatamente `send-finance-reminders`.
3. Use o conteúdo de `supabase/functions/send-finance-reminders/index.ts`.
4. Mantenha a verificação JWT habilitada. O agendador chamará a função com a chave service_role no cabeçalho Authorization.

## 3. Cadastrar os segredos da função
Em Edge Functions > Secrets, cadastre:
- `SUPABASE_SERVICE_ROLE_KEY`: chave `service_role` do projeto (somente no servidor; nunca no Vite, GitHub ou app).
- `VAPID_PUBLIC_KEY`: chave pública do arquivo separado de chaves.
- `VAPID_PRIVATE_KEY`: chave privada do arquivo separado de chaves.
- `VAPID_SUBJECT`: `mailto:SEU_EMAIL_DE_SUPORTE` (troque pelo seu e-mail de contato).

`SUPABASE_URL` normalmente já é disponibilizada no ambiente das Edge Functions. Se não estiver, cadastre-a também com o URL do projeto.

## 4. Configurar o agendamento diário
1. Habilite as extensões `pg_cron`, `pg_net` e `supabase_vault`/Vault no Supabase (Database > Extensions, conforme a interface do projeto).
2. Abra `supabase/AGENDAMENTO-LEMBRETES.sql`.
3. Troque `https://SEU-PROJETO.supabase.co` pelo Project URL e `COLE_AQUI_A_CHAVE_SERVICE_ROLE` pela chave service_role.
4. Execute o SQL. Ele guarda os valores no Vault e agenda a função diariamente às 09:00 de Brasília.
5. Não publique esse SQL preenchido em repositório público. Ele contém a chave administrativa do projeto.

## 5. Configurar a chave pública no site
1. No Netlify, abra Site configuration > Environment variables.
2. Adicione `VITE_VAPID_PUBLIC_KEY` com o valor da chave pública do arquivo separado.
3. Mantenha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` como já estão. Não substitua nem apague essas variáveis.
4. Faça novo deploy do site.

## 6. Ativar no celular
1. Abra o VELTOR pelo Chrome e entre na conta VELTOR (login Supabase).
2. Instale o VELTOR pela opção Instalar do app ou Chrome > ⋮ > Instalar app.
3. Abra Central de notificações > Ativar no aparelho e permita notificações.
4. Cadastre um recebimento, conta, empréstimo ou parcela com vencimento hoje/amanhã para validar o fluxo no próximo disparo agendado.

## O que os alertas cobrem
- Compromissos e contas agendadas.
- Dívidas com saldo e vencimento.
- Empréstimos com saldo e vencimento.
- Parcelas de vendas ainda não quitadas.
- Avisos no dia do vencimento e na véspera. O agendamento diário roda às 09:00 (Brasília).

O PWA precisa estar instalado/registrado no Chrome e o usuário precisa permitir notificações e entrar na conta. A entrega final também depende do navegador e das configurações de economia de bateria/notificações do Android.

## Segurança e limites
- A chave privada VAPID e a chave `service_role` ficam somente nos segredos do Supabase.
- A chave pública VAPID pode ficar na variável `VITE_VAPID_PUBLIC_KEY` do Netlify.
- O arquivo `VELTOR-CHAVES-VAPID-PRIVADAS.txt` é entregue separadamente e não está dentro do ZIP do projeto. Não o envie ao GitHub.
- A função lê somente os dados já sincronizados na tabela `finance_data`. Se o usuário usar o VELTOR sem entrar na conta e sem sincronizar, o servidor não terá os dados para emitir lembretes automáticos.
- A rotina foi preparada para rodar diariamente às 09:00 de Brasília e enviar avisos para vencimentos de hoje e de amanhã. Ela não envia notificações de movimentações antigas nem substitui os alertas locais do Android nativo.
