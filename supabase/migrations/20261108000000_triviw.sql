-- Triviw's database (8 Nov 2026). Three jobs, all through functions (RPC):
--   1. Settle it: debates and everyone's order, each order hidden from a phone
--      until that phone has ranked. Debates (and the names typed) go after 30 days.
--   2. Saved progress for players who choose to sign in (optional, never a wall).
--   3. Anonymous counts: what was played and shared. No names, no accounts.
-- Every table has row-level security switched on and NO policies, so nothing can
-- read or write a table directly: only these functions can, and each one checks
-- what it is given. The same file runs on Supabase and on the Mac's stand-in
-- (tools/dev-cloud.mjs), which supplies the same auth.uid().

create schema if not exists private;

-- ---- Settle it ------------------------------------------------------------------

create table if not exists public.debates (
  code       text primary key,
  q          text not null check (char_length(q) between 1 and 80),
  items      jsonb not null,
  maker      text not null,
  maker_dev  text not null,
  own        boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists debates_created on public.debates (created_at);

create table if not exists public.debate_ranks (
  id       bigserial primary key,
  code     text not null references public.debates (code) on delete cascade,
  dev      text not null,
  name     text not null check (char_length(name) between 1 and 20),
  ord      jsonb not null,
  at_table boolean not null default false,
  at       timestamptz not null default now()
);
create index if not exists debate_ranks_code on public.debate_ranks (code, id);

alter table public.debates enable row level security;
alter table public.debate_ranks enable row level security;

-- An order is every item's number once: [2, 0, 1] puts item 2 on top.
create or replace function private.an_order(o jsonb, n int) returns boolean
language plpgsql immutable as $$
declare got int[];
begin
  if o is null or jsonb_typeof(o) <> 'array' or jsonb_array_length(o) <> n then return false; end if;
  if exists (select 1 from jsonb_array_elements(o) x where jsonb_typeof(x) <> 'number' or x::text !~ '^[0-9]{1,2}$') then return false; end if;
  select array_agg(x::text::int order by x::text::int) into got from jsonb_array_elements(o) x;
  return got = (select array_agg(i order by i) from generate_series(0, n - 1) i);
end $$;

-- The debate as one phone may see it: the orders only once that phone has ranked.
create or replace function private.debate_view(p_code text, p_dev text) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'code', d.code, 'q', d.q, 'items', d.items, 'n', d.maker,
    'mine', p_dev <> '' and d.maker_dev = p_dev,
    'count', (select count(*) from public.debate_ranks r where r.code = d.code),
    'names', coalesce((select jsonb_agg(r.name order by r.id) from public.debate_ranks r where r.code = d.code), '[]'::jsonb),
    'ranked', p_dev <> '' and exists (select 1 from public.debate_ranks r where r.code = d.code and r.dev = p_dev)
  ) || case when p_dev <> '' and exists (select 1 from public.debate_ranks r where r.code = d.code and r.dev = p_dev)
       then jsonb_build_object('ranks', (select jsonb_agg(jsonb_build_object(
              'name', r.name, 'order', r.ord, 'table', r.at_table, 'me', r.dev = p_dev and not r.at_table) order by r.id)
            from public.debate_ranks r where r.code = d.code))
       else '{}'::jsonb end
  from public.debates d where d.code = p_code
$$;

create or replace function private.clean(v text, most int) returns text
language sql immutable as $$ select left(btrim(coalesce(v, '')), most) $$;

create or replace function public.create_debate(q text, items jsonb, dev text, name text, ord jsonb, own boolean default false)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_q text := private.clean(q, 80);
  v_dev text := private.clean(dev, 20);
  v_name text := private.clean(name, 20);
  v_items jsonb;
  v_code text;
  letters text := 'abcdefghjkmnpqrstuvwxyz23456789';  -- no 0/o, 1/l/i: easy to read out
