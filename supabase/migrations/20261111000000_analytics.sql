-- Round 13 (11 Nov 2026): the analytics dashboard (his words: "call it analytics dashboard. Make it more informative and
-- include things I need to understand its virality etc. Keep it simple in design"). Same key, same anonymity: a device's
-- random code, never who. Everything the old counts page had is still here; what's new is how the game spreads.

-- A device that came over from the old address (triviw.vercel.app) is counted once: 'move', with what = 'played' or
-- 'visited'. Its own random code came with it, so it is never counted as a new player.
create or replace function public.count_event(kind text, dev text, mode text, what text, n int, ref text, deck text, tiles int)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if kind not in ('open', 'play', 'end', 'share', 'signin', 'streak', 'move') or private.clean(dev, 12) = '' then return false; end if;
  insert into public.events (kind, dev, mode, what, n, ref, deck, tiles)
  values (kind, private.clean(dev, 12), nullif(private.clean(mode, 20), ''), nullif(private.clean(what, 30), ''),
          case when n is null then null else greatest(-1, least(n, 100000)) end,
          nullif(private.clean(ref, 12), ''), nullif(private.clean(deck, 40), ''),
          case when tiles is null then null else greatest(0, least(tiles, 100000)) end);
  return true;
end $$;

-- How a new player found the game, from their first visit:
--   friend: the link carried a code made when someone shared from the game (or, before codes, a link kind such as a
--           challenge or a room), and that someone was another device;
--   link:   a code no share made, so one of his own links (?r=linkedin);
--   direct: no code and no link kind (typed, a bookmark, a search).
-- Who brought whom gives the chains: someone brought by a friend who was brought by a friend is two steps from the start.
create or replace function public.counts(secret text, days int default 30)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
begin
  if secret is null or secret <> coalesce((select v from private.settings where k = 'counts'), '') then
    raise exception 'no' using errcode = '28000';
  end if;
  return (with recursive
    ev as (select * from public.events where at >= since),
    firsts as (select dev, min(at) as first from public.events group by dev),
    fresh as (select dev, first from firsts where first >= since),
    ends as (select * from ev where kind = 'end' and deck is not null),
    firstend as (select distinct on (e.dev) e.dev, e.deck, e.n, e.tiles from public.events e join fresh f using (dev) where e.kind = 'end' order by e.dev, e.at),
    newopen as (select o.ref from public.events o join fresh f on f.dev = o.dev and o.at = f.first where o.kind = 'open' and o.ref is not null),
    shared as (select ref, coalesce(what, mode) as kind from public.events where kind = 'share' and ref is not null),
    -- One row per share code: who made it, when, and what was shared.
    sc as (select distinct on (ref) ref, dev as sharer, at, coalesce(what, mode) as kind from public.events where kind = 'share' and ref is not null order by ref, at),
    firstopen as (select distinct on (dev) dev, at, ref, what from public.events where kind = 'open' order by dev, at),
    brought as (select f.dev, s.sharer, f.at, s.at as shared_at, s.kind, s.ref from firstopen f join sc s on s.ref = f.ref where s.sharer <> f.dev),
    src as (select n.dev, n.first, case
               when exists (select 1 from brought b where b.dev = n.dev) then 'friend'
               when fo.ref is null and fo.what is not null then 'friend'
               when fo.ref is not null and not exists (select 1 from sc where sc.ref = fo.ref) then 'link'
               else 'direct' end as source
             from fresh n left join firstopen fo using (dev)),
    gen(dev, depth) as (
      select d.dev, 0 from (select distinct dev from public.events) d where not exists (select 1 from brought b where b.dev = d.dev)
      union all
      select b.dev, g.depth + 1 from brought b join gen g on g.dev = b.sharer where g.depth < 50),
    players as (select count(distinct dev) n from ev),
    friendnew as (select s.dev from src s where s.source = 'friend'),
    -- A share made in the period and the new players its code brought (at any time since).
    psc as (select * from sc where at >= since),
    hits as (select p.ref, min(b.at) as first_new, count(*) as brought from psc p join brought b using (ref) group by p.ref)
  select jsonb_build_object(
    'days', days,
    'devices', (select n from players),
    'opens', (select count(*) from ev where kind = 'open'),
    'fromLinks', coalesce((select jsonb_object_agg(what, c) from (select what, count(*) c from ev where kind = 'open' and what is not null group by what) x), '{}'::jsonb),
    'plays', coalesce((select jsonb_object_agg(mode, c) from (select mode, count(*) c from ev where kind = 'play' group by mode) x), '{}'::jsonb),
    'shares', coalesce((select jsonb_object_agg(what, c) from (select what, count(*) c from ev where kind = 'share' group by what) x), '{}'::jsonb),
    'signins', (select count(*) from ev where kind = 'signin'),
    'byDay', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'devices', devs, 'plays', plays, 'shares', shares, 'linkOpens', links) order by d desc)
       from (select to_char(date_trunc('day', at), 'YYYY-MM-DD') as d, count(distinct dev) devs,
                    count(*) filter (where kind = 'play') plays, count(*) filter (where kind = 'share') shares,
                    count(*) filter (where kind = 'open' and what is not null) links
             from ev group by 1) x), '[]'::jsonb),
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
    'bySource', coalesce((select jsonb_agg(jsonb_build_object('code', ref, 'visits', v, 'newPlayers', np, 'played', pl) order by v desc)
       from (select o.ref, count(*) v,
                    count(*) filter (where exists (select 1 from fresh f where f.dev = o.dev and f.first = o.at)) np,
                    count(distinct o.dev) filter (where exists (select 1 from fresh f where f.dev = o.dev and f.first = o.at)
                                                   and exists (select 1 from public.events p where p.dev = o.dev and p.kind = 'play')) pl
               from ev o where o.kind = 'open' and o.ref is not null and not exists (select 1 from sc where sc.ref = o.ref)
               group by o.ref order by count(*) desc limit 20) x), '[]'::jsonb),
    'debates', (select count(*) from public.debates),
    'debatePeople', (select coalesce(round(avg(c), 1), 0) from (select count(*) c from public.debate_ranks group by code) x),
    'accounts', (select count(*) from public.progress),
    -- New in Round 13: how it spreads.
    'spread', jsonb_build_object(
       'players', (select n from players),
       'returning', (select count(distinct e.dev) from ev e join firsts f using (dev) where f.first < since),
       'sharers', (select count(distinct dev) from ev where kind = 'share'),
       'shareCount', (select count(*) from ev where kind = 'share'),
       'shareVisits', (select count(*) from ev o where o.kind = 'open' and o.ref is not null and exists (select 1 from sc where sc.ref = o.ref and sc.sharer <> o.dev)),
       'newFriend', (select count(*) from src where source = 'friend'),
       'newLink', (select count(*) from src where source = 'link'),
       'newDirect', (select count(*) from src where source = 'direct'),
       'friendPlayed', (select count(*) from friendnew f where exists (select 1 from public.events e where e.dev = f.dev and e.kind = 'play')),
       'friendShared', (select count(*) from friendnew f where exists (select 1 from public.events e where e.dev = f.dev and e.kind = 'share')),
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
                    (select count(*) from brought b join fresh f using (dev) where b.kind = k.kind) np
             from (select distinct coalesce(what, mode) as kind from ev where kind = 'share') k) x), '[]'::jsonb),
    'newByDay', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'friend', fr, 'link', li, 'direct', di, 'players', pl) order by d)
       from (select dd.d, coalesce(n.fr, 0) fr, coalesce(n.li, 0) li, coalesce(n.di, 0) di, dd.pl
               from (select to_char(date_trunc('day', at), 'YYYY-MM-DD') d, count(distinct dev) pl from ev group by 1) dd
               left join (select to_char(date_trunc('day', first), 'YYYY-MM-DD') d,
                                 count(*) filter (where source = 'friend') fr, count(*) filter (where source = 'link') li,
                                 count(*) filter (where source = 'direct') di
                            from src group by 1) n using (d)) x), '[]'::jsonb)
  ));
end $$;
