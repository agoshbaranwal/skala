-- 26 Nov 2026 (Round 24): Call it, every week. His words: "call it should show a timer. And it should renew weekly. And
-- make a leaderboard of people who called it right and how many. Make it such that once people make the call, they cant
-- change it. Also since these are major topics from around the world ... any kind of biggest global topics."
-- His picks: the leaderboard shows friends by name and everyone else only as a place (A: his Round 19 rule, never a
-- stranger's name, stands); a helper on his Mac enters the results and writes the next week's calls; 3 new calls a week.
-- My call (he asked "you search what really happened ... I hope this is reliable?"): a call is "called right" when its #1
-- is the real #1; points (+3 the exact place, +1 one off) break ties.
--
--  * A call, once made, is final: pick_call refuses a second one ('taken'), for events and friends' calls alike.
--  * An event can wait to open (opens_at: the Monday it appears), carry its question in every language (qx), be shown in
--    India only (region 'IN', for rupee and Bollywood calls), name where its result comes from (source) and when
--    (result_on), be voided when it can't be decided (void: nobody scores), and say why the helper left it (needs).
--  * The result of an event can be fixed for 24 hours after it is entered (everyone is scored again: the view works points
--    out each time), as a friends' call already could.
--  * call_board: the leaderboard, this week (results entered since Monday 00:00 UTC) or all time: your right calls, points
--    and place among everyone; your friends (rooms in the last 60 days, friends' calls in the last 120) by name.
--  * The dashboard and the helper (the dashboard's key): events_admin lists every event, save_event writes one,
--    void_event and flag_event.

alter table public.calls add column if not exists opens_at timestamptz;
alter table public.calls add column if not exists qx jsonb;
alter table public.calls add column if not exists region text;
alter table public.calls add column if not exists source text;
alter table public.calls add column if not exists result_on date;
alter table public.calls add column if not exists void boolean not null default false;
alter table public.calls add column if not exists needs text;

create or replace function private.is_admin(secret text) returns boolean language sql stable security definer set search_path = public, private as $$
  select secret is not null and secret <> '' and secret = coalesce((select v from private.settings where k = 'counts'), '')
$$;

create or replace function private.call_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', c.code, 'q', c.q, 'qx', c.qx, 'items', c.items, 'maker', c.maker, 'kind', c.kind, 'topic', c.topic,
    'region', c.region, 'source', c.source, 'resultOn', c.result_on, 'void', c.void, 'opens', c.opens_at,
    'mine', c.maker_dev = p_dev,
    'settled', c.result is not null,
    'result', to_jsonb(c.result),
    'count', (select count(*) from public.call_picks p where p.code = c.code),
    'myOrd', (select to_jsonb(p.ord) from public.call_picks p where p.code = c.code and p.dev = p_dev),
    -- Before calls close: who has called it, never how (a friends' call only).
    'names', case when c.kind = 'event' then '[]'::jsonb else
      (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code) end,
    -- Once calls close (and before the result): everyone's call, for the group to argue about (a friends' call only).
    'calls', case when c.kind <> 'event' and c.result is null and c.closes_at is not null and now() >= c.closes_at then
      (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'ord', to_jsonb(p.ord), 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code) end,
    'table', case when c.result is null then null else
      (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'points', t.pts, 'ord', to_jsonb(t.ord), 'me', t.me) order by t.pts desc, t.at), '[]'::jsonb)
       from (select p.name, p.ord, p.at, p.dev = p_dev as me, private.call_points(p.ord, c.result) as pts from public.call_picks p
             where p.code = c.code and (c.kind <> 'event' or p.dev = p_dev)) t) end,
    -- An event: the crowd's order to everyone once calls close; before that, to anyone who has made their own call, once at
    -- least 10 have called it (with fewer, an average could give away one stranger's call).
    'crowd', case when c.kind = 'event' and (c.result is not null or (c.closes_at is not null and now() >= c.closes_at)
                                            or (exists (select 1 from public.call_picks m where m.code = c.code and m.dev = p_dev)
                                                and (select count(*) from public.call_picks n where n.code = c.code) >= 10)) then
      (select jsonb_agg(a.item order by a.k, a.item) from (select u.item, avg(u.k) as k
         from public.call_picks p, unnest(p.ord) with ordinality as u(item, k) where p.code = c.code group by u.item) a) end,
    'rank', case when c.kind = 'event' and c.result is not null and exists (select 1 from public.call_picks m where m.code = c.code and m.dev = p_dev) then
      1 + (select count(*) from public.call_picks p where p.code = c.code
             and private.call_points(p.ord, c.result) > (select private.call_points(m.ord, c.result) from public.call_picks m where m.code = c.code and m.dev = p_dev)) end,
    -- Round 24: called right = your #1 is the real #1; how many of everyone did (a share, never who).
    'calledRight', case when c.result is not null then (select p.ord[1] = c.result[1] from public.call_picks p where p.code = c.code and p.dev = p_dev) end,
    'rightPct', case when c.kind = 'event' and c.result is not null and exists (select 1 from public.call_picks p where p.code = c.code) then
      (select round(100.0 * count(*) filter (where p.ord[1] = c.result[1]) / count(*))::int from public.call_picks p where p.code = c.code) end,
    'most', jsonb_array_length(c.items) * 3,
    'closes', c.closes_at,
    'open', c.result is null and not c.void and (c.opens_at is null or now() >= c.opens_at) and (c.closes_at is null or now() < c.closes_at),
    -- The maker of a friends' call can fix the result for 24 hours after entering it.
    'fixable', c.kind <> 'event' and c.maker_dev = p_dev and c.result is not null and c.settled_at is not null and c.settled_at > now() - interval '24 hours')
  from public.calls c where c.code = p_code
