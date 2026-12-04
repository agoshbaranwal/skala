-- Round 30 after the release (4 Dec 2026): Block (both stores ask apps where players interact for a way to block abusive
-- users beside Report; Google: "a function for users to block others"). A device blocks another device; from then on
-- neither sees the other's names, rooms, quizzes, calls or challenges, and neither can join a room the other is in.
-- Players are named to each other by a short key (left(md5('friend:' || dev), 10), as friends_now already does), never by
-- the device code itself. The blocker keeps the name they saw, to list and unblock in Settings.
create table if not exists private.blocks (
  blocker text not null,
  blocked text not null,
  name    text not null default '',
  at      timestamptz not null default now(),
  primary key (blocker, blocked)
);
create index if not exists blocks_blocked on private.blocks (blocked);

create or replace function private.pkey(d text) returns text language sql immutable as $$ select left(md5('friend:' || d), 10) $$;
create or replace function private.blocked(a text, b text) returns boolean language sql stable as $$
  select coalesce(a, '') <> '' and coalesce(b, '') <> '' and a <> b
     and exists (select 1 from private.blocks k where (k.blocker = a and k.blocked = b) or (k.blocker = b and k.blocked = a))
$$;

-- The device behind a key, among everyone this device has met: rooms, quizzes, calls, challenges sent to it.
create or replace function private.dev_of(p_key text, p_dev text) returns text language sql stable as $$
  select d from (
    select p.dev as d from public.room_players p where p.code in (select m.code from public.room_players m where m.dev = p_dev)
    union select r.host_dev from public.rooms r where r.code in (select m.code from public.room_players m where m.dev = p_dev)
    union select q.maker_dev from public.quizzes q
    union select a.dev from public.quiz_answers a
    union select c.maker_dev from public.calls c where c.kind <> 'event'
    union select p.dev from public.call_picks p join public.calls c on c.code = p.code where c.kind <> 'event'
    union select x.dev from public.challenge_results x) all_devs
  where d <> p_dev and private.pkey(d) = p_key limit 1
$$;

create or replace function public.block_player(dev text, key text, name text)
returns boolean language plpgsql security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 20); v_key text := private.clean(key, 10); v_name text := private.clean(name, 20); v_them text;
begin
  if v_dev = '' or char_length(v_key) <> 10 then raise exception 'bad' using errcode = '22023'; end if;
  v_them := private.dev_of(v_key, v_dev);
  if v_them is null then raise exception 'gone' using errcode = 'P0002'; end if;
  insert into private.blocks (blocker, blocked, name) values (v_dev, v_them, v_name)
    on conflict (blocker, blocked) do update set name = excluded.name, at = now();
  return true;
end $$;

create or replace function public.unblock_player(dev text, key text)
returns boolean language sql security definer set search_path = public, private as $$
  with gone as (delete from private.blocks k where k.blocker = private.clean($1, 20) and private.pkey(k.blocked) = private.clean($2, 10) returning 1)
  select exists (select 1 from gone)
$$;

create or replace function public.my_blocks(dev text)
returns jsonb language sql stable security definer set search_path = public, private as $$
  select coalesce(jsonb_agg(jsonb_build_object('key', private.pkey(k.blocked), 'name', k.name, 'at', k.at) order by k.at desc), '[]'::jsonb)
  from private.blocks k where k.blocker = private.clean($1, 20) and private.clean($1, 20) <> ''
$$;

create or replace function private.room_view(p_code text, p_dev text) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'code', r.code, 'mode', r.mode, 'deck', r.deck, 'level', r.level, 'seed', r.seed,
    'host', r.host_name, 'mine', p_dev <> '' and r.host_dev = p_dev, 'started', r.started, 'next', r.next_code,
    'next_host', (select n.host_name from public.rooms n where n.code = r.next_code),
    'joined', p_dev <> '' and exists (select 1 from public.room_players p where p.code = r.code and p.dev = p_dev),
    'players', coalesce((select jsonb_agg(jsonb_build_object(
        'name', p.name, 'key', private.pkey(p.dev), 'state', p.state, 'score', p.score, 'tiles', p.tiles, 'path', p.path,
        'me', p_dev <> '' and p.dev = p_dev, 'host', p.dev = r.host_dev,
        'idle', floor(extract(epoch from now() - p.updated_at))::int) order by p.joined_at)
      from public.room_players p where p.code = r.code and not private.blocked(p_dev, p.dev)), '[]'::jsonb))
  from public.rooms r where r.code = p_code and r.created_at >= now() - interval '7 days'
$$;

