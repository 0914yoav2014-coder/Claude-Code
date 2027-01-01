-- Runs the send-reminders function every minute, so reminders arrive with the app closed.
-- Paste into the Supabase SQL editor once, after deploying the function.
-- Replace the two values marked with <…> first. They are stored encrypted in Supabase Vault.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret('https://<YOUR-PROJECT>.supabase.co', 'reminders_project_url');
select vault.create_secret('<THE SAME VALUE AS CRON_SECRET>', 'reminders_cron_secret');

select cron.schedule('send-reminders', '* * * * *', $$
  select net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_project_url') || '/functions/v1/send-reminders',
    headers := jsonb_build_object('Content-Type', 'application/json',
               'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_cron_secret')),
    body    := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
$$);

-- Is it running?   select status, return_message, start_time from cron.job_run_details order by start_time desc limit 5;
-- What came back?  select status_code, content from net._http_response order by created desc limit 5;
-- Stop it:         select cron.unschedule('send-reminders');
