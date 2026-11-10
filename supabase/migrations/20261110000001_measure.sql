-- Round 9 (10 Nov 2026, his yes to every research recommendation): measure first, then compare today's result with
-- everyone's, and show friends their record and who has played today. Still anonymous: a device's random code, never
-- a name, except the first names people already chose to show in a room.

-- What a count can now carry: the share code a link came with (ref), the category a game ended in (deck), and how many
-- tiles were placed (tiles). Older phones keep calling the five-argument count_event; it keeps working.
alter table public.events add column if not exists ref text, add column if not exists deck text, add column if not exists tiles int;
create index if not exists events_dev_at on public.events (dev, at);
create index if not exists events_daily on public.events (what) where kind = 'end' and mode = 'daily';
create index if not exists events_ref on public.events (ref) where ref is not null;

create or replace function public.count_event(kind text, dev text, mode text, what text, n int, ref text, deck text, tiles int)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if kind not in ('open', 'play', 'end', 'share', 'signin', 'streak') or private.clean(dev, 12) = '' then return false; end if;
  insert into public.events (kind, dev, mode, what, n, ref, deck, tiles)
  values (kind, private.clean(dev, 12), nullif(private.clean(mode, 20), ''), nullif(private.clean(what, 30), ''),
          case when n is null then null else greatest(-1, least(n, 100000)) end,
          nullif(private.clean(ref, 12), ''), nullif(private.clean(deck, 40), ''),
          case when tiles is null then null else greatest(0, least(tiles, 100000)) end);
  return true;
end $$;

-- Today's puzzle, everyone else's results: how many played, how many did worse, how many did no better, the most common
-- score and the spread. Each device counts once (its latest result for that day).
create or replace function public.daily_standing(day text, score int, dev text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 12); r jsonb;
begin
  if day !~ '^\d{4}-\d{2}-\d{2}$' or score is null or score not between 0 and 1000 then raise exception 'bad' using errcode = '22023'; end if;
  with last as (
    select distinct on (e.dev) e.dev, e.n from public.events e
     where e.kind = 'end' and e.mode = 'daily' and e.what = day and e.n is not null and e.at > now() - interval '3 days' and e.dev <> v_dev
     order by e.dev, e.at desc),
  spread as (select n, count(*) c from last group by n)
  select jsonb_build_object(
    'players', (select count(*) from last),
    'below', (select count(*) from last where n < score),
    'atOrBelow', (select count(*) from last where n <= score),
    'most', (select n from spread order by c desc, n desc limit 1),
    'spread', coalesce((select jsonb_object_agg(n::text, c) from spread), '{}'::jsonb)) into r;
  return r;
end $$;

-- The people you've played rooms with (last 60 days): their latest first name, your record against each (rooms you both
-- finished), and whether they've finished today's puzzle. A code per friend that isn't their device's code.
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
      from public.room_players p join mine using (code) where p.dev <> v_dev group by p.dev),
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

-- The private page's numbers, now with what each category does, how new players get on, and which shares bring people.
create or replace function public.counts(secret text, days int default 30)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then
    raise exception 'no' using errcode = '28000';
  end if;
  return (with
    firsts as (select dev, min(at) as first from public.events group by dev),
    fresh as (select dev, first from firsts where first >= since),
    ends as (select * from public.events where kind = 'end' and deck is not null and at >= since),
    firstend as (select distinct on (e.dev) e.dev, e.deck, e.n, e.tiles from public.events e join fresh f using (dev) where e.kind = 'end' order by e.dev, e.at),
    newopen as (select o.ref from public.events o join fresh f on f.dev = o.dev and o.at = f.first where o.kind = 'open' and o.ref is not null),
    shared as (select ref, coalesce(what, mode) as kind from public.events where kind = 'share' and ref is not null)
  select jsonb_build_object(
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
    'byDeck', coalesce((select jsonb_agg(jsonb_build_object('deck', deck, 'games', c, 'avgScore', s, 'avgTiles', t) order by c desc)
       from (select deck, count(*) c, round(avg(n), 1) s, round(avg(tiles), 1) t from ends group by deck) x), '[]'::jsonb),
    'newPlayers', jsonb_build_object(
       'count', (select count(*) from fresh),
       'secondGame', (select count(*) from fresh f where (select count(*) from public.events e where e.dev = f.dev and e.kind = 'play') >= 2),
       'nextDay', (select count(*) from fresh f where f.first < now() - interval '1 day' and exists (select 1 from public.events e where e.dev = f.dev and e.at >= f.first + interval '20 hours' and e.at < f.first + interval '2 days')),
       'eligibleNextDay', (select count(*) from fresh f where f.first < now() - interval '1 day'),
       'week', (select count(*) from fresh f where f.first < now() - interval '7 days' and exists (select 1 from public.events e where e.dev = f.dev and e.at >= f.first + interval '6 days' and e.at < f.first + interval '9 days')),
       'eligibleWeek', (select count(*) from fresh f where f.first < now() - interval '7 days')),
    'firstGames', coalesce((select jsonb_agg(jsonb_build_object('deck', deck, 'players', c, 'avgScore', s) order by c desc)
       from (select deck, count(*) c, round(avg(n), 1) s from firstend where deck is not null group by deck) x), '[]'::jsonb),
    'sharesBrought', coalesce((select jsonb_object_agg(kind, c) from (select s.kind, count(*) c from newopen n join shared s using (ref) group by s.kind) x), '{}'::jsonb),
    'debates', (select count(*) from public.debates),
    'debatePeople', (select coalesce(round(avg(c), 1), 0) from (select count(*) c from public.debate_ranks group by code) x),
    'accounts', (select count(*) from public.progress)
  ));
end $$;

revoke execute on function public.count_event(text, text, text, text, int, text, text, int), public.daily_standing(text, int, text), public.friends_today(text, text) from public, anon, authenticated;
grant execute on function public.count_event(text, text, text, text, int, text, text, int), public.daily_standing(text, int, text), public.friends_today(text, text) to anon, authenticated;