create or replace function public.join_room(code text, dev text, name text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := private.clean(code, 10);
  v_dev text := private.clean(dev, 20);
  v_name text := private.clean(name, 20);
  r public.rooms;
begin
  select * into r from public.rooms x where x.code = v_code and x.created_at >= now() - interval '7 days' for update;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev = '' or v_name = '' then raise exception 'bad' using errcode = '22023'; end if;
  if private.blocked(v_dev, r.host_dev) or exists (select 1 from public.room_players p where p.code = v_code and private.blocked(v_dev, p.dev)) then
    raise exception 'gone' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.room_players p where p.code = v_code and lower(p.name) = lower(v_name) and p.dev <> v_dev) then
    raise exception 'taken' using errcode = '23505';
  end if;
  if not exists (select 1 from public.room_players p where p.code = v_code and p.dev = v_dev)
     and (select count(*) from public.room_players p where p.code = v_code) >= 30 then
    raise exception 'full' using errcode = '22023';
  end if;
  insert into public.room_players (code, dev, name) values (v_code, v_dev, v_name)
    on conflict on constraint room_players_pkey do update set name = excluded.name, updated_at = now();
  if r.host_dev = v_dev then update public.rooms x set host_name = v_name where x.code = v_code; end if;
  return private.room_view(v_code, v_dev);
end $$;

create or replace function public.friends_now(dev text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 20); r jsonb;
begin
  if v_dev = '' then raise exception 'bad' using errcode = '22023'; end if;
  with mine as (
    select p.code from public.room_players p where p.dev = v_dev and p.joined_at > now() - interval '60 days'),
  friends as (
    select distinct p.dev from public.room_players p join mine using (code) where p.dev <> v_dev and not private.blocked(v_dev, p.dev)),
  here as (
    select distinct on (p.dev) p.dev, p.name, p.code, p.state, r.started, p.updated_at
      from public.room_players p join friends f using (dev) join public.rooms r on r.code = p.code
     where r.created_at > now() - interval '1 day'
       and ((p.state = 'in' and not r.started and p.updated_at > now() - interval '40 seconds')
         or (p.state = 'playing' and p.updated_at > now() - interval '20 seconds'))
       and not exists (select 1 from public.room_players me where me.code = p.code and me.dev = v_dev)
     order by p.dev, p.updated_at desc)
  select coalesce(jsonb_agg(jsonb_build_object(
      'key', left(md5('friend:' || h.dev), 10), 'name', h.name,
      'state', case when h.state = 'in' and not h.started then 'waiting' else 'playing' end,
      'code', case when h.state = 'in' and not h.started then h.code else null end) order by h.updated_at desc), '[]'::jsonb)
    into r from (select * from here limit 12) h;
  return r;
end $$;

create or replace function public.friends_today(dev text, day text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 20); r jsonb;
begin
  if v_dev = '' or day !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'bad' using errcode = '22023'; end if;
  with mine as (
    select p.code from public.room_players p where p.dev = v_dev and p.joined_at > now() - interval '60 days'),
  them as (
    select p.dev, (array_agg(p.name order by p.updated_at desc))[1] as name, max(p.updated_at) as last,
           (array_agg(p.code order by p.updated_at desc))[1:20] as codes
      from public.room_players p join mine using (code) where p.dev <> v_dev and not private.blocked(v_dev, p.dev) group by p.dev),
  rec as (
    select t.dev,
           count(*) filter (where a.score > b.score) as won,
           count(*) filter (where b.score > a.score) as lost
      from them t join public.room_players b on b.dev = t.dev
      join public.room_players a on a.code = b.code and a.dev = v_dev
     where a.state = 'done' and b.state = 'done' and a.joined_at > now() - interval '60 days' group by t.dev),
  played as (
    select distinct e.dev from public.events e
     where e.kind = 'end' and e.mode = 'daily' and e.what = day and e.at > now() - interval '3 days')
  select coalesce(jsonb_agg(jsonb_build_object(
      'name', t.name, 'key', left(md5('friend:' || t.dev), 10), 'won', coalesce(rc.won, 0), 'lost', coalesce(rc.lost, 0),
      'played', exists (select 1 from played pl where pl.dev = left(t.dev, 12)), 'codes', to_jsonb(t.codes)) order by t.last desc), '[]'::jsonb)
    into r from (select * from them order by last desc limit 30) t left join rec rc using (dev);
  return r;
end $$;

create or replace function private.quiz_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', q.code, 'list', q.list, 'maker', q.maker, 'makerKey', private.pkey(q.maker_dev),
    'mine', q.maker_dev = p_dev,
    'count', (select count(*) from public.quiz_answers a where a.code = q.code),
    'answered', exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev),
    'most', cardinality(q.ord) * 2,
    -- The maker's order and the board: only to the maker, and to someone who has ranked it.
    'ord', case when q.maker_dev = p_dev or exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev) then to_jsonb(q.ord) else null end,
    'mineOrd', (select to_jsonb(a.ord) from public.quiz_answers a where a.code = q.code and a.dev = p_dev),
    'board', case when q.maker_dev = p_dev or exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev) then
      coalesce((select jsonb_agg(jsonb_build_object('name', a.name, 'key', private.pkey(a.dev), 'score', a.score, 'me', a.dev = p_dev) order by a.score desc, a.at)
                from public.quiz_answers a where a.code = q.code and not private.blocked(p_dev, a.dev)), '[]'::jsonb) else null end)
  from public.quizzes q where q.code = p_code
