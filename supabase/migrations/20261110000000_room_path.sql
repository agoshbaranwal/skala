-- Each player's answers in order, 1 right and 0 wrong, so everyone in a room watches the others' tiles climb
-- and the end shows every answer (his pick, 10 Nov 2026: "Tiles climbing. The tiles should correspond to the
-- right or wrong answers given"). Older phones still call the five-argument room_update; it keeps working.
alter table public.room_players add column if not exists path text not null default '' check (path ~ '^[01]*$' and char_length(path) <= 500);

create or replace function private.room_view(p_code text, p_dev text) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'code', r.code, 'mode', r.mode, 'deck', r.deck, 'level', r.level, 'seed', r.seed,
    'host', r.host_name, 'mine', p_dev <> '' and r.host_dev = p_dev, 'started', r.started, 'next', r.next_code,
    'next_host', (select n.host_name from public.rooms n where n.code = r.next_code),
    'joined', p_dev <> '' and exists (select 1 from public.room_players p where p.code = r.code and p.dev = p_dev),
    'players', coalesce((select jsonb_agg(jsonb_build_object(
        'name', p.name, 'state', p.state, 'score', p.score, 'tiles', p.tiles, 'path', p.path,
        'me', p_dev <> '' and p.dev = p_dev, 'host', p.dev = r.host_dev,
        'idle', floor(extract(epoch from now() - p.updated_at))::int) order by p.joined_at)
      from public.room_players p where p.code = r.code), '[]'::jsonb))
  from public.rooms r where r.code = p_code and r.created_at >= now() - interval '7 days'
$$;

-- The same as before, plus the answers so far. A finished game stays finished, and the answers only grow.
create or replace function public.room_update(code text, dev text, state text, score int, tiles int, path text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := private.clean(code, 10);
  v_dev text := private.clean(dev, 20);
begin
  if room_update.state not in ('playing', 'done', 'left') or coalesce(room_update.score, -1) not between 0 and 100000 or coalesce(room_update.tiles, -1) not between 0 and 100000
     or coalesce(room_update.path, 'x') !~ '^[01]*$' or char_length(room_update.path) > 500 then
    raise exception 'bad' using errcode = '22023';
  end if;
  update public.room_players p
     set state = case when p.state = 'done' then 'done' else room_update.state end,
         score = case when p.state = 'done' then p.score else greatest(p.score, room_update.score) end,
         tiles = case when p.state = 'done' then p.tiles else greatest(p.tiles, room_update.tiles) end,
         path = case when p.state = 'done' or char_length(room_update.path) < char_length(p.path) then p.path else room_update.path end,
         updated_at = now()
   where p.code = v_code and p.dev = v_dev
     and exists (select 1 from public.rooms r where r.code = v_code and r.created_at >= now() - interval '7 days');
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  return private.room_view(v_code, v_dev);
end $$;

revoke execute on function public.room_update(text, text, text, int, int, text) from public, anon, authenticated;
grant execute on function public.room_update(text, text, text, int, int, text) to anon, authenticated;
