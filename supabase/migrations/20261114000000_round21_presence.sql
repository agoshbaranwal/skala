-- Round 21 (14 Nov 2026): friends you can see in a room right now (his pick: "Show it, with Join").
-- A friend is someone you've been in a room with in the last 60 days (as friends_today). One of them is "in a room now"
-- while their phone is in that room: waiting in it (Join is offered, the room not started yet) or playing in it.
-- Only friends see it; the room's code goes only to them, and only while the room still waits for its players.

-- A phone waiting in a room asks for it every 1.3 s; that now also says it's still there (at most every 15 s, so the
-- table isn't written on every ask). Playing phones already say so every 2.5 s (room_update).
create or replace function public.get_room(code text, dev text)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v jsonb; v_code text := private.clean(code, 10); v_dev text := private.clean(dev, 20);
begin
  v := private.room_view(v_code, v_dev);
  if v is null then raise exception 'gone' using errcode = 'P0002'; end if;
  if v_dev <> '' then
    update public.room_players p set updated_at = now()
     where p.code = v_code and p.dev = v_dev and p.state = 'in' and p.updated_at < now() - interval '15 seconds';
  end if;
  return v;
end $$;

create or replace function public.friends_now(dev text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare v_dev text := private.clean(dev, 20); r jsonb;
begin
  if v_dev = '' then raise exception 'bad' using errcode = '22023'; end if;
  with mine as (
    select p.code from public.room_players p where p.dev = v_dev and p.joined_at > now() - interval '60 days'),
  friends as (
    select distinct p.dev from public.room_players p join mine using (code) where p.dev <> v_dev),
  here as (
    select distinct on (p.dev) p.dev, p.name, p.code, p.state, r.started, p.updated_at
      from public.room_players p join friends f using (dev) join public.rooms r on r.code = p.code
     where r.created_at > now() - interval '1 day'
       and ((p.state = 'in' and not r.started and p.updated_at > now() - interval '40 seconds')
         or (p.state = 'playing' and p.updated_at > now() - interval '20 seconds'))
       and not exists (select 1 from public.room_players me where me.code = p.code and me.dev = v_dev)
     order by p.dev, p.updated_at desc)
  select coalesce(jsonb_agg(jsonb_build_object(
      'key', left(md5('friend:' || h.dev), 10), 'name', h.name,
      'state', case when h.state = 'in' and not h.started then 'waiting' else 'playing' end,
      'code', case when h.state = 'in' and not h.started then h.code else null end) order by h.updated_at desc), '[]'::jsonb)
    into r from (select * from here limit 12) h;
  return r;
end $$;

revoke execute on function public.friends_now(text) from public, anon, authenticated;
grant execute on function public.friends_now(text), public.get_room(text, text) to anon, authenticated;
