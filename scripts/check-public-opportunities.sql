-- Run in the intended Supabase project's SQL Editor. No writes, no row contents.
-- If any statement fails, the transaction cannot commit changes.
begin read only;
select c.relrowsecurity as rls_enabled, c.relforcerowsecurity as force_rls,
       has_table_privilege('anon', c.oid, 'SELECT') as anonymous_table_select
from pg_class c where c.oid = to_regclass('public.opportunities');

select column_name, data_type,
       has_column_privilege('anon','public.opportunities',column_name,'SELECT') as anon_read
from information_schema.columns where table_schema='public' and table_name='opportunities'
order by ordinal_position;

select policyname, roles, cmd, permissive, qual as visibility_condition
from pg_policies where schemaname='public' and tablename='opportunities' and cmd in ('SELECT','ALL');

select count(*) as owner_published,
       count(*) filter (where deadline is null or deadline >= current_date) as owner_active
from public.opportunities where status='published';

set local role anon;
select count(id) filter (where status='published') as anonymous_published,
       count(id) filter (where status is distinct from 'published') as anonymous_nonpublic
from public.opportunities;
rollback;
