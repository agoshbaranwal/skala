-- Round 27 (B0, A6): each answer of a game played alone, and the game's result with its difficulty. Only with the counting
-- consent the game already asks for (UK and Europe ask first); no names, only the device's random code. Kept 90 days.
-- What it is for: how hard each tile really is for players (Review shows "N% of players get this right"; later, dealing
-- by it), and "Equal or better than X% of today's players" at the end of a game.
create table if not exists public.answers (
  id bigserial primary key,
  at timestamptz not null default now(),
  dev text not null,
  mode text not null,
  lvl text,
  region text,
  card text not null,
  other text,
  ok boolean not null
);
create index if not exists answers_card on public.answers (card);
create index if not exists answers_at on public.answers (at);
alter table public.answers enable row level security;

create table if not exists public.results (
  id bigserial primary key,
  at timestamptz not null default now(),
  dev text not null,
  mode text not null,
  what text not null,
  lvl text not null,
  score int not null
);
create index if not exists results_game on public.results (mode, what, lvl, at);
alter table public.results enable row level security;

-- One call when a game ends: its result, and up to 120 answers as [card, other card or "", right]. A device counts at most
-- 60 games an hour. Rows older than 90 days go now and then.
create or replace function public.count_game(dev text, mode text, what text, lvl text, region text, score int, items jsonb)
returns boolean language plpgsql security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 12); v_mode text := private.clean(mode, 12); v_lvl text := private.clean(lvl, 8); recent int;
begin
  if v_dev = '' or private.automated() then return false; end if;
  if v_mode not in ('rush', 'survival', 'classic', 'daily', 'fastest', 'groups', 'real', 'tour') then return false; end if;
  if v_lvl not in ('easy', 'normal', 'hard') then v_lvl := 'normal'; end if;
  if score is null or score not between 0 and 1000 then return false; end if;
  select count(*) into recent from public.results r where r.dev = v_dev and r.at > now() - interval '1 hour';
  if recent >= 60 then return false; end if;
  insert into public.results (dev, mode, what, lvl, score) values (v_dev, v_mode, coalesce(nullif(private.clean(what, 30), ''), 'all'), v_lvl, score);
  if jsonb_typeof(items) = 'array' then
    insert into public.answers (dev, mode, lvl, region, card, other, ok)
    select v_dev, v_mode, v_lvl, nullif(private.clean(region, 6), ''), private.clean(t.x ->> 0, 40), nullif(private.clean(t.x ->> 1, 40), ''),
           coalesce(t.x ->> 2 in ('true', '1'), false)
      from jsonb_array_elements(items) with ordinality as t(x, i)
     where t.i <= 120 and jsonb_typeof(t.x) = 'array' and private.clean(t.x ->> 0, 40) <> '';
  end if;
  if random() < 0.02 then
    delete from public.answers where at < now() - interval '90 days';
    delete from public.results where at < now() - interval '90 days';
  end if;
  return true;
end $$;

-- Everyone else's best in the last day for the same game (way, category, difficulty): how many played, how many scored the
-- same or less. Each device counts once.
create or replace function public.game_standing(mode text, what text, lvl text, score int, dev text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 12); v_mode text := private.clean(mode, 12); v_what text := private.clean(what, 30); v_lvl text := private.clean(lvl, 8); r jsonb;
begin
  if score is null or score not between 0 and 1000 then raise exception 'bad' using errcode = '22023'; end if;
  with best as (
    select x.dev, max(x.score) as score from public.results x
     where x.mode = v_mode and x.what = v_what and x.lvl = v_lvl and x.at > now() - interval '1 day' and x.dev <> v_dev
     group by x.dev)
  select jsonb_build_object('players', (select count(*) from best), 'atOrBelow', (select count(*) from best where best.score <= game_standing.score)) into r;
  return r;
end $$;

-- How often players get each tile right (only tiles with 20 answers or more in 90 days): {card: [answers, right]}.
create or replace function public.card_stats(cards jsonb)
returns jsonb language sql stable security definer set search_path = public, private as $$
  select coalesce(jsonb_object_agg(s.card, jsonb_build_array(s.n, s.ok)), '{}'::jsonb) from (
    select a.card, count(*) as n, count(*) filter (where a.ok) as ok from public.answers a
     where a.card in (select left(v, 40) from jsonb_array_elements_text(case when jsonb_typeof(cards) = 'array' then cards else '[]'::jsonb end) with ordinality as t(v, i) where t.i <= 200)
       and a.at > now() - interval '90 days'
     group by a.card having count(*) >= 20) s;
$$;

revoke execute on function public.count_game(text, text, text, text, text, int, jsonb), public.game_standing(text, text, text, int, text), public.card_stats(jsonb) from public, anon, authenticated;
grant execute on function public.count_game(text, text, text, text, text, int, jsonb), public.game_standing(text, text, text, int, text), public.card_stats(jsonb) to anon, authenticated;
