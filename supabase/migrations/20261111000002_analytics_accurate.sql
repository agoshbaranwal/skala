-- Round 16 (11 Nov 2026, night). His words: "make sure that I have the number of unique devices that played the game
-- accurate. Right now I don't think it is. Then check for all the numbers and data if they are accurate or not."
--
-- What was wrong, found reading the live rows that night:
--  1. "Players" counted every device that opened the page (97), not the devices that started a game (18).
--  2. Automated browsers were counted as people: my own checks after each deploy (devices zzlive13-15 and four more with
--     the same signature) and bursts of two and four first visits in the very minute of each deploy.
--  3. Days were cut at midnight UTC, which is 5:30 in the morning in India: "today" ran across two of his days.
--  (4. A share was counted when the button was tapped, even if the share sheet was closed: fixed in the game.)
-- So: a player is a device that started a game; automated browsers are kept out, the past ones by name in
-- private.excluded_devices and the new ones by their user agent; days are India time; and the dashboard can stop
-- counting the owner's own devices.

create table if not exists private.excluded_devices (dev text primary key, why text not null, at timestamptz not null default now());
revoke all on private.excluded_devices from public, anon, authenticated;

insert into private.excluded_devices (dev, why) values
  ('zzlive13', 'my live check of the move, 11 Nov'), ('zzlive14', 'my live check after the Round 14 deploy'),
  ('zzlive15', 'my live check after the Round 15 deploy'),
  ('yguw5fw7', 'my live check after the Round 11 deploy (three devices in one minute, 11 Nov 14:12 IST)'),
  ('l2drcok8', 'my live check after the Round 11 deploy (three devices in one minute, 11 Nov 14:12 IST)'),
  ('qapa5gn8', 'my live check after the Round 11 deploy (three devices in one minute, 11 Nov 14:12 IST)'),
  ('5nf2ia9u', 'my live check after the Round 12 deploy (11 Nov 16:51 IST)')
on conflict (dev) do nothing;

-- Automated first visits before today's guard: a device whose only event ever is one first visit with no link, in a
-- minute when at least one other such device appeared too. They come in twos and fours at each deploy; a person who
-- opens the game once, from no link, in the same minute as another such person is not something this game has seen.
with lone as (select dev, min(at) as at from public.events group by dev
              having count(*) = 1 and bool_and(kind = 'open') and bool_and(ref is null and what is null)),
     busy as (select date_trunc('minute', at) as m from lone group by 1 having count(*) >= 2)
insert into private.excluded_devices (dev, why)
select l.dev, 'automated first visit at a deploy (' || to_char(l.at at time zone 'Asia/Kolkata', 'DD Mon HH24:MI') || ' IST)'
from lone l join busy b on b.m = date_trunc('minute', l.at)
on conflict (dev) do nothing;

