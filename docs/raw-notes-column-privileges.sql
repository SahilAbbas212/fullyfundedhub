-- raw_notes column-privilege fix — PREPARED, NOT APPLIED.
-- Requires explicit production approval and a database backup/snapshot
-- first. See docs/raw-notes-fix.md for deployment order (code first,
-- then this SQL), preflight checks, verification and rollback.
--
-- Problem (verified read-only 2026-12-28): opportunities.raw_notes is
-- anon-readable on published rows (23/52 non-null). RLS is row-level;
-- with table-level SELECT granted to anon/authenticated every column,
-- including internal editorial notes, is public via REST.
--
-- Design: revoke table-level SELECT from anon/authenticated/PUBLIC and
-- grant SELECT on exactly the public columns (mirrors
-- OPPORTUNITY_PUBLIC_COLUMNS in src/lib/public-columns.js). raw_notes is
-- deliberately NOT granted to `authenticated`: every signed-in student
-- holds that role, so a column grant would keep notes readable by any
-- account on published rows. Admins read notes through the
-- is_admin()-gated SECURITY DEFINER RPC below instead.
-- INSERT/UPDATE/DELETE grants are untouched (RLS-gated as today), so
-- admin writes of raw_notes keep working; only reads are restricted.
-- service_role / table owner bypass column privileges as before.

begin;

-- Fail loudly if the admin predicate the RPC depends on is absent.
-- (Its definition is not in this repo; preflight must also confirm it
-- reads profiles.role, not user-editable metadata — see runbook.)
do $$
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'public.is_admin() not found; aborting raw_notes migration';
  end if;
end $$;

revoke select on table public.opportunities from public, anon, authenticated;

grant select (
  id, title, organization, country, country_code, opportunity_type,
  degree_level, field_of_study, funding_type, funding_amount, deadline,
  deadline_note, application_url, eligibility_criteria, description,
  benefits, application_steps, is_featured, status, created_at, updated_at
) on table public.opportunities to anon, authenticated;

-- slug column arrives with the separate slug migration; grant it only
-- if it already exists. If slug is added AFTER this migration, run:
--   grant select (slug) on table public.opportunities to anon, authenticated;
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'opportunities'
      and column_name = 'slug'
  ) then
    execute 'grant select (slug) on table public.opportunities to anon, authenticated';
  end if;
end $$;

-- Admin-only raw_notes read. Returns null for non-admins and missing
-- rows alike (no existence oracle). SQL-language body is validated at
-- creation, so a missing/renamed is_admin() or raw_notes fails here,
-- inside the transaction, rather than at first admin page load.
create or replace function public.admin_get_opportunity_raw_notes(p_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select o.raw_notes
  from public.opportunities o
  where o.id = p_id and public.is_admin()
$$;

revoke execute on function public.admin_get_opportunity_raw_notes(uuid)
  from public, anon;
grant execute on function public.admin_get_opportunity_raw_notes(uuid)
  to authenticated;

commit;

-- Make PostgREST pick up the new RPC immediately.
notify pgrst, 'reload schema';

-- Rollback (EMERGENCY ONLY — restores public raw_notes exposure):
--   begin;
--   grant select on table public.opportunities to anon, authenticated;
--   drop function if exists public.admin_get_opportunity_raw_notes(uuid);
--   commit;
--   notify pgrst, 'reload schema';
-- Column grants left behind by rollback are harmless (subsumed by the
-- table grant). Prefer fixing forward: re-run this file after correcting
-- the cause.
