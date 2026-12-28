-- Owner review only. No changes to existing tables, functions, policies or grants.
begin;
set local lock_timeout='3s';
create schema ffh_verify;
revoke all on schema ffh_verify from public,anon,authenticated;
create table ffh_verify.keys(digest bytea primary key check(octet_length(digest)=32));
-- Owner-reviewed immutable payloads. A runner alone cannot invent or authorize an award.
create table ffh_verify.allowed(url text primary key, payload jsonb not null, expires timestamptz not null);
create table ffh_verify.controls(
 sequence bigint generated always as identity primary key,actor uuid,enabled boolean not null,
 cap int not null check(cap between 1 and 2), changed timestamptz default now());
insert into ffh_verify.controls(enabled,cap) values(false,1);
create table ffh_verify.events(
 seq bigint generated always as identity primary key,checked timestamptz default now(),
 batch bigint not null, finding bigint references public.editorial_queue,
 outcome text not null, evidence jsonb not null, opportunity uuid unique,
 unique(batch,finding));
create unique index ffh_one_publication on ffh_verify.events(finding) where opportunity is not null;
-- Serialize the live slot independently of GitHub delivery or reruns.
create table ffh_verify.weekly_release(slot date primary key, batch bigint unique not null);
create function ffh_verify.slot_at(instant timestamptz) returns date
language sql stable set search_path='' as $$
 select case when extract(isodow from local_time)=6 and local_time::time>=time '09:00'
 then local_time::date end from (select instant at time zone 'Asia/Karachi' as local_time) t
$$;
revoke all on function ffh_verify.slot_at(timestamptz) from public,anon,authenticated,service_role;
revoke all on all tables in schema ffh_verify from public,anon,authenticated;
create function ffh_verify.guard() returns void language plpgsql set search_path='' as $$
declare token text:=current_setting('request.headers',true)::jsonb->>'x-verification-token';
begin
 if length(coalesce(token,''))<40 or not exists(select from ffh_verify.keys where digest=sha256(convert_to(token,'UTF8'))) then raise exception 'Denied'; end if;
end$$;
create function public.verification_snapshot() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform ffh_verify.guard();
 return jsonb_build_object('run',(select max(run_id) from public.editorial_runs),
 'leads',coalesce((select jsonb_agg(jsonb_build_object('finding',q.finding,'url',q.evidence->>'url',
 'latest',q.latest,'decision',d.decision,
 'published',exists(select from ffh_verify.events e where e.finding=q.finding and e.opportunity is not null)) order by q.finding)
 from public.editorial_queue q left join public.editorial_decisions d using(finding)
 where q.evidence->>'kind'='Discovery'),'[]'),
 'catalog',coalesce((select jsonb_agg(jsonb_build_object('title',title,'organization',organization,
 'application_url',application_url,'status',status) order by id) from public.opportunities),'[]'));
end$$;
create function public.verification_control(active boolean, daily_limit int) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.is_admin() is not true or auth.uid() is null then raise exception 'Denied';end if;
 perform pg_advisory_xact_lock(5610732);
 insert into ffh_verify.controls(actor,enabled,cap) values(auth.uid(),active,daily_limit);
end$$;
create function public.verification_report() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if public.is_admin() is not true or auth.uid() is null then raise exception 'Denied';end if;
 return jsonb_build_object('controls',(select to_jsonb(c)-'actor' from ffh_verify.controls c order by sequence desc limit 1),
 'items',coalesce((select jsonb_agg(to_jsonb(t) order by seq desc) from (
 select distinct on(finding) * from ffh_verify.events order by finding,(opportunity is not null) desc,seq desc)t),'[]'));
end$$;
-- Only this provider, route, intake, qualification template and funding package.
-- A runner cannot alter amounts, deadlines, portal, provider or admission criteria.
create function ffh_verify.supported(u text, body jsonb)
returns boolean language plpgsql stable set search_path='' as $$
declare
 e jsonb:=body->'evidence'; f jsonb:=body->'facts'; base jsonb;
 q text:=e->>'qualification'; award text; qualification_url text;
