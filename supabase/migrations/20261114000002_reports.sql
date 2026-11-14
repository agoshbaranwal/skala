-- Round 21 (14 Nov 2026), before going wide and onto Google Play: anything players type that others see (first names in
-- games, Call it questions and options, Know me quizzes) can be reported from the game (Play's user-generated content
-- policy). A report keeps what was reported (the game's kind and code), why, and when; never who sent it beyond the
-- phone's own random code, so the same phone can't flood one game. The dashboard lists them (needs the key).
create table if not exists private.reports (
  id     bigint generated always as identity primary key,
  kind   text not null check (kind in ('room', 'call', 'quiz', 'name')),
  code   text not null check (char_length(code) between 1 and 40),
  reason text not null check (reason in ('offensive', 'spam', 'other')),
  dev    text not null,
  at     timestamptz not null default now(),
  unique (kind, code, dev)
);

create or replace function public.report_content(kind text, code text, reason text, dev text)
returns boolean language plpgsql security definer set search_path = public, private as $$
#variable_conflict use_column
begin
  if report_content.kind not in ('room', 'call', 'quiz', 'name') or report_content.reason not in ('offensive', 'spam', 'other') or private.clean(report_content.dev, 20) = '' then
    raise exception 'bad' using errcode = '22023';
  end if;
  insert into private.reports as x (kind, code, reason, dev)
    values (report_content.kind, private.clean(report_content.code, 40), report_content.reason, private.clean(report_content.dev, 20))
    on conflict (kind, code, dev) do update set reason = excluded.reason, at = now();
  return true;
end $$;

create or replace function public.reports_list(secret text)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
begin
  if secret is null or secret <> (select v from private.settings where k = 'counts') then raise exception 'no' using errcode = '28000'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('kind', r.kind, 'code', r.code, 'reason', r.reason, 'n', r.n, 'last', r.last) order by r.last desc)
    from (select kind, code, max(reason) as reason, count(*) as n, max(at) as last from private.reports group by kind, code order by max(at) desc limit 50) r), '[]'::jsonb);
end $$;

revoke execute on function public.report_content(text, text, text, text), public.reports_list(text) from public;
grant execute on function public.report_content(text, text, text, text), public.reports_list(text) to anon, authenticated;
