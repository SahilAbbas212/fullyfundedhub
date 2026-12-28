# Corrections import — dry-run + rollback procedure (NO EXECUTION)

`corrections.json` contains **27 proposed update records** keyed by existing
UUID `id`. Nothing here has been run against any database. Execution requires
separate explicit approval (approval gate: no prod import/migration/publish).

## Schema basis (inferred from repo, no DB access)

Fields match `src/pages/admin/AdminOpportunityForm.jsx` (`emptyForm`),
`src/hooks/useCatalog.js` (detail fields), `src/lib/bulkImportParser.js`, and
`scripts/funding-review.js` draft shape:

`id, title, organization, country, country_code, opportunity_type
(Scholarship|Internship), degree_level (Undergraduate|Masters|PhD|All Levels),
field_of_study, funding_type (Full|Partial), funding_amount, deadline
(YYYY-MM-DD|null), deadline_note, application_url, eligibility_criteria
(text[]), description, status (published|draft)`

Conventions honoured:
- `funding_amount` prefixes `Full tuition — …` / `Need-based financial aid — …`
  / `Partial funding — …` / `Fully funded — …` so `catalog.js fundingClass()`
  derives the intended label; conditional/competitive wording is inside
  `funding_amount` so `fundingIssues()` guardrail applies.
- `description` ends with `Reviewed 2026-12-28` + evidence URL (satisfies
  `data-quality.js` fee/IELTS claim guardrail).
- Omitted fields (`is_featured`, `raw_notes`, `slug`, `benefits`,
  `application_steps`, timestamps) mean **leave unchanged** — these are
  partial updates by `id`, never full-row upserts/inserts.
- 2 records set `status: draft` (EMMIR closed; Cambridge Judge route-restricted).
  All others stay `published`. No new records, no deletions, no slug changes.

## Dry-run procedure (offline first, then read-only)

1. **Offline validation** (no network/DB): load `corrections.json` in Node,
   run repo `validateOpportunity` + `validateCatalog` from
   `src/lib/data-quality.js` over the 27 records merged with a public catalog
   export if available. Done 28 Dec 2026 on the 27 records alone:
   **0 errors, 1 warning** (`expired_deadline` for EMMIR — intentional, paired
   with `status: draft`). When merged with the full catalog, also whitelist
   `duplicate_official_url` for shared portals (AUBG/Constructor/York/HKUST —
   distinct awards, see summary).
2. **Dedupe check**: assert 27 unique `id`s, all present in the 52 sitemap
   UUIDs, no title+organization collisions with the other 25 listings.
3. **Diff preview**: for each record, print field-by-field old (public page)
   vs new. Human-review the 5 highest-risk: Euroculture deadline, EMMIR draft,
   Judge draft/retitle, META4.0 funding downgrade, Türkiye deadline_note.
4. **Read-only preflight** (only with authorised read access): confirm each
   `id` exists exactly once, current `status`, and that `deadline_note`,
   `eligibility_criteria` (array) columns exist with expected types. Confirm
   RLS visibility is complete before trusting counts (cf.
   `editorial/import.md` guard: abort if `row_security_active`).
5. **Trial transaction**: `BEGIN; … UPDATE … WHERE id = …; SELECT` the 27 rows
   `RETURNING id, title, status, deadline, funding_type;` verify rowcount = 27
   and values match `corrections.json`; then **`ROLLBACK`** for the dry run.
   Use `SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='10s';`
   and stop-on-error, single session.

## Execution (only after explicit approval — not done here)

- Snapshot first: export the 27 current rows (all columns) to a dated private
  backup file; record its SHA-256 in the change log. Verify restore path.
- Apply in one transaction: parameterised `UPDATE public.opportunities SET
  <listed fields only> WHERE id = $1` per record; assert each affects 1 row;
  any 0/≠1 aborts the whole transaction.
- Post-commit verification: re-fetch the 27 public pages + sitemap; confirm
  Euroculture shows 2027-01-15, EMMIR/Judge absent from sitemap/directory,
  META4.0 label is Partial/Full-tuition, IIIT title dot removed. Re-run
  data-quality checks on the live catalog.

## Rollback

- **Before commit**: `ROLLBACK` — zero net change (dry-run default).
- **After commit**: re-apply the pre-change snapshot with the same
  update-by-id procedure in one transaction (restores prior field values and
  `status: published` for EMMIR/Judge). Do not delete rows; do not restore
  over unrelated records changed since. Re-verify public pages/sitemap.
- If only some records are wrong post-commit, roll back those `id`s only from
  the snapshot; keep the rest.

## Risks / open items for approver

- Türkiye record keeps `deadline: 2027-02-20` with an explicit
  "not yet officially confirmed" note — approver may prefer `deadline: null`
  + note, or draft until the 2027 call opens.
- Amgen Tokyo/Kyoto downgraded to Partial pending host funding components —
  approver may instead keep Full with a verify-with-host note.
- Funding downgrades (Oxford/Melbourne/KAIST/Stipendium/ISTA internships)
  change filter behaviour (`Fully Funded` shortcut) — intentional, but
  confirm editorial policy before applying.