begin
 if exists(select from ffh_verify.allowed a where a.url=u and a.payload=body and a.expires>now()) then return true; end if;
 if e->>'family' is distinct from 'hkust-qualification' or q is null
    or q !~ '^[a-z]{2,20}( [a-z]{2,20}){0,4}$'
    or string_to_array(q,' ') && array['other','local','mainland','gaokao','hkdse','test','expired','only','closed'] then return false;end if;
 qualification_url:='https://join.hkust.edu.hk/university-admissions-scholarship-for-'||replace(q,' ','-')||'-holders';
 if u is distinct from qualification_url then return false; end if;
 select payload into base from ffh_verify.allowed where url='https://join.hkust.edu.hk/zh-hant/university-admissions-scholarship-for-other-qualifications-holders' and expires>now();
 if base is null then return false;end if;
 award:='Admissions Scholarship for '||initcap(q)||' Holders 2027/28';
 return coalesce(
 (e->>'template_hash')=(base->'evidence'->'pins'->>(base->'evidence'->>'official'))
 and e->>'official'=u and e->>'source'=u
 and e->>'shared_with'=base->'evidence'->>'shared_with'
 and (e->'pins'->>u) ~ '^[a-f0-9]{64}$'
 and ((e->'pins')-u)=((base->'evidence'->'pins')-(base->'evidence'->>'source')-(base->'evidence'->>'official'))
 and f=(base->'facts')||jsonb_build_object('award',award,'eligibility',replace(base->'facts'->>'eligibility','other qualifications',q))
 and body->>'title'=(f->>'provider')||' — '||award
 and body->>'description'=base->>'description',false);
end$$;
revoke all on function ffh_verify.supported(text,jsonb) from public,anon,authenticated,service_role;
create function public.verification_record(batch_id bigint,snapshot jsonb,results jsonb,release boolean)
returns uuid[] language plpgsql security definer set search_path='' set lock_timeout='3s' as $$
declare c ffh_verify.controls; r jsonb; f jsonb; q public.editorial_queue; status_text text;
 new_id uuid; ids uuid[]:='{}'; used int; expected_payload jsonb;
