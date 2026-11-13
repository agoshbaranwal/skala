-- 13 Nov 2026 (Round 19): the friend games after the research (his picks and words in ROUND19.md).
--  * How well do you know me: scored by closeness, out of 2 per item (2 for the exact place, 1 for one place off), so a
--    close friend who swaps two neighbours scores 8 of 10, not 3 of 5.
--  * Blind rank: a board under each link: everyone who played the same five, best first. A device's first play counts.
--  * Call it: ready-made events (Skala writes the question and enters the result once for everyone, from the dashboard);
--    once calls close, everyone sees everyone's calls (before, nothing showed until the maker entered the result).

-- ---- How well do you know me: closeness ------------------------------------------------------------------------------

create or replace function private.quiz_points(p int[], r int[]) returns int language sql immutable as $$
  select coalesce(sum(case when pp.k = rr.k then 2 when abs(pp.k - rr.k) = 1 then 1 else 0 end), 0)::int
  from unnest(p) with ordinality as pp(item, k) join unnest(r) with ordinality as rr(item, k) using (item)
$$;

create or replace function private.quiz_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', q.code, 'list', q.list, 'maker', q.maker,
    'mine', q.maker_dev = p_dev,
    'count', (select count(*) from public.quiz_answers a where a.code = q.code),
    'answered', exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev),
    'most', cardinality(q.ord) * 2,
    -- The maker's order and the board: only to the maker, and to someone who has ranked it.
    'ord', case when q.maker_dev = p_dev or exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev) then to_jsonb(q.ord) else null end,
    'mineOrd', (select to_jsonb(a.ord) from public.quiz_answers a where a.code = q.code and a.dev = p_dev),
    'board', case when q.maker_dev = p_dev or exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev) then
      coalesce((select jsonb_agg(jsonb_build_object('name', a.name, 'score', a.score, 'me', a.dev = p_dev) order by a.score desc, a.at)
                from public.quiz_answers a where a.code = q.code), '[]'::jsonb) else null end)
  from public.quizzes q where q.code = p_code
$$;

create or replace function public.answer_quiz(code text, dev text, name text, ord jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20); v_ord int[] := private.int_array($4); q public.quizzes; s int;
begin
  select * into q from public.quizzes x where x.code = v_code;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev = '' or v_name = '' or not private.is_order(v_ord, cardinality(q.ord)) then raise exception 'bad' using errcode = '22023'; end if;
  if q.maker_dev = v_dev then raise exception 'own' using errcode = '22023'; end if;
  s := private.quiz_points(v_ord, q.ord);
  insert into public.quiz_answers as a (code, dev, name, ord, score) values (v_code, v_dev, v_name, v_ord, s)
    on conflict on constraint quiz_answers_pkey do update set name = excluded.name, ord = excluded.ord, score = excluded.score, at = now();
  return private.quiz_view(v_code, v_dev);
end $$;
-- Answers made before today are scored again the new way.
update public.quiz_answers a set score = private.quiz_points(a.ord, q.ord) from public.quizzes q where q.code = a.code;

-- ---- Blind rank: a board under each link -------------------------------------------------------------------------

create table if not exists public.blind_plays (
  key   text not null check (char_length(key) between 3 and 60),  -- the five: seed, category and difficulty of the link
  dev   text not null,
  name  text not null default '',
  score int not null check (score between 0 and 5),
  at    timestamptz not null default now(),
  primary key (key, dev)
);
alter table public.blind_plays enable row level security;

create or replace function private.blind_board(p_key text, p_dev text) returns jsonb language sql stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', b.name, 'score', b.score, 'me', b.dev = p_dev) order by b.score desc, b.at), '[]'::jsonb)
  from (select * from public.blind_plays x where x.key = p_key order by x.score desc, x.at limit 30) b
$$;

-- A device's first play of these five is the one that counts (a second try knows the answers).
create or replace function public.play_blind(key text, dev text, name text, score int)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_key text := private.clean($1, 60); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20);
begin
  delete from public.blind_plays where at < now() - interval '60 days';
  if v_key = '' or v_dev = '' or $4 is null or $4 not between 0 and 5 then raise exception 'bad' using errcode = '22023'; end if;
  insert into public.blind_plays (key, dev, name, score) values (v_key, v_dev, v_name, $4) on conflict do nothing;
  if v_name <> '' then update public.blind_plays b set name = v_name where b.key = v_key and b.dev = v_dev; end if;
  return private.blind_board(v_key, v_dev);
end $$;

create or replace function public.get_blind(key text, dev text)
returns jsonb language sql security definer set search_path = public, private as $$
  select private.blind_board(private.clean($1, 60), private.clean($2, 20))
$$;

-- ---- Call it: everyone's calls once calls close; ready-made events -----------------------------------------------
-- An event is called by every player, strangers to each other: it never lists names or anyone else's call. Once calls
-- close it shows the crowd's order (each option by its average place), and after the result your points and your place.

alter table public.calls add column if not exists kind text not null default 'own';
alter table public.calls add column if not exists topic text;

