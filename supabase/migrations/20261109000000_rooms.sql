-- Playing with friends (9 Nov 2026): a room is one game, the same tiles for everyone (they come from
-- the seed), played at once or later, on one results list. Only first names and scores are kept, and a
-- room goes after 7 days. As with everything here, the tables are closed and only these functions reach
-- them; a phone's own code is never sent to anyone else.

create table if not exists public.rooms (
  code       text primary key check (code ~ '^[a-z0-9]{6}$'),
  mode       text not null check (mode in ('classic', 'rush', 'tot')),
  deck       text not null check (char_length(deck) between 1 and 40),  -- 'all': World Tour or Mix
  level      text not null check (level in ('easy', 'normal', 'hard')),
  seed       bigint not null,
  host_dev   text not null,
  host_name  text not null,
  started    boolean not null default false,
  next_code  text,                                                       -- the rematch, once someone asks for it
  created_at timestamptz not null default now()
);
create index if not exists rooms_created on public.rooms (created_at);
create index if not exists rooms_host on public.rooms (host_dev, created_at);

create table if not exists public.room_players (
  code       text not null references public.rooms (code) on delete cascade,
  dev        text not null,
  name       text not null check (char_length(name) between 1 and 20),
  state      text not null default 'in' check (state in ('in', 'playing', 'done', 'left')),
  score      int not null default 0 check (score between 0 and 100000),
  tiles      int not null default 0 check (tiles between 0 and 100000),
  joined_at  timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (code, dev)
);
create unique index if not exists room_players_name on public.room_players (code, lower(name));

alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

-- The room as one phone sees it: names and scores, never another phone's code.
create or replace function private.room_view(p_code text, p_dev text) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'code', r.code, 'mode', r.mode, 'deck', r.deck, 'level', r.level, 'seed', r.seed,
    'host', r.host_name, 'mine', p_dev <> '' and r.host_dev = p_dev, 'started', r.started, 'next', r.next_code,
    'next_host', (select n.host_name from public.rooms n where n.code = r.next_code),
    'joined', p_dev <> '' and exists (select 1 from public.room_players p where p.code = r.code and p.dev = p_dev),
    'players', coalesce((select jsonb_agg(jsonb_build_object(
        'name', p.name, 'state', p.state, 'score', p.score, 'tiles', p.tiles,
        'me', p_dev <> '' and p.dev = p_dev, 'host', p.dev = r.host_dev,
        'idle', floor(extract(epoch from now() - p.updated_at))::int) order by p.joined_at)
      from public.room_players p where p.code = r.code), '[]'::jsonb))
  from public.rooms r where r.code = p_code and r.created_at >= now() - interval '7 days'
$$;

