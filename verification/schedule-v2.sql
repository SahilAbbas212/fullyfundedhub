-- Owner-approved follow-up migration; do not replay the initial migration.
-- Preserves all keys, grants, audit history, limits and existing publication rows.
begin;
set local lock_timeout='3s';
create or replace function ffh_verify.slot_at(instant timestamptz) returns date
language sql stable set search_path='' as $$
 select case when extract(isodow from local_time) in (3,6) and local_time::time>=time '09:00'
 then local_time::date end from (select instant at time zone 'Asia/Karachi' as local_time) t
$$;
revoke all on function ffh_verify.slot_at(timestamptz) from public,anon,authenticated,service_role;
commit;
