-- 13 Nov 2026 (Round 18). Call it, as mockup D drew it ("Locks when the season starts"): the maker can set when calls
-- close. After that no one can lock or change a call; the maker still enters the result once, whenever it's decided.
-- Without a time, calls stay open until the result, as before.

alter table public.calls add column if not exists closes_at timestamptz;

create or replace function private.call_view(p_code text, p_dev text) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'code', c.code, 'q', c.q, 'items', c.items, 'maker', c.maker,
    'mine', c.maker_dev = p_dev,
    'settled', c.result is not null,
    'result', to_jsonb(c.result),
    'count', (select count(*) from public.call_picks p where p.code = c.code),
    'myOrd', (select to_jsonb(p.ord) from public.call_picks p where p.code = c.code and p.dev = p_dev),
    -- Before the result: who has called it, never their order. After: everyone's points, best first.
    'names', (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'me', p.dev = p_dev) order by p.at), '[]'::jsonb) from public.call_picks p where p.code = c.code),
    'table', case when c.result is null then null else
      (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'points', t.pts, 'ord', to_jsonb(t.ord), 'me', t.me) order by t.pts desc, t.at), '[]'::jsonb)
       from (select p.name, p.ord, p.at, p.dev = p_dev as me, private.call_points(p.ord, c.result) as pts from public.call_picks p where p.code = c.code) t) end,
    'most', jsonb_array_length(c.items) * 3,
    -- Round 18 (mockup D: "Locks when the season starts"): when calls close, if the maker set a time.
    'closes', c.closes_at,
    'open', c.result is null and (c.closes_at is null or now() < c.closes_at))
  from public.calls c where c.code = p_code
$$;

drop function if exists public.create_call(text, jsonb, text, text, jsonb);
create or replace function public.create_call(q text, items jsonb, dev text, name text, ord jsonb, closes timestamptz default null)
returns jsonb language plpgsql security definer set search_path = public, private as $$
declare v_code text; v_q text := private.clean(q, 80); v_dev text := private.clean(dev, 20); v_name text := private.clean(name, 20); v_items jsonb; n int; v_ord int[] := private.int_array(ord);
begin
  delete from public.calls where created_at < now() - interval '120 days';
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

create or replace function public.pick_call(code text, dev text, name text, ord jsonb)
returns jsonb language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
declare v_code text := private.clean($1, 12); v_dev text := private.clean($2, 20); v_name text := private.clean($3, 20); v_ord int[] := private.int_array($4); c public.calls;
begin
  select * into c from public.calls x where x.code = v_code;
  if not found then raise exception 'gone' using errcode = 'P0002'; end if;
  if c.result is not null then raise exception 'closed' using errcode = '22023'; end if;
  if c.closes_at is not null and now() >= c.closes_at then raise exception 'locked' using errcode = '22023'; end if;
  if v_dev = '' or v_name = '' or not private.is_order(v_ord, jsonb_array_length(c.items)) then raise exception 'bad' using errcode = '22023'; end if;
  insert into public.call_picks as p (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord)
    on conflict on constraint call_picks_pkey do update set name = excluded.name, ord = excluded.ord, at = now();
  return private.call_view(v_code, v_dev);
end $$;

revoke execute on function private.call_view(text, text) from public, anon, authenticated;
grant execute on function public.create_call(text, jsonb, text, text, jsonb, timestamptz), public.pick_call(text, text, text, jsonb) to anon, authenticated;