-- A browser driven by a program says so in its user agent (HeadlessChrome, Lighthouse, search engines' crawlers).
create or replace function private.automated() returns boolean language sql stable as $$
  select coalesce((nullif(current_setting('request.headers', true), '')::json ->> 'user-agent'), '')
         ~* '(headlesschrome|lighthouse|googlebot|bingbot|adsbot|crawler|spider|phantomjs|puppeteer|playwright)'
$$;

create or replace function public.count_event(kind text, dev text, mode text default null, what text default null, n int default null)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if kind not in ('open', 'play', 'end', 'share', 'signin', 'streak', 'move') or private.clean(dev, 12) = '' or private.automated() then return false; end if;
  insert into public.events (kind, dev, mode, what, n)
  values (kind, private.clean(dev, 12), nullif(private.clean(mode, 20), ''), nullif(private.clean(what, 30), ''), case when n is null then null else greatest(-1, least(n, 100000)) end);
  return true;
end $$;

create or replace function public.count_event(kind text, dev text, mode text, what text, n int, ref text, deck text, tiles int)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if kind not in ('open', 'play', 'end', 'share', 'signin', 'streak', 'move') or private.clean(dev, 12) = '' or private.automated() then return false; end if;
  insert into public.events (kind, dev, mode, what, n, ref, deck, tiles)
  values (kind, private.clean(dev, 12), nullif(private.clean(mode, 20), ''), nullif(private.clean(what, 30), ''),
          case when n is null then null else greatest(-1, least(n, 100000)) end,
          nullif(private.clean(ref, 12), ''), nullif(private.clean(deck, 40), ''),
          case when tiles is null then null else greatest(0, least(tiles, 100000)) end);
  return true;
end $$;

-- The owner's own phone or computer: counted or not, from the dashboard (with the key). exclude null only asks.
create or replace function public.exclude_device(secret text, dev text, exclude boolean default null)
returns boolean language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare d text := private.clean($2, 12);
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then
    raise exception 'no' using errcode = '28000';
  end if;
  if d = '' then return false; end if;
  if exclude is true then
    insert into private.excluded_devices as x (dev, why) values (d, 'the owner''s own device') on conflict (dev) do update set why = 'the owner''s own device', at = now();
  elsif exclude is false then
    delete from private.excluded_devices x where x.dev = d;
  end if;
  return exists (select 1 from private.excluded_devices x where x.dev = d);
end $$;
grant execute on function public.exclude_device(text, text, boolean) to anon, authenticated;

create or replace function public.counts(secret text, days int default 30)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 3650)));
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then
    raise exception 'no' using errcode = '28000';
  end if;
  return (with recursive
    -- Every count below reads only real devices: never an automated browser, never a device the owner left out.
    allev as (select e.* from public.events e where not exists (select 1 from private.excluded_devices x where x.dev = e.dev)),
    ev as (select * from allev where at >= since),
    firsts as (select dev, min(at) as first from allev group by dev),
    firstplay as (select dev, min(at) as first from allev where kind = 'play' group by dev),
    fresh as (select dev, first from firsts where first >= since),          -- new visitors
    freshp as (select dev, first from firstplay where first >= since),      -- new players: their first game was in the period
    everplayed as (select dev from firstplay),
    ends as (select * from ev where kind = 'end' and deck is not null),
    firstend as (select distinct on (e.dev) e.dev, e.deck, e.n, e.tiles from allev e join freshp f using (dev) where e.kind = 'end' order by e.dev, e.at),
    -- One row per share code: who made it, when, and what was shared.
    sc as (select distinct on (ref) ref, dev as sharer, at, coalesce(what, mode) as kind from allev where kind = 'share' and ref is not null order by ref, at),
    firstopen as (select distinct on (dev) dev, at, ref, what from allev where kind = 'open' order by dev, at),
    brought as (select f.dev, s.sharer, f.at, s.at as shared_at, s.kind, s.ref from firstopen f join sc s on s.ref = f.ref where s.sharer <> f.dev),
    -- How every device first arrived: a friend's share (a code another device made, or before codes a link kind),
    -- one of his own links (?r=...), or straight to the site.
    srcall as (select d.dev, case
               when exists (select 1 from brought b where b.dev = d.dev) then 'friend'
               when fo.ref is null and fo.what is not null then 'friend'
               when fo.ref is not null and not exists (select 1 from sc where sc.ref = fo.ref) then 'link'
               else 'direct' end as source
             from firsts d left join firstopen fo using (dev)),
    src as (select n.dev, n.first, s.source from fresh n join srcall s using (dev)),
    srcp as (select n.dev, n.first, s.source from freshp n join srcall s using (dev)),
    gen(dev, depth) as (
      select d.dev, 0 from everplayed d where not exists (select 1 from brought b where b.dev = d.dev)
      union all
      select b.dev, g.depth + 1 from brought b join gen g on g.dev = b.sharer where g.depth < 50 and exists (select 1 from everplayed p where p.dev = b.dev)),
    visitors as (select count(distinct dev) n from ev),
    players as (select count(distinct dev) n from ev where kind = 'play'),
    friendnew as (select s.dev from src s where s.source = 'friend'),
    psc as (select * from sc where at >= since),
    hits as (select p.ref, min(b.at) as first_new from psc p join brought b using (ref) group by p.ref),
    dayof as (select to_char(at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as d, e.* from ev e)
  select jsonb_build_object(
    'days', days,
    'tz', 'Asia/Kolkata',
    'excluded', (select count(*) from private.excluded_devices),
    'visitors', (select n from visitors),
    'players', (select n from players),
    'devices', (select n from visitors),
    'opens', (select count(*) from ev where kind = 'open'),
    'gamesStarted', (select count(*) from ev where kind = 'play'),
    'gamesFinished', (select count(*) from ev where kind = 'end'),
    'fromLinks', coalesce((select jsonb_object_agg(what, c) from (select what, count(*) c from ev where kind = 'open' and what is not null group by what) x), '{}'::jsonb),
    'plays', coalesce((select jsonb_object_agg(mode, c) from (select mode, count(*) c from ev where kind = 'play' group by mode) x), '{}'::jsonb),
    'shares', coalesce((select jsonb_object_agg(what, c) from (select what, count(*) c from ev where kind = 'share' group by what) x), '{}'::jsonb),
    'signins', (select count(*) from ev where kind = 'signin'),
    'byDay', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'visitors', vis, 'players', pl, 'plays', plays, 'shares', shares, 'linkOpens', links) order by d desc)
       from (select d, count(distinct dev) vis, count(distinct dev) filter (where kind = 'play') pl,
                    count(*) filter (where kind = 'play') plays, count(*) filter (where kind = 'share') shares,
                    count(*) filter (where kind = 'open' and what is not null) links
             from dayof group by 1) x), '[]'::jsonb),
    'byDeck', coalesce((select jsonb_agg(jsonb_build_object('deck', deck, 'games', c, 'avgScore', s, 'avgTiles', t) order by c desc)
       from (select deck, count(*) c, round(avg(n), 1) s, round(avg(tiles), 1) t from ends group by deck) x), '[]'::jsonb),
    'newPlayers', jsonb_build_object(
       'count', (select count(*) from freshp),
       'visitors', (select count(*) from fresh),
       'secondGame', (select count(*) from freshp f where (select count(*) from allev e where e.dev = f.dev and e.kind = 'play') >= 2),
       'nextDay', (select count(*) from freshp f where f.first < now() - interval '1 day' and exists (select 1 from allev e where e.dev = f.dev and e.at >= f.first + interval '20 hours' and e.at < f.first + interval '2 days')),
       'eligibleNextDay', (select count(*) from freshp f where f.first < now() - interval '1 day'),
       'week', (select count(*) from freshp f where f.first < now() - interval '7 days' and exists (select 1 from allev e where e.dev = f.dev and e.at >= f.first + interval '6 days' and e.at < f.first + interval '9 days')),
       'eligibleWeek', (select count(*) from freshp f where f.first < now() - interval '7 days')),
    'firstGames', coalesce((select jsonb_agg(jsonb_build_object('deck', deck, 'players', c, 'avgScore', s) order by c desc)
       from (select deck, count(*) c, round(avg(n), 1) s from firstend where deck is not null group by deck) x), '[]'::jsonb),
    'bySource', coalesce((select jsonb_agg(jsonb_build_object('code', ref, 'visits', v, 'newVisitors', nv, 'played', pl) order by v desc)
       from (select o.ref, count(*) v,
                    count(distinct o.dev) filter (where exists (select 1 from fresh f where f.dev = o.dev and f.first = o.at)) nv,
                    count(distinct o.dev) filter (where exists (select 1 from fresh f where f.dev = o.dev and f.first = o.at)
                                                   and exists (select 1 from everplayed p where p.dev = o.dev)) pl
               from ev o where o.kind = 'open' and o.ref is not null and not exists (select 1 from sc where sc.ref = o.ref)
               group by o.ref order by count(*) desc limit 20) x), '[]'::jsonb),
    'debates', (select count(*) from public.debates),
    'debatePeople', (select coalesce(round(avg(c), 1), 0) from (select count(*) c from public.debate_ranks group by code) x),
    'accounts', (select count(*) from public.progress),
    'spread', jsonb_build_object(
       'players', (select n from players),
       'visitors', (select n from visitors),
       'returning', (select count(distinct e.dev) from ev e join firstplay f using (dev) where e.kind = 'play' and f.first < since),
       'sharers', (select count(distinct dev) from ev where kind = 'share'),
       'shareCount', (select count(*) from ev where kind = 'share'),
       -- Every visit through a friend's link: a share code another device made, or (before codes, and room links) a link
       -- kind with no code. The same rule as a newcomer's 'friend', so the loop's steps can't contradict each other.
       'shareVisits', (select count(*) from ev o where o.kind = 'open' and (
                         (o.ref is not null and exists (select 1 from sc where sc.ref = o.ref and sc.sharer <> o.dev))
                         or (o.ref is null and o.what is not null))),
       'newFriend', (select count(*) from src where source = 'friend'),
       'newLink', (select count(*) from src where source = 'link'),
       'newDirect', (select count(*) from src where source = 'direct'),
       'friendPlayed', (select count(*) from friendnew f where exists (select 1 from everplayed p where p.dev = f.dev)),
       'friendShared', (select count(*) from friendnew f where exists (select 1 from allev e where e.dev = f.dev and e.kind = 'share')),
       'newPlayersFriend', (select count(*) from srcp where source = 'friend'),
       'newPlayersLink', (select count(*) from srcp where source = 'link'),
       'newPlayersDirect', (select count(*) from srcp where source = 'direct'),
       'sharesThatBrought', (select count(*) from hits),
       'hoursToFirst', (select round((percentile_cont(0.5) within group (order by extract(epoch from (h.first_new - p.at)) / 3600.0))::numeric, 1)
                          from hits h join psc p using (ref)),
       'longestChain', coalesce((select max(depth) from gen), 0),
       'secondHand', (select count(distinct dev) from gen where depth >= 2),
       'moved', coalesce((select jsonb_object_agg(coalesce(what, '?'), c) from (select what, count(*) c from ev where kind = 'move' group by what) x), '{}'::jsonb)),
    'shareKinds', coalesce((select jsonb_agg(jsonb_build_object('kind', k, 'shares', s, 'visits', v, 'newPlayers', np) order by s desc)
       from (select k.kind as k,
                    (select count(*) from ev e where e.kind = 'share' and coalesce(e.what, e.mode) = k.kind) s,
                    (select count(*) from ev o join sc on sc.ref = o.ref where o.kind = 'open' and sc.kind = k.kind and sc.sharer <> o.dev) v,
                    (select count(*) from brought b join fresh f using (dev) where b.kind = k.kind and exists (select 1 from everplayed p where p.dev = b.dev)) np
             from (select distinct coalesce(what, mode) as kind from ev where kind = 'share') k) x), '[]'::jsonb),
    -- New players a day (India time), by how they first arrived, beside the day's players.
    'newByDay', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'friend', fr, 'link', li, 'direct', di, 'players', pl) order by d)
       from (select dd.d, coalesce(n.fr, 0) fr, coalesce(n.li, 0) li, coalesce(n.di, 0) di, dd.pl
               from (select d, count(distinct dev) filter (where kind = 'play') pl from dayof group by 1) dd
               left join (select to_char(first at time zone 'Asia/Kolkata', 'YYYY-MM-DD') d,
                                 count(*) filter (where source = 'friend') fr, count(*) filter (where source = 'link') li,
                                 count(*) filter (where source = 'direct') di
                            from srcp group by 1) n using (d)) x), '[]'::jsonb)
  ));
end $$;
