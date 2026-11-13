-- 13 Nov 2026 (after Round 19), from a check of every dashboard number against the live rows (they all matched), two
-- things Round 19 left behind:
--  * Calls on the ready-made events were counted as "Friends' calls". Events are counted apart now (eventPicks,
--    eventPlayers), and "Calls made" and "Friends' calls" are the friends' own calls only.
--  * (On the page) How well do you know me scores out of 10 since Round 19; the page said "of 5".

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
       'nextDay', (select count(*) from freshp f where f.first < now() - interval '2 days' and exists (select 1 from allev e where e.dev = f.dev and e.at >= f.first + interval '20 hours' and e.at < f.first + interval '2 days')),
       'eligibleNextDay', (select count(*) from freshp f where f.first < now() - interval '2 days'),
       'week', (select count(*) from freshp f where f.first < now() - interval '9 days' and exists (select 1 from allev e where e.dev = f.dev and e.at >= f.first + interval '6 days' and e.at < f.first + interval '9 days')),
       'eligibleWeek', (select count(*) from freshp f where f.first < now() - interval '9 days')),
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
    -- The friend games (Round 17). Blind rank from the counts; quizzes and calls from their own tables, one row per
    -- person per game (a changed call is still one), leaving out the same devices as everything else.
    'friendGames', jsonb_build_object(
       'blind', jsonb_build_object('games', (select count(*) from ev where kind = 'play' and mode = 'blind'),
                                   'shares', (select count(*) from ev where kind = 'share' and what = 'blind'),
                                   'opened', (select count(*) from ev where kind = 'open' and what = 'blind')),
       'taste', jsonb_build_object('games', (select count(*) from ev where kind = 'play' and mode = 'taste'),
                                   'shares', (select count(*) from ev where kind = 'share' and what = 'taste'),
                                   'opened', (select count(*) from ev where kind = 'open' and what = 'taste')),
       'quiz', (select jsonb_build_object('made', count(*), 'perQuiz', coalesce(round(avg(x.n), 1), 0))
                  from (select q.code, (select count(*) from public.quiz_answers a where a.code = q.code
                                          and not exists (select 1 from private.excluded_devices x where x.dev = a.dev)) n
                          from public.quizzes q where q.created_at >= since
                           and not exists (select 1 from private.excluded_devices x where x.dev = q.maker_dev)) x)
               || (select jsonb_build_object('answers', count(*), 'avgScore', coalesce(round(avg(a.score), 1), 0))
                     from public.quiz_answers a where a.at >= since
                      and not exists (select 1 from private.excluded_devices x where x.dev = a.dev)),
       'call', (select jsonb_build_object('made', count(*), 'settled', count(*) filter (where c.settled_at is not null),
                                          'perCall', coalesce(round(avg(x.n), 1), 0))
                  from public.calls c, lateral (select count(*) n from public.call_picks p where p.code = c.code and p.dev <> c.maker_dev
                                                  and not exists (select 1 from private.excluded_devices x where x.dev = p.dev)) x
                 where c.created_at >= since and c.kind <> 'event' and not exists (select 1 from private.excluded_devices x where x.dev = c.maker_dev))
               || (select jsonb_build_object('picks', count(*)) from public.call_picks p join public.calls c using (code)
                    where p.at >= since and p.dev <> c.maker_dev and c.kind <> 'event'
                      and not exists (select 1 from private.excluded_devices x where x.dev = p.dev))
               -- The ready-made events (Round 19): called by players who don't know each other, so counted apart.
               || (select jsonb_build_object('eventPicks', count(*), 'eventPlayers', count(distinct p.dev)) from public.call_picks p join public.calls c using (code)
                    where p.at >= since and c.kind = 'event'
                      and not exists (select 1 from private.excluded_devices x where x.dev = p.dev))),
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