begin
 perform ffh_verify.guard();
 if batch_id is null or batch_id<=0 or jsonb_typeof(results) is distinct from 'array'
 or octet_length(results::text)>3000000 then raise exception 'Invalid report';end if;
 perform pg_advisory_xact_lock(5610731);
 perform pg_advisory_xact_lock(5610732);
 if exists(select from ffh_verify.events where batch=batch_id) then return array(select opportunity from ffh_verify.events where batch=batch_id and opportunity is not null);end if;
 select * into strict c from ffh_verify.controls order by sequence desc limit 1;
 if c.enabled and release then
 insert into ffh_verify.weekly_release(slot,batch) values(ffh_verify.slot_at(clock_timestamp()),batch_id);
 lock table public.opportunities in share row exclusive mode;
 lock table public.editorial_decisions in share mode;
 end if;
 if snapshot is distinct from public.verification_snapshot() or jsonb_array_length(results)<>jsonb_array_length(snapshot->'leads')
 then raise exception 'Stale or incomplete scan';end if;
 select count(*) into used from ffh_verify.events where opportunity is not null and checked>=now()-interval '24 hours';
 for r in select value from jsonb_array_elements(results) loop
  new_id:=null;
  select * into strict q from public.editorial_queue where finding=(r->>'finding')::bigint and evidence->>'kind'='Discovery';
  status_text:=r->>'state';
  if status_text not in ('verified','pending','duplicate','preserved','rejected') or r->>'url' is distinct from q.evidence->>'url' then raise exception 'Invalid result';end if;
  if status_text='verified' then
   f:=r->'facts';
   expected_payload:=jsonb_build_object('facts',f,'evidence',r->'evidence','title',r->'title','description',r->'description');
   if (f ?& array['award','provider','country','degree','programs','funding','tuition','housing','stipend','exclusions','eligibility','nationalities','pakistan','fees','english','opens','closes','status','application']) is not true
    or exists(select from jsonb_each_text(f) v where nullif(trim(v.value),'') is null)
    or (r->'evidence'->'pins'->>(r->>'url')=r->>'digest') is not true
    or (r->'evidence'->'pins' ? (f->>'application')) is not true
    or (r->'evidence' ? 'hold')
    or (r->'evidence' ? 'facts' and ((r->'evidence'->'facts') is distinct from f
        or (r->'evidence'->>'source') is distinct from (r->>'url')
        or (r->'evidence'->>'summary') is distinct from (r->>'description')))
    or q.latest<>(snapshot->>'run')::bigint or exists(select from public.editorial_decisions where finding=q.finding)
    or exists(select from ffh_verify.events where finding=q.finding and opportunity is not null)
    or ffh_verify.supported(r->>'url',expected_payload) is not true
    or (f->>'status'='Applications open' and (f->>'opens')::timestamptz<=now() and (f->>'closes')::timestamptz>now()+interval '24 hours'
       and f->>'application' like 'https://%') is not true
    -- Funding gate (mirrors verification/notices.py funding_gate):
    -- competitiveness is ignored; Fully funded requires itemised full
    -- tuition plus living support, Full tuition requires tuition
    -- evidence, and missing evidence is unverified/needs-review.
    or f->>'funding' not in ('Fully funded','Full tuition','Partial funding','Need-based aid','Need-based financial aid')
    or (lower(trim(f->>'tuition')) in ('','none','not covered','excluded','no')
        and lower(trim(f->>'housing')) in ('','none','not covered','excluded','no')
        and lower(trim(f->>'stipend')) in ('','none','not covered','excluded','no'))
    or (f->>'funding'='Fully funded' and (
        lower(trim(f->>'tuition')) in ('','none','not covered','excluded','no')
        or f->>'tuition' ~* '\m(partial|contribution|tuition-only|up to|discount)\M'
        or ((lower(trim(f->>'housing')) in ('','none','not covered','excluded','no')
             or f->>'housing' ~* '\m(partial|contribution|up to|discount)\M')
            and (lower(trim(f->>'stipend')) in ('','none','not covered','excluded','no')
             or f->>'stipend' ~* '\m(partial|contribution|up to|discount)\M'))))
    or (f->>'funding'='Full tuition' and (
        lower(trim(f->>'tuition')) in ('','none','not covered','excluded','no')
        or f->>'tuition' ~* '\m(partial|contribution|tuition-only|up to|discount)\M'))
    or exists(select from public.opportunities o where lower(trim(o.title))=lower(trim(r->>'title'))
      or (rtrim(o.application_url,'/')=rtrim(f->>'application','/') and
          (o.title=(r->'evidence'->>'shared_with') and o.organization=(f->>'provider')
           and o.application_url=(f->>'application') and o.title<>(r->>'title')) is not true
          and not (coalesce(r->'evidence'->>'family','')='hkust-qualification' and exists(
            select from ffh_verify.events ev where ev.opportunity=o.id and ev.outcome='published'
            and ev.evidence->>'title'=o.title and o.organization=f->>'provider'
            and ev.evidence->'facts'->>'application'=o.application_url and o.title<>r->>'title'))))
    then status_text:='pending'; r:=r||'{"reason":"Owner policy, freshness, decision or duplicate hold"}'::jsonb;
   elsif c.enabled and release and used<c.cap then
    insert into public.opportunities(title,organization,country,degree_level,field_of_study,opportunity_type,
     funding_type,funding_amount,eligibility_criteria,application_url,deadline,deadline_note,description,status,is_featured)
    values(r->>'title',f->>'provider',f->>'country',f->>'degree',f->>'programs','Scholarship',
    case when f->>'funding'='Fully funded' then 'Full' else 'Partial' end,
    (f->>'funding')||' — Tuition: '||(f->>'tuition')||'; Housing: '||(f->>'housing')||'; Stipend: '||(f->>'stipend'),
    array[f->>'eligibility',f->>'nationalities',f->>'pakistan',f->>'english'],f->>'application',
    (f->>'closes')::date,case when length(f->>'closes')=10 then 'Admissions deadline. Cutoff hour not specified.' else f->>'closes' end,
    concat_ws(E'\n',r->>'description','Tuition — '||(f->>'tuition'),'Housing — '||(f->>'housing'),
    'Stipend — '||(f->>'stipend'),'Exclusions — '||(f->>'exclusions'),'Application fee — '||(f->>'fees'),
    'Source — '||coalesce(r->'evidence'->>'official',r->>'url'),'Verified '||(now() at time zone 'UTC')::date::text),'published',false)
    returning id into new_id;
    ids:=array_append(ids,new_id);used:=used+1;status_text:='published';
   end if;
  end if;
  insert into ffh_verify.events(batch,finding,outcome,evidence,opportunity) values(batch_id,q.finding,status_text,r,new_id);
 end loop;
 return ids;
end$$;
revoke all on function ffh_verify.guard(),public.verification_snapshot(),public.verification_record(bigint,jsonb,jsonb,boolean),
 public.verification_report(),public.verification_control(boolean,int) from public,anon,authenticated,service_role;
grant execute on function public.verification_snapshot(),public.verification_record(bigint,jsonb,jsonb,boolean) to anon;
grant execute on function public.verification_report(),public.verification_control(boolean,int) to authenticated;
commit;
