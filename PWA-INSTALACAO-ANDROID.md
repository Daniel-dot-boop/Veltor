# VELTOR — instalação e notificações no Android

## Instalar como aplicativo pelo Chrome

1. Publique o site em HTTPS.
2. Abra o endereço do VELTOR no Google Chrome do Android.
3. Toque em **Instalar** dentro do VELTOR. Se o Chrome não mostrar o pedido, use `⋮` > **Instalar app** ou **Adicionar à tela inicial**.
4. Abra o ícone VELTOR instalado e entre na sua conta para sincronizar os dados.

A instalação PWA não exige Play Store e não gera APK. O APK nativo é uma compilação separada com Capacitor e Android Studio.

## O que as notificações fazem

- Registros de vendas, empréstimos, pagamentos e recebimentos geram avisos no histórico do aplicativo.
- No Android nativo, `@capacitor/local-notifications` agenda lembretes de véspera e do dia do vencimento para agendamentos, dívidas, empréstimos e parcelas de vendas.
- Na PWA, o service worker recebe notificações Web Push. Para receber lembretes com o site fechado, configure o backend descrito em `CONFIGURAR-NOTIFICACOES-PUSH.md`.
- A Edge Function envia lembretes de vencimentos de hoje e amanhã às 09:00 (horário de Brasília), desde que os dados estejam sincronizados, o usuário tenha permitido push e o agendamento esteja ativo.

## Ativar no aparelho

1. Entre no VELTOR com sua conta Supabase.
2. Abra **Notificações** e toque em **Ativar no aparelho**.
3. Permita as notificações do Chrome/Android.
4. Para Web Push, confira se a mensagem de ativação confirma que o aparelho foi inscrito.

A permissão do Android, sozinha, não configura o servidor. A configuração VAPID, Edge Function, tabelas e agendamento também precisam estar concluídos.

## APK nativo

Em computador com Android Studio e SDK:

```bash
npm install
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

Execute `npx cap add android` apenas na primeira criação. Depois, atualize com `npm run build` e `npx cap sync android`.
