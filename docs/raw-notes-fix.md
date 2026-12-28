# raw_notes exposure fix — runbook (prepared 2026-12-28, NOT applied)

## Problem

`opportunities.raw_notes` (internal editorial provenance) is readable by
the anon role on published rows — verified read-only 2026-12-28, 23/52
published rows have non-null notes (presence only; content not read).
RLS restricts rows, not columns; table-level `SELECT` grants expose
every column via PostgREST (`?select=raw_notes`).

## Design

- **Code (this branch):** every public/client/API query names explicit
  public columns from `src/lib/public-columns.js`
  (`OPPORTUNITY_PUBLIC_COLUMNS` = all 21 non-internal columns of the
  live 22-column schema). No `select('*')` remains outside admin
  blog/leads/submissions screens (different tables). Admin opportunity
  list/form also select explicit columns; the form reads `raw_notes`
  via RPC and, until that read succeeds, omits `raw_notes` from update
  payloads so stored notes can never be blanked by a failed load.
- **SQL (`docs/raw-notes-column-privileges.sql`, unapplied):** revoke
  table-level `SELECT` from `public, anon, authenticated`; grant
  `SELECT` on exactly the public columns to `anon, authenticated`
  (`status` included — public queries filter on it and Postgres needs
  SELECT privilege for WHERE/ORDER BY columns; `slug` granted
  conditionally if the slug migration has landed). `raw_notes` is
  **not** granted to `authenticated` — every signed-in student holds
  that role, so a column grant would keep notes readable by any
  account. Admins read notes through
  `admin_get_opportunity_raw_notes(uuid)`, a `SECURITY DEFINER`
  function gated on `public.is_admin()`, execute granted to
  `authenticated` only. INSERT/UPDATE/DELETE grants are untouched, so
  admin/bulk-import writes of `raw_notes` keep working.
- Alternatives rejected: scrubbing notes pre-publish (destroys
  provenance, race-prone); a public view + RLS (every query path would
  need repointing; column privileges fix REST directly).

## Deployment order

1. **Deploy code first.** It works under both the current table grant
   and the restricted grant. Interim effect: admin form shows stored
   notes as unloaded and preserves them on save (RPC not yet present).
2. Snapshot/backup the database. Run preflight (below).
3. Apply `docs/raw-notes-column-privileges.sql` in one session.
4. Run verification (below) before announcing completion.

Never apply the SQL before the code: pre-fix admin `select('*')` and
blog detail `select('*')` would fail under the restricted grant.

## Preflight (read-only, before applying)

```sql
-- 1. Column inventory matches the grant list (+ raw_notes, maybe slug)
select column_name from information_schema.columns
where table_schema='public' and table_name='opportunities'
order by ordinal_position;

-- 2. Current grants (expect table-level SELECT for anon/authenticated)
select grantee, privilege_type from information_schema.table_privileges
where table_schema='public' and table_name='opportunities';
select grantee, column_name, privilege_type
from information_schema.column_privileges
where table_schema='public' and table_name='opportunities';

-- 3. is_admin() exists and is trustworthy: inspect its definition.
--    It MUST derive from profiles.role (or equivalent server-side
--    state), never from user-editable user_metadata.
select pg_get_functiondef('public.is_admin()'::regprocedure);

-- 4. RLS still enabled with published-only anon/authenticated SELECT
--    policies (scripts/review-access.sql exports the full picture).
select relname, relrowsecurity from pg_class
where oid='public.opportunities'::regclass;
```

Also confirm no other consumer selects `*`/raw_notes from
`opportunities` (external scripts, dashboards, editorial/verification
RPCs — the latter are SECURITY DEFINER and unaffected).

## Verification (after applying)

- Anon REST: `GET /rest/v1/opportunities?select=id,title&status=eq.published`
  → 200 with rows (public access unbroken).
- Anon REST: `GET /rest/v1/opportunities?select=raw_notes&status=eq.published`
  → 401/403 (42501 permission denied). `select=*` likewise denied.
- Signed-in non-admin: same raw_notes request denied;
  `POST /rest/v1/rpc/admin_get_opportunity_raw_notes` returns `null`.
- Admin: opportunity list loads; edit form shows stored raw_notes;
  saving an edit preserves/updates notes; bulk import still inserts.
- Public site: home, /opportunities, an opportunity detail, guides
  listing widgets and /sitemap.xml all load.

## Rollback

In the SQL file footer. Emergency only — it restores the exposure.
Prefer fixing forward.

## Residual risks

- `is_admin()` definition is not in this repo; if it trusts
  user-editable metadata, the RPC gate is only as strong as that
  function (preflight step 3 is mandatory).
- Future columns are private by default under this scheme: any new
  public column needs an explicit `grant select (col) ...` (notably
  `slug`, handled conditionally + noted in the SQL).
- Write grants were left as-is; if preflight shows anon/authenticated
  INSERT/UPDATE beyond RLS intent, that is a separate fix.
- Notes already exposed may have been scraped; treat historical
  raw_notes content as potentially public and rotate anything
  sensitive found in it (content was not inspected for this fix).