create or replace function private.call_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', c.code, 'q', c.q, 'items', c.items, 'maker', c.maker, 'kind', c.kind, 'topic', c.topic,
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
    -- An event: the crowd's order once calls close, and your place among everyone once it's decided.
    'crowd', case when c.kind = 'event' and (c.result is not null or (c.closes_at is not null and now() >= c.closes_at)) then
      (select jsonb_agg(a.item order by a.k, a.item) from (select u.item, avg(u.k) as k
         from public.call_picks p, unnest(p.ord) with ordinality as u(item, k) where p.code = c.code group by u.item) a) end,
    'rank', case when c.kind = 'event' and c.result is not null and exists (select 1 from public.call_picks m where m.code = c.code and m.dev = p_dev) then
      1 + (select count(*) from public.call_picks p where p.code = c.code
             and private.call_points(p.ord, c.result) > (select private.call_points(m.ord, c.result) from public.call_picks m where m.code = c.code and m.dev = p_dev)) end,
    'most', jsonb_array_length(c.items) * 3,
    'closes', c.closes_at,
    'open', c.result is null and (c.closes_at is null or now() < c.closes_at))
  from public.calls c where c.code = p_code
$$;

-- Events, open ones first by when they close, then the decided ones.
create or replace function public.get_events(dev text)
returns jsonb language sql security definer set search_path = public, private as $$
  select coalesce(jsonb_agg(private.call_view(c.code, private.clean($1, 20)) order by (c.result is not null), c.closes_at), '[]'::jsonb)
  from public.calls c where c.kind = 'event'
$$;

-- The result of an event, entered once from the analytics dashboard (with its key).
create or replace function public.settle_event(secret text, code text, result jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($2, 12); v_res int[] := private.int_array($3); c public.calls;
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then raise exception 'no' using errcode = '28000'; end if;
  select * into c from public.calls x where x.code = v_code and x.kind = 'event';
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if not private.is_order(v_res, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  update public.calls x set result = v_res, settled_at = now() where x.code = v_code;
  return private.call_view(v_code, '');
end $$;

-- Friends' own calls still go after 120 days; events stay until their season is over.
create or replace function public.create_call(q text, items jsonb, dev text, name text, ord jsonb, closes timestamptz default null)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text; v_q text := private.clean(q, 80); v_dev text := private.clean(dev, 20); v_name text := private.clean(name, 20); v_items jsonb; n int; v_ord int[] := private.int_array(ord);
begin
  delete from public.calls where created_at < now() - interval '120 days' and kind = 'own';
  if jsonb_typeof(items) <> 'array' then raise exception 'bad' using errcode = '22023'; end if;
  select jsonb_agg(private.clean(x, 30) order by k) into v_items from jsonb_array_elements_text(items) with ordinality as e(x, k);
  n := coalesce(jsonb_array_length(v_items), 0);
  if v_q = '' or v_dev = '' or v_name = '' or n not between 3 and 6
     or exists (select 1 from jsonb_array_elements_text(v_items) x where x = '')
     or (select count(distinct lower(x)) from jsonb_array_elements_text(v_items) x) <> n
     or not private.is_order(v_ord, n)
     or (closes is not null and (closes < now() - interval '5 minutes' or closes > now() + interval '400 days')) then
    raise exception 'bad' using errcode = '22023';
  end if;
  v_code := private.new_code('calls');
  insert into public.calls (code, q, items, maker, maker_dev, closes_at) values (v_code, v_q, v_items, v_name, v_dev, closes);
  insert into public.call_picks (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord);
  return private.call_view(v_code, v_dev);
end $$;

-- The first events (checked 13 Nov 2026). The question is the English line the game translates; Skala is the maker,
-- whose device is left out of the counts like any test device.
insert into public.calls (code, q, items, maker, maker_dev, kind, topic, closes_at) values
  ('epl2027', 'Premier League 2026–27: who finishes highest?', '["Arsenal", "Manchester City", "Liverpool", "Chelsea", "Brighton"]'::jsonb, 'Skala', 'skala', 'event', 'football', '2027-01-01T00:00:00Z'),
  ('ipl2027', 'IPL 2027: who finishes highest in the league?', '["Chennai Super Kings", "Mumbai Indians", "Royal Challengers Bengaluru", "Kolkata Knight Riders", "Gujarat Titans", "Sunrisers Hyderabad"]'::jsonb, 'Skala', 'skala', 'event', 'cricket', '2027-03-20T00:00:00Z'),
  ('films2026', 'Which makes the most worldwide by 31 January 2027?', '["Avengers: Doomsday", "Dune: Part Three", "The Hunger Games: Sunrise on the Reaping"]'::jsonb, 'Skala', 'skala', 'event', 'films', '2026-12-18T00:00:00Z')
on conflict (code) do nothing;
insert into private.excluded_devices (dev, why) values ('skala', 'Skala''s own ready-made events') on conflict (dev) do nothing;

revoke execute on function private.quiz_points(int[], int[]), private.blind_board(text, text), private.call_view(text, text), private.quiz_view(text, text) from public, anon, authenticated;
grant execute on function public.answer_quiz(text, text, text, jsonb), public.play_blind(text, text, text, int), public.get_blind(text, text),
  public.get_events(text), public.settle_event(text, text, jsonb), public.create_call(text, jsonb, text, text, jsonb, timestamptz) to anon, authenticated;
