-- Review only. Run once by the owner after approval. No changes to existing objects.
begin;
set local lock_timeout='3s';
create schema ffh_editorial;
revoke all on schema ffh_editorial from public, anon, authenticated;
create table ffh_editorial.config (singleton boolean primary key check(singleton), digest bytea not null check(octet_length(digest)=32));
create table public.editorial_runs (
 run_id bigint primary key, scanned_at timestamptz not null default now(),
 stats jsonb not null, history jsonb not null
);
create table public.editorial_queue (
 finding bigint generated always as identity primary key,
 fingerprint text not null, evidence jsonb not null,
 opened bigint not null references public.editorial_runs,
 latest bigint not null references public.editorial_runs,
 unique(fingerprint,opened)
);
create index editorial_latest on public.editorial_queue(latest,fingerprint);
create table public.editorial_decisions (
 finding bigint primary key references public.editorial_queue,
 actor uuid not null, decided_at timestamptz not null default now(),
 decision text not null check(decision in ('approved','dismissed')),
 reason text not null check(length(trim(reason)) between 4 and 500)
);
alter table public.editorial_runs enable row level security;
alter table public.editorial_queue enable row level security;
alter table public.editorial_decisions enable row level security;
revoke all on public.editorial_runs,public.editorial_queue,public.editorial_decisions from public,anon,authenticated;
grant select on public.editorial_runs,public.editorial_queue,public.editorial_decisions to authenticated;
create policy editorial_read on public.editorial_runs for select to authenticated using ((select public.is_admin()));
create policy editorial_read on public.editorial_queue for select to authenticated using ((select public.is_admin()));
create policy editorial_read on public.editorial_decisions for select to authenticated using ((select public.is_admin()));

-- Secret supplied only via a GitHub Actions request header. No service key.
create function public.editorial_ingest(batch bigint, report jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare previous bigint; token text;
begin
 token:=current_setting('request.headers',true)::jsonb->>'x-editorial-token';
 if length(coalesce(token,''))<40 or not exists(select 1 from ffh_editorial.config
   where digest=sha256(convert_to(token,'UTF8'))) then raise exception 'Denied'; end if;
 perform pg_advisory_xact_lock(5610731);
 select max(run_id) into previous from public.editorial_runs;
 if previous=batch then return; end if;
 if batch<=0 or batch<previous or report->>'today' is distinct from (now() at time zone 'UTC')::date::text
    or jsonb_typeof(report->'items') is distinct from 'array'
    or jsonb_typeof(report->'history') is distinct from 'array'
    or jsonb_array_length(report->'history')=0 or jsonb_array_length(report->'items')>900
    or octet_length(report::text)>1500000 then raise exception 'Invalid batch'; end if;
 insert into public.editorial_runs(run_id,stats,history) values(batch,report->'stats',report->'history');
 -- A continuous observation retains its decision. Recurrence opens a fresh review.
 with incoming as (select value e from jsonb_array_elements(report->'items')),
 retained as (
 update public.editorial_queue q set latest=batch from incoming i
 where q.latest=previous and q.fingerprint=i.e->>'key' and q.evidence=i.e
 returning q.fingerprint)
 insert into public.editorial_queue(fingerprint,evidence,opened,latest)
 select e->>'key',e,batch,batch from incoming where not exists
 (select 1 from retained where fingerprint=e->>'key');
end $$;

create function public.editorial_decide(target bigint, observed bigint, outcome text, note text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.is_admin() is not true or auth.uid() is null then raise exception 'Denied'; end if;
 perform pg_advisory_xact_lock(5610731);
 if observed is distinct from (select max(run_id) from public.editorial_runs)
    or not exists(select 1 from public.editorial_queue where finding=target and latest=observed)
 then raise exception 'Stale review'; end if;
 insert into public.editorial_decisions(finding,actor,decision,reason)
 values(target,auth.uid(),outcome,trim(note));
end $$;
revoke all on function public.editorial_ingest(bigint,jsonb),public.editorial_decide(bigint,bigint,text,text) from public,anon,authenticated;
grant execute on function public.editorial_ingest(bigint,jsonb) to anon;
grant execute on function public.editorial_decide(bigint,bigint,text,text) to authenticated;
commit;
