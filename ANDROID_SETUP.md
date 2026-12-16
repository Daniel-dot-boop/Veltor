# VELTOR — configuração Android nativa

O projeto usa Capacitor 6 e inclui `@capacitor/local-notifications` e `@capacitor-community/speech-recognition`.

## Gerar o projeto Android

Requer Node.js 20+, Android Studio e Android SDK em um computador.

```bash
npm install
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

`npx cap add android` só é necessário na primeira vez. Nas atualizações seguintes, rode `npm run build` e `npx cap sync android`.

No Android Studio, sincronize o Gradle e gere um APK/AAB de teste. O identificador é `com.veltor.finance` e o nome exibido é `VELTOR`.

## Voz

O reconhecimento de voz usa o plugin Capacitor Speech Recognition no Android nativo e o reconhecimento de fala disponível no navegador na PWA. Teste em aparelho físico e conceda a permissão de microfone quando solicitada. A digitação continua disponível se o serviço de voz não estiver acessível.

## Notificações locais

O aplicativo solicita permissão de notificações e agenda lembretes locais para vencimentos futuros. Confirme a permissão do Android e teste com um registro de vencimento futuro. Alguns fabricantes aplicam restrições de bateria que podem atrasar alertas.

## Push remoto da PWA

A PWA usa Web Push com VAPID e uma Edge Function Supabase. Siga `CONFIGURAR-NOTIFICACOES-PUSH.md`. As chaves privadas e a `service_role` ficam somente nos Secrets do Supabase/Vault; nunca no APK, `.env` público ou GitHub.
