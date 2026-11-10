-- Round 10 (10 Nov 2026), for his LinkedIn launch: the counts page also lists visits by a link's own code, so a post that
-- links to ?r=linkedin shows how many visits and new players it brought (codes made by shares in the game are counted
-- under "Visits a share brought" as before).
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
    -- A link's own code (?r=linkedin on the launch post): visits and new players by the code they came with.
    'bySource', coalesce((select jsonb_agg(jsonb_build_object('code', ref, 'visits', v, 'newPlayers', np) order by v desc)
       from (select o.ref, count(*) v, count(*) filter (where exists (select 1 from fresh f where f.dev = o.dev and f.first = o.at)) np
               from public.events o where o.kind = 'open' and o.ref is not null and o.at >= since
                 and not exists (select 1 from public.events s where s.kind = 'share' and s.ref = o.ref)
               group by o.ref order by count(*) desc limit 20) x), '[]'::jsonb),
    'debates', (select count(*) from public.debates),
    'debatePeople', (select coalesce(round(avg(c), 1), 0) from (select count(*) c from public.debate_ranks group by code) x),
    'accounts', (select count(*) from public.progress)
  ));
end $$;
