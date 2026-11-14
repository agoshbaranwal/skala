-- 14 Nov 2026 (Round 21): Call it, audited end to end (his words: "the 'Call it' section logic should be sound ... If its
-- current features can be upgraded in any way - do it without asking. It should be highly playable"). ROUND21.md has the
-- list; the server's part:
--  * A friends' call that closes far ahead (up to 400 days is allowed) was deleted 120 days after it was made, before it
--    closed. Now a call goes 120 days after the latest of: made, calls closed, result entered.
--  * The result was final from the first tap. The maker can now fix it for 24 hours after entering it (everyone is scored
--    again, as the view is worked out each time). Events are entered from the dashboard and are not touched.
--  * An event shows the crowd's call to anyone who has made their own call, before calls close too, once at least 10
--    have called it (and to everyone once calls close, as before). A friends' call still shows no one's order until calls
--    close.
--  * my_calls: whether each of a phone's own calls is decided, still open, or closed, in one call, for the Friends page's
--    sticker and Your games ("Results are in").

create or replace function private.call_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', c.code, 'q', c.q, 'items', c.items, 'maker', c.maker, 'kind', c.kind, 'topic', c.topic,
    'mine', c.maker_dev = p_dev,
    'settled', c.result is not null,
    'result', to_jsonb(c.result),
    'count', (select count(*) from public.call_picks p where p.code = c.code),
    'myOrd', (select to_jsonb(p.ord) from public.call_picks p where p.code = c.code and p.dev = p_dev),
    -- Before calls close: who has called it, never how (a friends' call only).
    'names', case when c.kind = 'event' then '[]'::jsonb else
      (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code) end,
    -- Once calls close (and before the result): everyone's call, for the group to argue about (a friends' call only).
    'calls', case when c.kind <> 'event' and c.result is null and c.closes_at is not null and now() >= c.closes_at then
      (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'ord', to_jsonb(p.ord), 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code) end,
    'table', case when c.result is null then null else
      (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'points', t.pts, 'ord', to_jsonb(t.ord), 'me', t.me) order by t.pts desc, t.at), '[]'::jsonb)
       from (select p.name, p.ord, p.at, p.dev = p_dev as me, private.call_points(p.ord, c.result) as pts from public.call_picks p
             where p.code = c.code and (c.kind <> 'event' or p.dev = p_dev)) t) end,
    -- An event: the crowd's order to everyone once calls close; before that, to anyone who has made their own call, once at
    -- least 10 have called it (with fewer, an average could give away one stranger's call).
    'crowd', case when c.kind = 'event' and (c.result is not null or (c.closes_at is not null and now() >= c.closes_at)
                                            or (exists (select 1 from public.call_picks m where m.code = c.code and m.dev = p_dev)
                                                and (select count(*) from public.call_picks n where n.code = c.code) >= 10)) then
      (select jsonb_agg(a.item order by a.k, a.item) from (select u.item, avg(u.k) as k
         from public.call_picks p, unnest(p.ord) with ordinality as u(item, k) where p.code = c.code group by u.item) a) end,
    'rank', case when c.kind = 'event' and c.result is not null and exists (select 1 from public.call_picks m where m.code = c.code and m.dev = p_dev) then
      1 + (select count(*) from public.call_picks p where p.code = c.code
             and private.call_points(p.ord, c.result) > (select private.call_points(m.ord, c.result) from public.call_picks m where m.code = c.code and m.dev = p_dev)) end,
    'most', jsonb_array_length(c.items) * 3,
    'closes', c.closes_at,
    'open', c.result is null and (c.closes_at is null or now() < c.closes_at),
    -- The maker of a friends' call can fix the result for 24 hours after entering it.
    'fixable', c.kind <> 'event' and c.maker_dev = p_dev and c.result is not null and c.settled_at is not null and c.settled_at > now() - interval '24 hours')
  from public.calls c where c.code = p_code
$$;

create or replace function public.settle_call(code text, dev text, result jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_res int[] := private.int_array($3); c public.calls;
begin
  select * into c from public.calls x where x.code = v_code;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if c.maker_dev <> v_dev or c.kind = 'event' then raise exception 'not yours' using errcode = '42501'; end if;
  -- Once entered, the result can be fixed for 24 hours; after that it stands.
  if c.result is not null and (c.settled_at is null or c.settled_at <= now() - interval '24 hours') then raise exception 'closed' using errcode = '22023'; end if;
  if not private.is_order(v_res, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  -- A fix keeps the first time it was entered, so the 24 hours never start again.
  update public.calls x set result = v_res, settled_at = coalesce(x.settled_at, now()) where x.code = v_code;
  return private.call_view(v_code, v_dev);
end $$;

create or replace function public.create_call(q text, items jsonb, dev text, name text, ord jsonb, closes timestamptz default null)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text; v_q text := private.clean(q, 80); v_dev text := private.clean(dev, 20); v_name text := private.clean(name, 20); v_items jsonb; n int; v_ord int[] := private.int_array(ord);
begin
  -- A friends' call goes 120 days after the latest of: made, calls closed, result entered (events stay).
  delete from public.calls x where x.kind = 'own'
    and greatest(x.created_at, coalesce(x.closes_at, x.created_at), coalesce(x.settled_at, x.created_at)) < now() - interval '120 days';
  if jsonb_typeof(items) <> 'array' then raise exception 'bad' using errcode = '22023'; end if;
  select jsonb_agg(private.clean(x, 30) order by k) into v_items from jsonb_array_elements_text(items) with ordinality as e(x, k);
  n := coalesce(jsonb_array_length(v_items), 0);
  if v_q = '' or v_dev = '' or v_name = '' or n not between 3 and 6
     or exists (select 1 from jsonb_array_elements_text(v_items) x where x = '')
     or (select count(distinct lower(x)) from jsonb_array_elements_text(v_items) x) <> n
     or not private.is_order(v_ord, n)
     or (closes is not null and (closes < now() - interval '5 minutes' or closes > now() + interval '400 days')) then
    raise exception 'bad' using errcode = '22023';
  end if;
  v_code := private.new_code('calls');
  insert into public.calls (code, q, items, maker, maker_dev, closes_at) values (v_code, v_q, v_items, v_name, v_dev, closes);
  insert into public.call_picks (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord);
  return private.call_view(v_code, v_dev);
end $$;

-- A phone's own calls (the codes it kept), at most 30: decided or not, open or closed, and when they close. Nothing about
-- anyone's order: the same as get_call says about any code.
create or replace function public.my_calls(codes jsonb, dev text)
returns jsonb language sql security definer set search_path = public, private as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', c.code, 'kind', c.kind, 'settled', c.result is not null,
           'open', c.result is null and (c.closes_at is null or now() < c.closes_at), 'closes', c.closes_at,
           'mine', c.maker_dev = private.clean($2, 20)) order by c.code), '[]'::jsonb)
  from public.calls c
  where jsonb_typeof($1) = 'array'
    and c.code in (select private.clean(x, 12) from jsonb_array_elements_text($1) with ordinality as e(x, k) where k <= 30)
$$;

revoke execute on function private.call_view(text, text) from public, anon, authenticated;
grant execute on function public.settle_call(text, text, jsonb), public.create_call(text, jsonb, text, text, jsonb, timestamptz), public.my_calls(jsonb, text) to anon, authenticated;