$$;

create or replace function private.call_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', c.code, 'q', c.q, 'qx', c.qx, 'items', c.items, 'maker', c.maker, 'makerKey', case when c.kind = 'event' then null else private.pkey(c.maker_dev) end, 'kind', c.kind, 'topic', c.topic,
    'region', c.region, 'source', c.source, 'resultOn', c.result_on, 'void', c.void, 'opens', c.opens_at,
    'mine', c.maker_dev = p_dev,
    'settled', c.result is not null,
    'result', to_jsonb(c.result),
    'count', (select count(*) from public.call_picks p where p.code = c.code),
    'myOrd', (select to_jsonb(p.ord) from public.call_picks p where p.code = c.code and p.dev = p_dev),
    -- Before calls close: who has called it, never how (a friends' call only).
    'names', case when c.kind = 'event' then '[]'::jsonb else
      (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'key', private.pkey(p.dev), 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code and not private.blocked(p_dev, p.dev)) end,
    -- Once calls close (and before the result): everyone's call, for the group to argue about (a friends' call only).
    'calls', case when c.kind <> 'event' and c.result is null and c.closes_at is not null and now() >= c.closes_at then
      (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'key', private.pkey(p.dev), 'ord', to_jsonb(p.ord), 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code and not private.blocked(p_dev, p.dev)) end,
    'table', case when c.result is null then null else
      (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'key', t.key, 'points', t.pts, 'ord', to_jsonb(t.ord), 'me', t.me) order by t.pts desc, t.at), '[]'::jsonb)
       from (select p.name, p.ord, p.at, p.dev = p_dev as me, private.pkey(p.dev) as key, private.call_points(p.ord, c.result) as pts from public.call_picks p
             where p.code = c.code and (c.kind <> 'event' or p.dev = p_dev) and not private.blocked(p_dev, p.dev)) t) end,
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
      from friends f where not private.blocked(v_dev, f.dev))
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

-- A room, a quiz or a call by someone either side has blocked is gone for the other.
create or replace function public.get_room(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v jsonb; v_code text := private.clean(code, 10); v_dev text := private.clean(dev, 20);
begin
  if exists (select 1 from public.rooms r where r.code = v_code and private.blocked(v_dev, r.host_dev)) then raise exception 'gone' using errcode = 'P0002'; end if;
  v := private.room_view(v_code, v_dev);
  if v is null then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev <> '' then
    update public.room_players p set updated_at = now()
     where p.code = v_code and p.dev = v_dev and p.state = 'in' and p.updated_at < now() - interval '15 seconds';
  end if;
  return v;
end $$;

create or replace function public.get_quiz(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare r jsonb;
begin
  if exists (select 1 from public.quizzes q where q.code = private.clean($1, 12) and private.blocked(private.clean($2, 20), q.maker_dev)) then raise exception 'gone' using errcode = 'P0002'; end if;
  r := private.quiz_view(private.clean($1, 12), private.clean($2, 20));
  if r is null then raise exception 'gone' using errcode = 'P0002'; end if;
  return r;
end $$;

create or replace function public.get_call(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare r jsonb;
begin
  if exists (select 1 from public.calls c where c.code = private.clean($1, 12) and c.kind <> 'event' and private.blocked(private.clean($2, 20), c.maker_dev)) then raise exception 'gone' using errcode = 'P0002'; end if;
  r := private.call_view(private.clean($1, 12), private.clean($2, 20));
  if r is null then raise exception 'gone' using errcode = 'P0002'; end if;
  return r;
end $$;

-- Challenges: the inbox owner's device says who is asking, so a blocked sender's scores never show (with each sender's key).
create or replace function public.my_challenges(inbox text, dev text)
returns jsonb language sql security definer set search_path = public, private as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'key', private.pkey(r.dev), 'back', r.back, 'way', r.way, 'deck', r.deck, 'seed', r.seed,
           'code', r.code, 'rg', r.rg, 'score', r.score, 'beat', r.beat, 'at', r.at) order by r.at desc), '[]'::jsonb)
  from (select * from public.challenge_results x
        where char_length(private.clean($1, 16)) >= 6 and x.inbox = private.clean($1, 16) and x.at > now() - interval '14 days'
          and not private.blocked(private.clean($2, 20), x.dev)
        order by x.at desc limit 20) r
$$;

revoke execute on function public.block_player(text, text, text), public.unblock_player(text, text), public.my_blocks(text), public.my_challenges(text, text) from public;
grant execute on function public.block_player(text, text, text), public.unblock_player(text, text), public.my_blocks(text), public.my_challenges(text, text) to anon, authenticated;
