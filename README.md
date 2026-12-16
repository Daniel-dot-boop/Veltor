# VELTOR — Vendas & Empréstimos

Versão integrada do VELTOR em React, TypeScript, Vite, Supabase e Capacitor. O projeto reúne os módulos comerciais, financeiros e de alertas em uma única base, sem arquivos de tela ou funções duplicados.

## O que está incluído

- **Painel:** resumo financeiro, pendências e visão geral.
- **Vendas:** vendas à vista, fiado e parceladas; cadastro de clientes; registro de recebimentos parciais e histórico.
- **Empréstimos:** cadastro de pessoa, contato, principal, juros simples, prazo, vencimento, pagamentos parciais e saldo.
- **Clientes compartilhados:** o mesmo cadastro é reutilizado entre vendas e empréstimos.
- **Cobranças e agenda:** contas, recebimentos previstos, vencimentos e itens em atraso.
- **VELTOR Intelligence:** análises, comparações, alertas e projeções baseadas nos dados cadastrados.
- **Módulos financeiros preservados:** movimentações, dívidas, investimentos, metas, relatórios e recursos anteriores presentes no estado do aplicativo.
- **Notificações:** histórico interno, alertas imediatos de registros e recebimentos, notificações locais no Android nativo e Web Push para lembretes de vencimento quando o backend estiver configurado.
- **Instalação:** PWA instalável pelo Chrome no Android e configuração Capacitor para futura geração de APK.
- **Sincronização:** Supabase Auth e tabela `public.finance_data`, com isolamento por usuário via RLS.

## Estrutura limpa

- `App.tsx`: tela e fluxos do aplicativo.
- `lib.ts`: tipos, utilitários e conexão Supabase.
- `intelligence.ts`: análises financeiras.
- `public/`: manifesto, service worker, ícones e arquivos públicos do PWA.
- `supabase/migrations/`: SQL idempotente da tabela de dados e das inscrições de push.
- `supabase/functions/send-finance-reminders/`: função que envia lembretes de vencimento.
- `supabase/functions/copilot/`: cópia de referência da função Copilot existente; não precisa ser implantada para usar Vendas, Empréstimos ou notificações.

Arquivos duplicados sem uso (`App(1).tsx`, `index(1).ts` e cópia repetida de SQL) foram retirados desta versão. O arquivo de função Copilot foi colocado no caminho padrão do Supabase. Não foi incluída nenhuma chave privada ou chave administrativa.

## Requisitos

Node.js 20 ou superior. Para compilar APK nativo, também é necessário Android Studio e Android SDK em um computador. O PWA pode ser publicado em HTTPS e instalado diretamente pelo Chrome no Android.

## Desenvolvimento e build

```bash
npm install
npm run build
npm run dev
```

## Variáveis públicas do frontend

Configure no `.env` local ou nas variáveis de ambiente do Netlify:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA_SUPABASE
VITE_VAPID_PUBLIC_KEY=SUA_CHAVE_PUBLICA_VAPID
```

Use apenas a chave pública/anon do Supabase. Nunca coloque `service_role`, chave privada VAPID ou outra chave secreta em variável `VITE_`, no frontend ou no GitHub.

## Supabase

1. No SQL Editor do projeto, execute `supabase/migrations/202611230001_finance_data.sql` se a tabela `finance_data` ainda não existir.
2. Execute `supabase/migrations/202612160001_web_push_notifications.sql` para criar as tabelas de inscrição e deduplicação de notificações.
3. O login usa Supabase Auth. A sincronização só ocorre depois que o usuário entra na conta.
4. O app mantém o payload na tabela `finance_data`; as migrações de push não apagam nem alteram esse payload.

Se o projeto Supabase antigo já tem `finance_data`, não apague nem recrie a tabela. A migração usa `create table if not exists`, mas confirme as políticas e o estado do projeto antes de executar qualquer SQL em produção.

## Notificações push na PWA

Para lembretes automáticos com o site fechado, além da permissão no aparelho, é necessário concluir a configuração do servidor:

1. Implantar a Edge Function `send-finance-reminders`.
2. Cadastrar nos Secrets da função `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT` (e `SUPABASE_URL`, se o ambiente não fornecer).
3. Guardar URL e chave `service_role` no Supabase Vault e agendar a chamada diária conforme `supabase/AGENDAMENTO-LEMBRETES.sql`.
4. Configurar `VITE_VAPID_PUBLIC_KEY` no Netlify e fazer novo deploy.
5. Entrar no VELTOR no Chrome Android e ativar notificações na Central de Notificações.

O SQL de agendamento contém marcadores `SEU-PROJETO` e `COLE_AQUI...`: substitua-os apenas no SQL Editor. Nunca publique a versão preenchida no GitHub. A rotina envia lembretes para vencimentos de hoje e amanhã às 09:00 de Brasília. A disponibilidade depende de cron, net, Vault, Edge Function e permissões corretamente configurados.

## Android nativo

O projeto inclui Capacitor e `@capacitor/local-notifications`. Em um computador com Android Studio:

```bash
npm install
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

`npx cap add android` é executado uma única vez. Depois, use `npm run build` e `npx cap sync android` para atualizar. Gere o APK/AAB pelo Android Studio. Este ZIP não contém um APK pronto nem a pasta Android gerada.

## Publicação no Netlify

O `netlify.toml` define `npm run build` e publicação da pasta `dist`. O workflow do GitHub Actions acompanha a branch `main`. No Netlify, mantenha as variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e, depois da configuração de push, `VITE_VAPID_PUBLIC_KEY`.

## Segurança e limites

- O VELTOR não acessa automaticamente contas bancárias (Open Finance).
- O cálculo de juros de empréstimos usa juros simples conforme a taxa informada.
- Os dados precisam ser sincronizados na conta para que o backend de Web Push consiga consultá-los.
- A função `send-finance-reminders` só envia lembretes de vencimento. Avisos de recebimento são criados quando o recebimento é registrado dentro do aplicativo e aparecem na central; não são um evento remoto automático disparado por terceiros.
- O repositório não substitui as funções já implantadas no Supabase do usuário. A função `copilot` incluída é uma cópia de referência; não a implante por cima da função atual sem comparar primeiro.
- Nenhum arquivo deste pacote publica sozinho no GitHub, Netlify ou Supabase. É necessário enviar o código e concluir a configuração das contas.