$$;

-- A call is made once (his rule, 25 Nov 2026): no second call on the same question from the same phone.
create or replace function public.pick_call(code text, dev text, name text, ord jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20); v_ord int[] := private.int_array($4); c public.calls;
begin
  select * into c from public.calls x where x.code = v_code;
  if not found or (c.opens_at is not null and now() < c.opens_at) then raise exception 'gone' using errcode = 'P0002'; end if;
  if c.result is not null or c.void then raise exception 'closed' using errcode = '22023'; end if;
  if c.closes_at is not null and now() >= c.closes_at then raise exception 'locked' using errcode = '22023'; end if;
  if v_dev = '' or v_name = '' or not private.is_order(v_ord, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  if exists (select 1 from public.call_picks p where p.code = v_code and p.dev = v_dev) then raise exception 'taken' using errcode = '23505'; end if;
  insert into public.call_picks (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord);
  return private.call_view(v_code, v_dev);
end $$;

-- The events a player sees: open ones first (closing soonest first), then those waiting for their result, then the ones
-- decided or voided in the last 35 days, newest first. Not yet open ones never show; India-only ones only in India.
drop function if exists public.get_events(text);
create or replace function public.get_events(dev text, region text default '')
returns jsonb language sql security definer set search_path = public, private as $$
  select coalesce(jsonb_agg(private.call_view(c.code, private.clean($1, 20)) order by
           case when c.result is null and not c.void and (c.closes_at is null or now() < c.closes_at) then 0
                when c.result is null and not c.void then 1 else 2 end,
           case when c.result is null and not c.void then c.closes_at end, c.settled_at desc), '[]'::jsonb)
  from public.calls c
  where c.kind = 'event'
    and (c.opens_at is null or c.opens_at <= now())
    and (c.region is null or c.region = upper(private.clean($2, 4)))
    and ((c.result is null and not c.void) or coalesce(c.settled_at, c.closes_at, c.created_at) > now() - interval '35 days')
$$;

-- The leaderboard (his pick A): your right calls, points and place among everyone; your friends by name, everyone else
-- only as a number. Ready-made events only: every player can call the same ones.
create or replace function public.call_board(dev text, scope text default 'week')
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 20); since timestamptz; r jsonb;
begin
  if v_dev = '' then raise exception 'bad' using errcode = '22023'; end if;
  since := case when scope = 'all' then '-infinity'::timestamptz else date_trunc('week', now()) end;
  with scored as (
    select p.dev, (p.ord[1] = c.result[1]) as ok, private.call_points(p.ord, c.result) as pts
      from public.call_picks p join public.calls c on c.code = p.code
     where c.kind = 'event' and c.result is not null and not c.void and c.settled_at >= since
       and not exists (select 1 from private.excluded_devices x where x.dev = p.dev or x.dev = left(p.dev, 12))),
  per as (select s.dev, count(*) filter (where s.ok)::int as rt, sum(s.pts)::int as pts, count(*)::int as n from scored s group by s.dev),
  friends as (
    select p.dev from public.room_players p
     where p.dev <> v_dev and p.code in (select m.code from public.room_players m where m.dev = v_dev and m.joined_at > now() - interval '60 days')
    union
    select p.dev from public.call_picks p join public.calls c on c.code = p.code
     where c.kind = 'own' and p.dev <> v_dev and p.at > now() - interval '120 days'
       and exists (select 1 from public.call_picks m where m.code = p.code and m.dev = v_dev)),
  named as (
    select f.dev, (select n.name from (
        select rp.name, rp.updated_at as at from public.room_players rp where rp.dev = f.dev
        union all select cp.name, cp.at from public.call_picks cp where cp.dev = f.dev) n order by n.at desc limit 1) as name
      from friends f)
  select jsonb_build_object(
    'scope', case when scope = 'all' then 'all' else 'week' end,
    'of', (select count(*) from per),
    'best', (select max(rt) from per),
    'me', (select jsonb_build_object('right', m.rt, 'points', m.pts, 'calls', m.n,
             'rank', 1 + (select count(*) from per o where o.rt > m.rt or (o.rt = m.rt and o.pts > m.pts)))
             from per m where m.dev = v_dev),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('name', x.name, 'right', x.rt, 'points', x.pts, 'me', x.me) order by x.rt desc, x.pts desc, x.me desc, x.name)
       from (select nm.name, pe.rt, pe.pts, false as me from named nm join per pe on pe.dev = nm.dev where nm.name is not null
             union all select null, pe.rt, pe.pts, true from per pe where pe.dev = v_dev
             order by 2 desc, 3 desc limit 31) x), '[]'::jsonb),
    'friendCount', (select count(*) from friends)
  ) into r;
  return r;
