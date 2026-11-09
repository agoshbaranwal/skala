-- An event with no number stays an event with no number. least() and greatest() skip nulls, so
-- these were being saved as 100000 (found reading the live rows, 9 Nov 2026; no total used them).
create or replace function public.count_event(kind text, dev text, mode text default null, what text default null, n int default null)
returns boolean language plpgsql security definer set search_path = public, private as $$
begin
  if kind not in ('open', 'play', 'end', 'share', 'signin', 'streak') or private.clean(dev, 12) = '' then return false; end if;
  insert into public.events (kind, dev, mode, what, n)
  values (kind, private.clean(dev, 12), nullif(private.clean(mode, 20), ''), nullif(private.clean(what, 30), ''), case when n is null then null else greatest(-1, least(n, 100000)) end);
  return true;
end $$;

update public.events set n = null where n = 100000;