begin
  -- Debates go after 30 days (his pick, 8 Nov 2026): checked here, so no timer is needed.
  delete from public.debates where created_at < now() - interval '30 days';
  if jsonb_typeof(items) <> 'array' then raise exception 'bad' using errcode = '22023'; end if;
  select coalesce(jsonb_agg(private.clean(x #>> '{}', 30) order by k), '[]'::jsonb) into v_items
    from jsonb_array_elements(items) with ordinality as t(x, k);
  if v_q = '' or v_dev = '' or v_name = '' or jsonb_array_length(v_items) not between 3 and 6
     or exists (select 1 from jsonb_array_elements_text(v_items) x where x = '')
     or (select count(distinct lower(x)) from jsonb_array_elements_text(v_items) x) <> jsonb_array_length(v_items)
     or not private.an_order(ord, jsonb_array_length(v_items)) then
    raise exception 'bad' using errcode = '22023';
  end if;
  loop
    v_code := (select string_agg(substr(letters, 1 + floor(random() * length(letters))::int, 1), '') from generate_series(1, 5));
    exit when not exists (select 1 from public.debates where code = v_code);
  end loop;
  insert into public.debates (code, q, items, maker, maker_dev, own) values (v_code, v_q, v_items, v_name, v_dev, coalesce(own, false));
  insert into public.debate_ranks (code, dev, name, ord) values (v_code, v_dev, v_name, ord);
  return private.debate_view(v_code, v_dev);
end $$;

create or replace function public.get_debate(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v jsonb;
begin
  v := private.debate_view(private.clean(code, 10), private.clean(dev, 20));
  if v is null or exists (select 1 from public.debates d where d.code = private.clean(get_debate.code, 10) and d.created_at < now() - interval '30 days') then
    raise exception 'gone' using errcode = 'P0002';
  end if;
  return v;
end $$;

create or replace function public.rank_debate(code text, dev text, name text, ord jsonb, at_table boolean default false)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := private.clean(code, 10);
  v_dev text := private.clean(dev, 20);
  v_name text := private.clean(name, 20);
  v_table boolean := coalesce(at_table, false);
  d public.debates;
  old_id bigint;
begin
  select * into d from public.debates x where x.code = v_code and x.created_at >= now() - interval '30 days' for update;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev = '' or v_name = '' or not private.an_order(ord, jsonb_array_length(d.items)) then
    raise exception 'bad' using errcode = '22023';
  end if;
  -- Someone else already goes by this name. The same phone ranking again (or the
  -- same name again at that phone's table) is the same person.
  if exists (select 1 from public.debate_ranks r where r.code = v_code and lower(r.name) = lower(v_name)
             and not (r.dev = v_dev and r.at_table = v_table)) then
    raise exception 'taken' using errcode = '23505';
  end if;
  -- One order per phone; at the table (one phone, many people) one per name.
  select r.id into old_id from public.debate_ranks r where r.code = v_code and r.dev = v_dev
    and (case when v_table then r.at_table and lower(r.name) = lower(v_name) else not r.at_table end) limit 1;
  if old_id is not null then
    update public.debate_ranks set name = v_name, ord = rank_debate.ord where id = old_id;
  else
    insert into public.debate_ranks (code, dev, name, ord, at_table) values (v_code, v_dev, v_name, rank_debate.ord, v_table);
  end if;
  if not v_table and d.maker_dev = v_dev then update public.debates set maker = v_name where debates.code = v_code; end if;
  return private.debate_view(v_code, v_dev);
end $$;

-- ---- saved progress (only for players who sign in) --------------------------------

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;

create or replace function public.get_progress()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'signed out' using errcode = '28000'; end if;
  return coalesce((select data from public.progress where user_id = auth.uid()), '{}'::jsonb);
end $$;

create or replace function public.save_progress(data jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'signed out' using errcode = '28000'; end if;
  if jsonb_typeof(data) <> 'object' or octet_length(data::text) > 1000000 then raise exception 'bad' using errcode = '22023'; end if;
  insert into public.progress (user_id, data, updated_at) values (auth.uid(), save_progress.data, now())
  on conflict (user_id) do update set data = excluded.data, updated_at = now();
  return true;
end $$;

-- Deletes the signed-in player's account and everything saved with it.
create or replace function public.delete_my_account()
returns boolean language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'signed out' using errcode = '28000'; end if;
  delete from public.progress where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
  return true;
end $$;

-- ---- anonymous counts -----------------------------------------------------------

create table if not exists public.events (
  id   bigserial primary key,
  at   timestamptz not null default now(),
  kind text not null,
  dev  text not null,
  mode text,
  what text,
  n    int
);
create index if not exists events_at on public.events (at);
alter table public.events enable row level security;

create table if not exists private.settings (k text primary key, v text not null);

create or replace function public.count_event(kind text, dev text, mode text default null, what text default null, n int default null)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if kind not in ('open', 'play', 'end', 'share', 'signin', 'streak') or private.clean(dev, 12) = '' then return false; end if;
  insert into public.events (kind, dev, mode, what, n)
  values (kind, private.clean(dev, 12), nullif(private.clean(mode, 20), ''), nullif(private.clean(what, 30), ''), greatest(-1, least(n, 100000)));
  return true;
end $$;

-- The private page's numbers. It needs the secret kept in private.settings('counts').
create or replace function public.counts(secret text, days int default 30)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then
    raise exception 'no' using errcode = '28000';
  end if;
  return jsonb_build_object(
    'days', days,
    'devices', (select count(distinct dev) from public.events where at >= since),
    'opens', (select count(*) from public.events where kind = 'open' and at >= since),
    'fromLinks', coalesce((select jsonb_object_agg(what, c) from (select what, count(*) c from public.events where kind = 'open' and what is not null and at >= since group by what) x), '{}'::jsonb),
    'plays', coalesce((select jsonb_object_agg(mode, c) from (select mode, count(*) c from public.events where kind = 'play' and at >= since group by mode) x), '{}'::jsonb),
    'shares', coalesce((select jsonb_object_agg(what, c) from (select what, count(*) c from public.events where kind = 'share' and at >= since group by what) x), '{}'::jsonb),
    'signins', (select count(*) from public.events where kind = 'signin' and at >= since),
    'byDay', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'devices', devs, 'plays', plays, 'shares', shares, 'linkOpens', links) order by d desc)
       from (select to_char(date_trunc('day', at), 'YYYY-MM-DD') as d, count(distinct dev) devs,
                    count(*) filter (where kind = 'play') plays, count(*) filter (where kind = 'share') shares,
                    count(*) filter (where kind = 'open' and what is not null) links
             from public.events where at >= since group by 1) x), '[]'::jsonb),
    'debates', (select count(*) from public.debates),
    'debatePeople', (select coalesce(round(avg(c), 1), 0) from (select count(*) c from public.debate_ranks group by code) x),
    'accounts', (select count(*) from public.progress)
  );
end $$;

-- Keeps a free project from pausing after a quiet week (a daily GitHub Action calls it).
create or replace function public.ping() returns boolean language sql security definer set search_path = public as $$
  select (select count(*) from public.debates) >= 0
$$;

-- Only these functions may be called from the game; tables stay closed.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on schema private from anon, authenticated, public;
grant usage on schema public to anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.create_debate(text, jsonb, text, text, jsonb, boolean),
  public.get_debate(text, text), public.rank_debate(text, text, text, jsonb, boolean),
  public.count_event(text, text, text, text, int), public.counts(text, int), public.ping()
  to anon, authenticated;
grant execute on function public.get_progress(), public.save_progress(jsonb), public.delete_my_account() to authenticated;

-- ---- the evening reminder (his pick, 8 Nov 2026) ---------------------------------
-- A device that asked for it: where to send an (empty) push, its time zone, and the
-- local days it last played and was last reminded. No names, no accounts.
create table if not exists public.reminders (
  dev        text primary key,
  endpoint   text not null check (endpoint ~ '^https://'),
  p256dh     text not null,
  auth       text not null,
  tz_min     int not null default 0,     -- minutes behind UTC, as the browser reports it
  hour       int not null default 20 check (hour between 0 and 23),
  played_day date,
  sent_day   date,
  created_at timestamptz not null default now()
);
alter table public.reminders enable row level security;

create or replace function public.save_reminder(dev text, endpoint text, p256dh text, auth text, tz_min int, hour int default 20)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if private.clean(dev, 12) = '' or endpoint !~ '^https://' or length(endpoint) > 1000 or length(p256dh) > 200 or length(auth) > 100 then
    raise exception 'bad' using errcode = '22023';
  end if;
  insert into public.reminders (dev, endpoint, p256dh, auth, tz_min, hour)
  values (private.clean(dev, 12), save_reminder.endpoint, save_reminder.p256dh, save_reminder.auth, greatest(-900, least(save_reminder.tz_min, 900)), greatest(0, least(coalesce(save_reminder.hour, 20), 23)))
  on conflict on constraint reminders_pkey do update set endpoint = excluded.endpoint, p256dh = excluded.p256dh, auth = excluded.auth, tz_min = excluded.tz_min, hour = excluded.hour;
  return true;
end $$;

create or replace function public.stop_reminder(dev text)
returns boolean language sql security definer set search_path = public, private as $$
  delete from public.reminders where reminders.dev = private.clean(stop_reminder.dev, 12) returning true
$$;

-- The device played today (its own date): no reminder tonight.
create or replace function public.reminder_played(dev text, day date)
returns boolean language sql security definer set search_path = public, private as $$
  update public.reminders set played_day = greatest(coalesce(played_day, day), day) where reminders.dev = private.clean(reminder_played.dev, 12) returning true
$$;

-- For the hourly job only (the service role): devices whose local time is their reminder
-- hour, who haven't played or been reminded today. Marks them reminded.
create or replace function private.take_due_reminders()
returns table (dev text, endpoint text) language sql security definer set search_path = public as $$
  update public.reminders r set sent_day = ((now() at time zone 'utc') - make_interval(mins => r.tz_min))::date
  where extract(hour from ((now() at time zone 'utc') - make_interval(mins => r.tz_min))) = r.hour
    and coalesce(r.played_day, date '2000-01-01') < ((now() at time zone 'utc') - make_interval(mins => r.tz_min))::date
    and coalesce(r.sent_day, date '2000-01-01') < ((now() at time zone 'utc') - make_interval(mins => r.tz_min))::date
  returning r.dev, r.endpoint
$$;
create or replace function private.drop_reminder(p_dev text) returns void language sql security definer set search_path = public as $$
  delete from public.reminders where dev = p_dev
$$;
-- The service role reads due devices through this wrapper.
create or replace function public.due_reminders(secret text)
returns table (dev text, endpoint text) language plpgsql security definer set search_path = public, private as $$
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'remind'), '') then raise exception 'no' using errcode = '28000'; end if;
  return query select * from private.take_due_reminders();
end $$;
create or replace function public.gone_reminder(secret text, dev text)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'remind'), '') then raise exception 'no' using errcode = '28000'; end if;
  perform private.drop_reminder(gone_reminder.dev);
  return true;
end $$;

revoke all on public.reminders from anon, authenticated;
revoke execute on function public.save_reminder(text, text, text, text, int, int), public.stop_reminder(text), public.reminder_played(text, date),
  public.due_reminders(text), public.gone_reminder(text, text) from public, anon, authenticated;
grant execute on function public.save_reminder(text, text, text, text, int, int), public.stop_reminder(text), public.reminder_played(text, date),
  public.due_reminders(text), public.gone_reminder(text, text) to anon, authenticated;