end $$;

-- ---- The dashboard and the helper (the dashboard's key) -------------------------------------------------------------

-- Every event, open or not yet, with how many have called it and anything the helper left for the owner.
create or replace function public.events_admin(secret text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'code', c.code, 'q', c.q, 'qx', c.qx, 'items', c.items, 'topic', c.topic, 'region', c.region, 'source', c.source,
      'resultOn', c.result_on, 'opens', c.opens_at, 'closes', c.closes_at, 'result', to_jsonb(c.result), 'settledAt', c.settled_at,
      'void', c.void, 'needs', c.needs, 'count', (select count(*) from public.call_picks p where p.code = c.code),
      'fixable', c.result is not null and c.settled_at > now() - interval '24 hours')
      order by c.opens_at nulls first, c.closes_at), '[]'::jsonb)
    from public.calls c where c.kind = 'event');
end $$;

-- Write an event: a new one, or one nobody has called yet (once someone has, only its translations, source and result
-- date can change: never the question, the options or the times).
create or replace function public.save_event(secret text, ev jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text := lower(private.clean(ev->>'code', 12)); v_q text := private.clean(ev->>'q', 80); v_items jsonb; n int;
  v_topic text := private.clean(ev->>'topic', 12); v_region text := nullif(upper(private.clean(ev->>'region', 4)), '');
  v_closes timestamptz := (ev->>'closes')::timestamptz; v_opens timestamptz := nullif(ev->>'opens', '')::timestamptz;
  v_on date := nullif(ev->>'resultOn', '')::date; v_source text := nullif(private.clean(ev->>'source', 80), ''); v_qx jsonb := nullif(ev->'qx', 'null'::jsonb);
  picked boolean;
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  if jsonb_typeof(ev->'items') <> 'array' then raise exception 'bad' using errcode = '22023'; end if;
  select jsonb_agg(private.clean(x, 48) order by k) into v_items from jsonb_array_elements_text(ev->'items') with ordinality as e(x, k);
  n := coalesce(jsonb_array_length(v_items), 0);
  if v_code !~ '^[a-z0-9]{3,12}$' or v_q = '' or n not between 3 and 6
     or exists (select 1 from jsonb_array_elements_text(v_items) x where x = '')
     or (select count(distinct lower(x)) from jsonb_array_elements_text(v_items) x) <> n
     or v_topic !~ '^[a-z]{2,12}$' or v_closes is null or (v_opens is not null and v_opens >= v_closes)
     or (v_on is not null and v_on < v_closes::date) or coalesce(v_region, 'IN') <> 'IN'
     or (v_qx is not null and (jsonb_typeof(v_qx) <> 'object'
         or exists (select 1 from jsonb_each(v_qx) e where e.key !~ '^[a-z]{2}(-[A-Za-z]{2,4})?$' or jsonb_typeof(e.value) <> 'string' or char_length(e.value #>> '{}') not between 1 and 120))) then
    raise exception 'bad' using errcode = '22023';
  end if;
  select exists (select 1 from public.call_picks p where p.code = v_code) into picked;
  if exists (select 1 from public.calls c where c.code = v_code and c.kind <> 'event') then raise exception 'bad' using errcode = '22023'; end if;
  if picked then
    update public.calls c set qx = coalesce(v_qx, c.qx), source = coalesce(v_source, c.source), result_on = coalesce(v_on, c.result_on) where c.code = v_code;
  else
    insert into public.calls (code, q, qx, items, maker, maker_dev, kind, topic, closes_at, opens_at, region, source, result_on)
      values (v_code, v_q, v_qx, v_items, 'Skala', 'skala', 'event', v_topic, v_closes, v_opens, v_region, v_source, v_on)
    on conflict (code) do update set q = excluded.q, qx = excluded.qx, items = excluded.items, topic = excluded.topic, closes_at = excluded.closes_at,
      opens_at = excluded.opens_at, region = excluded.region, source = excluded.source, result_on = excluded.result_on, needs = null;
  end if;
  return private.call_view(v_code, '');
end $$;

-- The result of an event, from the dashboard or the helper; it can be fixed for 24 hours after it is first entered.
create or replace function public.settle_event(secret text, code text, result jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($2, 12); v_res int[] := private.int_array($3); c public.calls;
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  select * into c from public.calls x where x.code = v_code and x.kind = 'event';
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if c.void or (c.result is not null and c.settled_at <= now() - interval '24 hours') then raise exception 'closed' using errcode = '22023'; end if;
  if not private.is_order(v_res, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  update public.calls x set result = v_res, settled_at = coalesce(x.settled_at, now()), needs = null where x.code = v_code;
  return private.call_view(v_code, '');
end $$;

-- Cancelled or undecidable: nobody scores, and it shows as "Called off".
create or replace function public.void_event(secret text, code text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($2, 12);
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  update public.calls x set void = true, result = null, settled_at = now(), needs = null where x.code = v_code and x.kind = 'event';
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  return private.call_view(v_code, '');
end $$;

-- The helper couldn't settle an event (sources disagree, the figure isn't final): why, for the dashboard. null clears it.
create or replace function public.flag_event(secret text, code text, why text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($2, 12);
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  update public.calls x set needs = nullif(private.clean($3, 300), '') where x.code = v_code and x.kind = 'event';
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  return private.call_view(v_code, '');
end $$;

-- The helper's last run (when, and one line of what it did), for the dashboard: it runs once a day on the owner's Mac.
create or replace function public.helper_ping(secret text, note text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  insert into private.settings (k, v) values ('callit_helper', jsonb_build_object('at', now(), 'note', private.clean(note, 400))::text)
    on conflict (k) do update set v = excluded.v;
  return jsonb_build_object('ok', true);
end $$;
create or replace function public.helper_status(secret text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if not private.is_admin(secret) then raise exception 'no' using errcode = '28000'; end if;
  return coalesce((select v::jsonb from private.settings where k = 'callit_helper'), '{}'::jsonb);
end $$;

revoke execute on function private.call_view(text, text), private.is_admin(text) from public, anon, authenticated;
grant execute on function public.pick_call(text, text, text, jsonb), public.get_events(text, text), public.call_board(text, text),
  public.events_admin(text), public.save_event(text, jsonb), public.settle_event(text, text, jsonb), public.void_event(text, text),
  public.flag_event(text, text, text), public.helper_ping(text, text), public.helper_status(text) to anon, authenticated;
