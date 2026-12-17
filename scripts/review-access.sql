-- Read-only metadata for the project owner. No row data, DDL or grant changes.
-- Policy expressions may contain private literals. Review and redact locally.
begin read only;
select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced, r.rolname as client_role,
       has_table_privilege(r.oid,c.oid,'SELECT') as can_select,
       has_table_privilege(r.oid,c.oid,'INSERT') as can_insert,
       has_table_privilege(r.oid,c.oid,'UPDATE') as can_update,
       has_table_privilege(r.oid,c.oid,'DELETE') as can_delete
from pg_class c join pg_namespace n on n.oid=c.relnamespace
cross join pg_roles r
where n.nspname='public' and c.relkind in ('r','p')
and r.rolname in ('anon','authenticated')
order by c.relname,r.rolname;

select table_name,column_name,grantee,privilege_type
from information_schema.column_privileges
where table_schema='public' and grantee in ('anon','authenticated','PUBLIC')
order by table_name,grantee,column_name,privilege_type;

select tablename,policyname,permissive,roles,cmd,qual,with_check
from pg_policies where schemaname='public'
order by tablename,cmd,policyname;
-- Structural metadata only. Avoid exporting default expressions or row values.
select column_name, data_type, udt_name, is_nullable, character_maximum_length,
       is_identity, is_generated, column_default is not null as has_default
from information_schema.columns
where table_schema='public' and table_name='opportunities'
order by ordinal_position;

select indexrelid::regclass as index_name, indisprimary, indisunique,
       indpred is not null as is_partial, indkey as column_numbers
from pg_index where indrelid=to_regclass('public.opportunities') and indisunique;

select tgname, tgenabled from pg_trigger
where tgrelid=to_regclass('public.opportunities') and not tgisinternal;
rollback;
