-- Round 30 after the release (4 Dec 2026), his list: "Crash and error reports from real phones" and "Next-day return by link
-- code on the analytics page".

-- 1. Errors from real phones: what failed and where (message, file:line), the app's version, the platform (web, android,
-- ios), the browser and system family, and the screen. Never who: no device code, no name, no account. The same error on
-- the same version and platform is one row with a count. At most 500 new rows an hour, kept 60 days.
create table if not exists private.errors (
  id       bigint generated always as identity primary key,
  msg      text not null,
  src      text not null default '',
  stack    text not null default '',
  ver      text not null default '',
  plat     text not null default '',
  ua       text not null default '',
  state    text not null default '',
  n        int not null default 1,
  first_at timestamptz not null default now(),
  last_at  timestamptz not null default now(),
  unique (msg, src, ver, plat)
);

create or replace function public.log_error(msg text, src text, stack text, ver text, plat text, ua text, state text)
returns boolean language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare
  v_msg text := left(btrim(coalesce(log_error.msg, '')), 300);
  v_src text := left(coalesce(log_error.src, ''), 200);
  v_ver text := left(coalesce(log_error.ver, ''), 20);
  v_plat text := left(coalesce(log_error.plat, ''), 20);
begin
  if v_msg = '' then return false; end if;
  if (select count(*) from private.errors e where e.first_at > now() - interval '1 hour') >= 500
     and not exists (select 1 from private.errors e where e.msg = v_msg and e.src = v_src and e.ver = v_ver and e.plat = v_plat) then
    return false;
  end if;
  insert into private.errors as x (msg, src, stack, ver, plat, ua, state)
    values (v_msg, v_src, left(coalesce(log_error.stack, ''), 1500), v_ver, v_plat, left(coalesce(log_error.ua, ''), 80), left(coalesce(log_error.state, ''), 30))
    on conflict (msg, src, ver, plat) do update set n = x.n + 1, last_at = now(), stack = excluded.stack, ua = excluded.ua, state = excluded.state;
  if random() < 0.02 then delete from private.errors e where e.last_at < now() - interval '60 days'; end if;
  return true;
end $$;

create or replace function public.errors_list(secret text, days int default 14)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then raise exception 'no' using errcode = '28000'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('msg', e.msg, 'src', e.src, 'stack', e.stack, 'ver', e.ver, 'plat', e.plat, 'ua', e.ua,
            'state', e.state, 'n', e.n, 'first', e.first_at, 'last', e.last_at) order by e.last_at desc)
     from (select * from private.errors x where x.last_at > now() - make_interval(days => greatest(1, least(days, 60))) order by x.n desc, x.last_at desc limit 40) e), '[]'::jsonb);
end $$;

-- 2. Next-day return by link code: of the new players a code brought (their first visit came through it, their first game
-- in the period), how many came back the next day and a week later. The same windows as "Do new players come back?" on the
-- page (next day: back between 20 hours and 2 days after the first game, counted once 2 days have passed; a week: between
-- 6 and 9 days, counted once 9 days have passed). Only his own codes (not a friend's share code), never a test device.
create or replace function public.link_returns(secret text, days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 3650)));
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then raise exception 'no' using errcode = '28000'; end if;
  return (with
    allev as (select e.* from public.events e where not exists (select 1 from private.excluded_devices x where x.dev = e.dev)),
    shares as (select distinct ref from allev where kind = 'share' and ref is not null),
    firstopen as (select distinct on (dev) dev, ref from allev where kind = 'open' order by dev, at),
    firstplay as (select dev, min(at) as first from allev where kind = 'play' group by dev),
    newp as (select o.ref, p.dev, p.first from firstopen o join firstplay p using (dev)
              where o.ref is not null and p.first >= since and o.ref not in (select ref from shares))
    select coalesce(jsonb_agg(jsonb_build_object('code', r.ref, 'newPlayers', r.np, 'nextDay', r.nd, 'eligibleNextDay', r.end_, 'week', r.wk, 'eligibleWeek', r.ewk) order by r.np desc), '[]'::jsonb)
    from (select n.ref, count(*) as np,
                 count(*) filter (where n.first < now() - interval '2 days' and exists (select 1 from allev e where e.dev = n.dev and e.at >= n.first + interval '20 hours' and e.at < n.first + interval '2 days')) as nd,
                 count(*) filter (where n.first < now() - interval '2 days') as end_,
                 count(*) filter (where n.first < now() - interval '9 days' and exists (select 1 from allev e where e.dev = n.dev and e.at >= n.first + interval '6 days' and e.at < n.first + interval '9 days')) as wk,
                 count(*) filter (where n.first < now() - interval '9 days') as ewk
            from newp n group by n.ref order by count(*) desc limit 40) r);
end $$;

revoke execute on function public.log_error(text, text, text, text, text, text, text), public.errors_list(text, int), public.link_returns(text, int) from public;
grant execute on function public.log_error(text, text, text, text, text, text, text), public.errors_list(text, int), public.link_returns(text, int) to anon, authenticated;
