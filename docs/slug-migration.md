# UUID → slug URL migration: rollout & rollback

Status: **infrastructure on branch `overnight-seo-growth`; nothing applied to
production.** Bulk migration is a Weeks 2–3 single release per the overnight
research verdict (hybrid: stop new UUIDs first, migrate once, single-hop 301s).

## What the branch code already does (safe before the DB column exists)
- `src/lib/slug.js` — slugify, reserved words, validity, `opportunityPath`/
  `blogPath` (slug when present, UUID fallback), collision planning with no
  silent `-2` suffixes.
- Admin creation paths (opportunity form, bulk import, submission approval,
  blog editor) generate a slug at creation and retry without it only when
  PostgREST reports the column is absent — so creation keeps working before
  the migration and stops minting UUID-only records after it.
- `api/document.js` — serves `/opportunities/<slug>` and `/blog/<slug>`;
  a UUID request for a row that has a slug gets a single-hop **301** to the
  slug URL; rows without a slug keep serving at their UUID URL.
- Sitemap emits slug URLs when present, UUID otherwise; internal links use
  slug when present.
- Funding guardrail: conditional/competitive/contribution/tuition-only
  coverage is never labelled "Fully funded" (`src/lib/catalog.js`).

## Rollout (each step needs its own production approval)
1. Backup/snapshot the database. Triage duplicate/thin/expired records first.
2. Apply `docs/slug-migration.sql` (additive column + format check + unique
   partial indexes). Verify RLS policies unchanged (column inherits table RLS).
3. Export published rows `[{id,title,slug}]`; run
   `node scripts/slug-redirect-map.js rows.json opportunities` (and `blog`).
   Resolve every CONFLICT editorially; never suffix silently.
4. Apply reviewed slug assignments in one transaction (`slug is null` guard).
5. Deploy branch code; verify: slug URL 200 + self-canonical, UUID URL 301
   single-hop to slug, sitemap/internal links/OG/schema all slug, no chains,
   draft/unpublished rows still 404, `/guides/without-ielts` live.
6. Monitor Search Console coverage for 2–4 weeks; keep UUID 301s permanently.

## Rollback
- Before step 4: drop indexes/constraints/column (SQL at end of the .sql file).
- After slug URLs are public: do **not** drop the column. Revert code links to
  UUIDs if needed; both URL forms keep resolving, so no URL ever breaks.
- Code rollback is a normal revert of the merge commit; no data loss either way.

## Risks
- Slug collisions on near-identical titles (mitigated: conflict queue).
- Canonical/redirect conflicts if sitemap and 301s ship in different releases
  (mitigated: single release, step 5 checklist).
- Benefit is trust/shareability/analytics, not a direct ranking lever — do not
  promise traffic gains from slugs alone.
