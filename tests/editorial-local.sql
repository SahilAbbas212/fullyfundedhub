-- Disposable PostgreSQL only. Run as owner inside a new ffh_editorial_test database.
\set ON_ERROR_STOP on
do $$begin if current_database()<>'ffh_editorial_test' then raise exception 'Local test only'; end if; end$$;
create schema auth;
create function auth.uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;
create function public.is_admin() returns boolean language sql as $$select current_setting('test.admin',true)='yes'$$;
\ir ../editorial/queue.sql
begin;
insert into ffh_editorial.config values(true,sha256(convert_to(repeat('x',64),'UTF8')));
select jsonb_build_object('today',(now() at time zone 'UTC')::date,'stats','{}'::jsonb,'history','[{}]'::jsonb,'items','[{"key":"one"}]'::jsonb)::text as payload \gset
set local role anon;
do $$begin
 begin perform public.editorial_ingest(1,'{}');raise exception 'accepted anonymous';exception when raise_exception then if sqlerrm<>'Denied' then raise;end if;end;
 assert not has_table_privilege('anon','public.editorial_queue','SELECT');
end$$;
set local request.headers='{"x-editorial-token":"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}';
select public.editorial_ingest(1,:'payload');
select public.editorial_ingest(1,:'payload');
set local role authenticated;
do $$begin
 assert (select count(*)=0 from public.editorial_queue);
 assert not has_table_privilege('authenticated','public.editorial_decisions','UPDATE');
 begin perform public.editorial_decide(1,1,'approved','test');raise exception 'student decision';exception when raise_exception then if sqlerrm<>'Denied' then raise;end if;end;
end$$;
set local test.admin='yes';
select public.editorial_decide(1,1,'approved','test');
do $$begin
 begin perform public.editorial_decide(1,1,'dismissed','test');raise exception 'rewritten';exception when unique_violation then null;end;
end$$;
set local role anon;
select public.editorial_ingest(2,:'payload');
select public.editorial_ingest(3, jsonb_set(:'payload','{items}','[]'));
select public.editorial_ingest(4,:'payload');
set local role authenticated;
do $$begin
 assert (select count(*)=4 from public.editorial_runs);
 assert (select count(*)=2 from public.editorial_queue);
 assert (select count(*)=1 from public.editorial_decisions);
 assert (select latest=2 from public.editorial_queue where finding=1);
 begin perform public.editorial_decide(2,2,'approved','test');raise exception 'stale';exception when raise_exception then if sqlerrm<>'Stale review' then raise;end if;end;
end$$;
rollback;
