-- Execute somente DEPOIS de publicar send-finance-reminders e habilitar pg_cron, pg_net e Vault.
-- Substitua os dois valores abaixo. A chave service_role nunca deve ir para o app nem para o GitHub.
select vault.create_secret('https://SEU-PROJETO.supabase.co', 'veltor_project_url');
select vault.create_secret('COLE_AQUI_A_CHAVE_SERVICE_ROLE', 'veltor_service_role_key');

select cron.schedule(
  'veltor-lembretes-diarios',
  '0 12 * * *', -- 09:00 no horário de Brasília (UTC-3)
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'veltor_project_url') || '/functions/v1/send-finance-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'veltor_service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);
