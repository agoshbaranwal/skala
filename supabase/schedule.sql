-- Run once at go-live, after deploying supabase/functions/remind, with the two values filled
-- in (never commit them). It calls the reminder job at the start of every hour.
create extension if not exists pg_cron;
create extension if not exists pg_net;
insert into private.settings (k, v) values ('remind', '<REMIND_SECRET>') on conflict (k) do update set v = excluded.v;
select cron.schedule('triviw-remind', '0 * * * *', $$
  select net.http_post(
    url := 'https://<PROJECT>.supabase.co/functions/v1/remind',
    headers := jsonb_build_object('x-remind-secret', (select v from private.settings where k = 'remind'), 'Content-Type', 'application/json'),
    body := '{}'::jsonb)
$$);
