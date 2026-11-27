-- 27 Nov 2026 (Round 29, his pick D5a in ROUND29.md): a challenge's result goes back to whoever sent it.
--  * A challenge link carries the sender's inbox (a random code made on their device, nothing else about them) and the first
--    name they gave. When a friend finishes that game, their score comes here, under the sender's inbox.
--  * The sender's Play (the yellow box) and Friends ("Waiting for you") show "Riya got 16 · Height · Rush" with Beat it,
--    which replays the same game; the friend's own inbox (back) travels with it, so the answer goes back to them.
--  * One-to-one: only the inbox's owner can read it (they hold the code); rows go after 30 days.

create table if not exists public.challenge_results (
  id    bigserial primary key,
  inbox text not null check (char_length(inbox) between 6 and 16),   -- the sender's inbox code (from the link)
  dev   text not null,                                                -- the device that played it
  name  text not null default '',                                     -- the first name that device gave (may be empty)
  back  text not null default '',                                     -- that device's own inbox, for the answer
  way   text not null check (way in ('rush', 'survival', 'real', 'classic')),
  deck  text not null default 'all',
  seed  bigint not null default 0,                                    -- Rush and Quiz: the seed that deals the same game (Rank: 0)
  code  text not null default '',                                     -- Rank: the challenge's own code (its order)
  rg    text not null default 'w',
  score int not null check (score between 0 and 999),
  beat  int check (beat between 0 and 999),                           -- the score they had to beat
  at    timestamptz not null default now(),
  unique (inbox, dev, way, seed, code)
);
alter table public.challenge_results enable row level security;
create index if not exists challenge_results_inbox on public.challenge_results (inbox, at desc);

create or replace function public.post_challenge(inbox text, dev text, name text, back text, way text, deck text, seed bigint, code text, rg text, score int, beat int)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_inbox text := private.clean($1, 16); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20);
  v_back text := private.clean($4, 16); v_way text := private.clean($5, 10); v_deck text := private.clean($6, 30);
  v_code text := private.clean($8, 200); v_rg text := private.clean($9, 4);
begin
  delete from public.challenge_results where at < now() - interval '30 days';
  if char_length(v_inbox) < 6 or v_dev = '' or v_way not in ('rush', 'survival', 'real', 'classic')
     or (coalesce($7, 0) = 0 and v_code = '') or $10 is null or $10 not between 0 and 999 or ($11 is not null and $11 not between 0 and 999) then
    raise exception 'bad' using errcode = '22023';
  end if;
  if v_back = v_inbox then raise exception 'own' using errcode = '22023'; end if; -- your own link
  if (select count(*) from public.challenge_results r where r.dev = v_dev and r.at > now() - interval '1 day') > 200 then
    raise exception 'busy' using errcode = '53400';
  end if;
  insert into public.challenge_results as r (inbox, dev, name, back, way, deck, seed, code, rg, score, beat)
    values (v_inbox, v_dev, v_name, v_back, v_way, coalesce(nullif(v_deck, ''), 'all'), coalesce($7, 0), v_code, coalesce(nullif(v_rg, ''), 'w'), $10, $11)
    on conflict (inbox, dev, way, seed, code) do update set name = excluded.name, back = excluded.back, score = greatest(r.score, excluded.score), beat = excluded.beat, at = now();
  return jsonb_build_object('ok', true);
end $$;

-- The newest results sent to this inbox in the last 14 days, at most 20.
create or replace function public.my_challenges(inbox text)
returns jsonb language sql security definer set search_path = public, private as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'back', r.back, 'way', r.way, 'deck', r.deck, 'seed', r.seed,
           'code', r.code, 'rg', r.rg, 'score', r.score, 'beat', r.beat, 'at', r.at) order by r.at desc), '[]'::jsonb)
  from (select * from public.challenge_results x
        where char_length(private.clean($1, 16)) >= 6 and x.inbox = private.clean($1, 16) and x.at > now() - interval '14 days'
        order by x.at desc limit 20) r
$$;

grant execute on function public.post_challenge(text, text, text, text, text, text, bigint, text, text, int, int), public.my_challenges(text) to anon, authenticated;
