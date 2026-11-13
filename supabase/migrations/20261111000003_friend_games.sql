-- Round 17 (11 Nov 2026, night): two of the three friend games he picked to replace Settle it and Know me need the
-- server (Blind rank travels in its link). Mockups: https://claude.ai/artifact/SvfdSY8HA5NWvMyu8HNQGU
--  * How well do you know me: you rank a list your way; friends rank it from your link; under the link stays a
--    leaderboard of who knows you best. Nobody sees your order, or anyone's score, before ranking it themselves.
--  * Call it: someone asks a question about something still to happen and lists the options; friends lock their
--    predicted order from the link; when it's decided, the maker enters the real order and everyone is scored
--    (3 points for the exact place, 1 for one place off). Nobody sees another's order before the result.
-- Anonymous like the rest: a device's random code, and only the first name each person chose to show.

create table if not exists public.quizzes (
  code       text primary key,
  list       text not null check (char_length(list) between 1 and 20),
  ord        int[] not null,
  maker      text not null,
  maker_dev  text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.quiz_answers (
  code  text not null references public.quizzes (code) on delete cascade,
  dev   text not null,
  name  text not null,
  ord   int[] not null,
  score int not null,
  at    timestamptz not null default now(),
  primary key (code, dev)
);
create table if not exists public.calls (
  code       text primary key,
  q          text not null check (char_length(q) between 1 and 80),
  items      jsonb not null,
  maker      text not null,
  maker_dev  text not null,
  result     int[],
  settled_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.call_picks (
  code  text not null references public.calls (code) on delete cascade,
  dev   text not null,
  name  text not null,
  ord   int[] not null,
  at    timestamptz not null default now(),
  primary key (code, dev)
);
alter table public.quizzes enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.calls enable row level security;
alter table public.call_picks enable row level security;
revoke all on public.quizzes, public.quiz_answers, public.calls, public.call_picks from anon, authenticated;

-- A short code that reads out easily (no 0/o, 1/l/i), unused in the given table.
create or replace function private.new_code(tbl text) returns text language plpgsql as $$
declare letters text := 'abcdefghjkmnpqrstuvwxyz23456789'; c text; taken boolean;
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(letters, 1 + floor(random() * length(letters))::int, 1); end loop;
    execute format('select exists (select 1 from public.%I where code = $1)', tbl) into taken using c;
    exit when not taken;
  end loop;
  return c;
end $$;

-- A list of whole numbers from JSON ([2, 0, 1]); null when it isn't an array.
create or replace function private.int_array(j jsonb) returns int[] language sql immutable as $$
  select case when jsonb_typeof(j) = 'array' then array(select (x #>> '{}')::int from jsonb_array_elements(j) with ordinality as e(x, k) order by k) else null end
$$;

-- An order of n items: each of 0..n-1 exactly once.
create or replace function private.is_order(o int[], n int) returns boolean language sql immutable as $$
  select o is not null and cardinality(o) = n and (select count(distinct x) from unnest(o) x where x between 0 and n - 1) = n
$$;

-- ---- How well do you know me ----------------------------------------------------------------------------------------

create or replace function private.quiz_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', q.code, 'list', q.list, 'maker', q.maker,
    'mine', q.maker_dev = p_dev,
    'count', (select count(*) from public.quiz_answers a where a.code = q.code),
    'answered', exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev),
    -- The maker's order and the board: only to the maker, and to someone who has ranked it.
    'ord', case when q.maker_dev = p_dev or exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev) then to_jsonb(q.ord) else null end,
    'mineOrd', (select to_jsonb(a.ord) from public.quiz_answers a where a.code = q.code and a.dev = p_dev),
    'board', case when q.maker_dev = p_dev or exists (select 1 from public.quiz_answers a where a.code = q.code and a.dev = p_dev) then
      coalesce((select jsonb_agg(jsonb_build_object('name', a.name, 'score', a.score, 'me', a.dev = p_dev) order by a.score desc, a.at)
                from public.quiz_answers a where a.code = q.code), '[]'::jsonb) else null end)
  from public.quizzes q where q.code = p_code
$$;

create or replace function public.create_quiz(list text, ord jsonb, dev text, name text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text; v_list text := private.clean(list, 20); v_dev text := private.clean(dev, 20); v_name text := private.clean(name, 20); v_ord int[] := private.int_array(ord);
begin
  -- Quizzes go after 60 days, checked here so no timer is needed.
  delete from public.quizzes where created_at < now() - interval '60 days';
  if v_list = '' or v_dev = '' or v_name = '' or v_ord is null or not private.is_order(v_ord, cardinality(v_ord)) or cardinality(v_ord) not between 3 and 8 then
    raise exception 'bad' using errcode = '22023';
  end if;
  v_code := private.new_code('quizzes');
  insert into public.quizzes (code, list, ord, maker, maker_dev) values (v_code, v_list, v_ord, v_name, v_dev);
  return private.quiz_view(v_code, v_dev);
end $$;

create or replace function public.answer_quiz(code text, dev text, name text, ord jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20); v_ord int[] := private.int_array($4); q public.quizzes; s int;
begin
  select * into q from public.quizzes x where x.code = v_code;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev = '' or v_name = '' or not private.is_order(v_ord, cardinality(q.ord)) then raise exception 'bad' using errcode = '22023'; end if;
  if q.maker_dev = v_dev then raise exception 'own' using errcode = '22023'; end if;
  select count(*) into s from generate_subscripts(q.ord, 1) i where q.ord[i] = v_ord[i];
  insert into public.quiz_answers as a (code, dev, name, ord, score) values (v_code, v_dev, v_name, v_ord, s)
    on conflict on constraint quiz_answers_pkey do update set name = excluded.name, ord = excluded.ord, score = excluded.score, at = now();
  return private.quiz_view(v_code, v_dev);
end $$;

create or replace function public.get_quiz(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare r jsonb;
begin
  r := private.quiz_view(private.clean($1, 12), private.clean($2, 20));
  if r is null then raise exception 'gone' using errcode = 'P0002'; end if;
  return r;
end $$;

-- ---- Call it --------------------------------------------------------------------------------------------------------

-- Points for one pick against the result: 3 for each item in its exact place, 1 for one place off.
create or replace function private.call_points(p int[], r int[]) returns int language sql immutable as $$
  select coalesce(sum(case when pp.k = rr.k then 3 when abs(pp.k - rr.k) = 1 then 1 else 0 end), 0)::int
  from unnest(p) with ordinality as pp(item, k) join unnest(r) with ordinality as rr(item, k) using (item)
$$;

create or replace function private.call_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', c.code, 'q', c.q, 'items', c.items, 'maker', c.maker,
    'mine', c.maker_dev = p_dev,
    'settled', c.result is not null,
    'result', to_jsonb(c.result),
    'count', (select count(*) from public.call_picks p where p.code = c.code),
    'myOrd', (select to_jsonb(p.ord) from public.call_picks p where p.code = c.code and p.dev = p_dev),
    -- Before the result: who has called it, never their order. After: everyone's points, best first.
    'names', (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code),
    'table', case when c.result is null then null else
      (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'points', t.pts, 'ord', to_jsonb(t.ord), 'me', t.me) order by t.pts desc, t.at), '[]'::jsonb)
       from (select p.name, p.ord, p.at, p.dev = p_dev as me, private.call_points(p.ord, c.result) as pts from public.call_picks p where p.code = c.code) t) end,
    'most', jsonb_array_length(c.items) * 3)
  from public.calls c where c.code = p_code