create or replace function public.create_room(code text, mode text, deck text, level text, seed bigint, dev text, name text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := lower(private.clean(code, 10));
  v_dev text := private.clean(dev, 20);
  v_name text := private.clean(name, 20);
  v_deck text := private.clean(deck, 40);
begin
  -- Rooms go after 7 days: checked here, so no timer is needed.
  delete from public.rooms where created_at < now() - interval '7 days';
  if v_dev = '' or v_name = '' or v_deck = '' or v_code !~ '^[a-z0-9]{6}$' or seed is null
     or create_room.mode not in ('classic', 'rush', 'tot') or create_room.level not in ('easy', 'normal', 'hard') then
    raise exception 'bad' using errcode = '22023';
  end if;
  -- One phone can't fill the database.
  if (select count(*) from public.rooms r where r.host_dev = v_dev and r.created_at > now() - interval '1 hour') >= 40 then
    raise exception 'bad' using errcode = '22023';
  end if;
  if exists (select 1 from public.rooms r where r.code = v_code) then raise exception 'taken' using errcode = '23505'; end if;
  insert into public.rooms (code, mode, deck, level, seed, host_dev, host_name) values (v_code, create_room.mode, v_deck, create_room.level, create_room.seed, v_dev, v_name);
  insert into public.room_players (code, dev, name) values (v_code, v_dev, v_name);
  return private.room_view(v_code, v_dev);
end $$;

create or replace function public.get_room(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v jsonb;
begin
  v := private.room_view(private.clean(code, 10), private.clean(dev, 20));
  if v is null then raise exception 'gone' using errcode = 'P0002'; end if;
  return v;
end $$;

create or replace function public.join_room(code text, dev text, name text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := private.clean(code, 10);
  v_dev text := private.clean(dev, 20);
  v_name text := private.clean(name, 20);
  r public.rooms;
begin
  select * into r from public.rooms x where x.code = v_code and x.created_at >= now() - interval '7 days' for update;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev = '' or v_name = '' then raise exception 'bad' using errcode = '22023'; end if;
  if exists (select 1 from public.room_players p where p.code = v_code and lower(p.name) = lower(v_name) and p.dev <> v_dev) then
    raise exception 'taken' using errcode = '23505';
  end if;
  if not exists (select 1 from public.room_players p where p.code = v_code and p.dev = v_dev)
     and (select count(*) from public.room_players p where p.code = v_code) >= 30 then
    raise exception 'full' using errcode = '22023';
  end if;
  insert into public.room_players (code, dev, name) values (v_code, v_dev, v_name)
    on conflict on constraint room_players_pkey do update set name = excluded.name, updated_at = now();
  if r.host_dev = v_dev then update public.rooms x set host_name = v_name where x.code = v_code; end if;
  return private.room_view(v_code, v_dev);
end $$;

-- A player's own line: how far they've got. A finished game stays finished, and a score only goes up.
create or replace function public.room_update(code text, dev text, state text, score int, tiles int)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := private.clean(code, 10);
  v_dev text := private.clean(dev, 20);
begin
  if room_update.state not in ('playing', 'done', 'left') or coalesce(room_update.score, -1) not between 0 and 100000 or coalesce(room_update.tiles, -1) not between 0 and 100000 then
    raise exception 'bad' using errcode = '22023';
  end if;
  update public.room_players p
     set state = case when p.state = 'done' then 'done' else room_update.state end,
         score = case when p.state = 'done' then p.score else greatest(p.score, room_update.score) end,
         tiles = case when p.state = 'done' then p.tiles else greatest(p.tiles, room_update.tiles) end,
         updated_at = now()
   where p.code = v_code and p.dev = v_dev
     and exists (select 1 from public.rooms r where r.code = v_code and r.created_at >= now() - interval '7 days');
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  return private.room_view(v_code, v_dev);
end $$;

-- "Start": everyone waiting in the room begins together.
create or replace function public.start_room(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text := private.clean(code, 10); v_dev text := private.clean(dev, 20);
begin
  update public.rooms r set started = true where r.code = v_code and r.host_dev = v_dev and r.created_at >= now() - interval '7 days';
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  return private.room_view(v_code, v_dev);
end $$;

-- The same game again with new tiles. The first to ask makes it; everyone else is sent to that one.
create or replace function public.rematch_room(code text, new_code text, seed bigint, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare
  v_code text := private.clean(code, 10);
  v_new text := lower(private.clean(new_code, 10));
  v_dev text := private.clean(dev, 20);
  r public.rooms;
  v_name text;
begin
  select * into r from public.rooms x where x.code = v_code and x.created_at >= now() - interval '7 days' for update;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  select p.name into v_name from public.room_players p where p.code = v_code and p.dev = v_dev;
  if v_name is null or v_new !~ '^[a-z0-9]{6}$' or seed is null then raise exception 'bad' using errcode = '22023'; end if;
  if r.next_code is null then
    if exists (select 1 from public.rooms x where x.code = v_new) then raise exception 'taken' using errcode = '23505'; end if;
    insert into public.rooms (code, mode, deck, level, seed, host_dev, host_name) values (v_new, r.mode, r.deck, r.level, rematch_room.seed, v_dev, v_name);
    update public.rooms x set next_code = v_new where x.code = v_code;
    r.next_code := v_new;
  end if;
  -- In the new room under the same name, unless someone there already goes by it.
  if not exists (select 1 from public.room_players p where p.code = r.next_code and lower(p.name) = lower(v_name) and p.dev <> v_dev) then
    insert into public.room_players (code, dev, name) values (r.next_code, v_dev, v_name)
      on conflict on constraint room_players_pkey do update set updated_at = now();
  end if;
  return private.room_view(r.next_code, v_dev);
end $$;

revoke all on public.rooms, public.room_players from anon, authenticated;
revoke execute on function public.create_room(text, text, text, text, bigint, text, text), public.get_room(text, text), public.join_room(text, text, text),
  public.room_update(text, text, text, int, int), public.start_room(text, text), public.rematch_room(text, text, bigint, text) from public, anon, authenticated;
grant execute on function public.create_room(text, text, text, text, bigint, text, text), public.get_room(text, text), public.join_room(text, text, text),
  public.room_update(text, text, text, int, int), public.start_room(text, text), public.rematch_room(text, text, bigint, text) to anon, authenticated;