$$;

create or replace function public.create_call(q text, items jsonb, dev text, name text, ord jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text; v_q text := private.clean(q, 80); v_dev text := private.clean(dev, 20); v_name text := private.clean(name, 20); v_items jsonb; n int; v_ord int[] := private.int_array(ord);
begin
  delete from public.calls where created_at < now() - interval '120 days';
  if jsonb_typeof(items) <> 'array' then raise exception 'bad' using errcode = '22023'; end if;
  select jsonb_agg(private.clean(x, 30) order by k) into v_items from jsonb_array_elements_text(items) with ordinality as e(x, k);
  n := coalesce(jsonb_array_length(v_items), 0);
  if v_q = '' or v_dev = '' or v_name = '' or n not between 3 and 6
     or exists (select 1 from jsonb_array_elements_text(v_items) x where x = '')
     or (select count(distinct lower(x)) from jsonb_array_elements_text(v_items) x) <> n
     or not private.is_order(v_ord, n) then
    raise exception 'bad' using errcode = '22023';
  end if;
  v_code := private.new_code('calls');
  insert into public.calls (code, q, items, maker, maker_dev) values (v_code, v_q, v_items, v_name, v_dev);
  insert into public.call_picks (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord);
  return private.call_view(v_code, v_dev);
end $$;

create or replace function public.pick_call(code text, dev text, name text, ord jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20); v_ord int[] := private.int_array($4); c public.calls;
begin
  select * into c from public.calls x where x.code = v_code;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if c.result is not null then raise exception 'closed' using errcode = '22023'; end if;
  if v_dev = '' or v_name = '' or not private.is_order(v_ord, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  insert into public.call_picks as p (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord)
    on conflict on constraint call_picks_pkey do update set name = excluded.name, ord = excluded.ord, at = now();
  return private.call_view(v_code, v_dev);
end $$;

-- Only the maker enters the result, once.
create or replace function public.settle_call(code text, dev text, result jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_res int[] := private.int_array($3); c public.calls;
begin
  select * into c from public.calls x where x.code = v_code;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if c.maker_dev <> v_dev then raise exception 'not yours' using errcode = '42501'; end if;
  if c.result is not null then raise exception 'closed' using errcode = '22023'; end if;
  if not private.is_order(v_res, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  update public.calls x set result = v_res, settled_at = now() where x.code = v_code;
  return private.call_view(v_code, v_dev);
end $$;

create or replace function public.get_call(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare r jsonb;
begin
  r := private.call_view(private.clean($1, 12), private.clean($2, 20));
  if r is null then raise exception 'gone' using errcode = 'P0002'; end if;
  return r;
end $$;

revoke execute on function private.quiz_view(text, text), private.call_view(text, text), private.call_points(int[], int[]),
  private.new_code(text), private.is_order(int[], int), private.int_array(jsonb) from public, anon, authenticated;
grant execute on function public.create_quiz(text, jsonb, text, text), public.answer_quiz(text, text, text, jsonb), public.get_quiz(text, text),
  public.create_call(text, jsonb, text, text, jsonb), public.pick_call(text, text, text, jsonb), public.settle_call(text, text, jsonb), public.get_call(text, text)
  to anon, authenticated;

-- The counts know the three new games (each start and share is an event like any other).
