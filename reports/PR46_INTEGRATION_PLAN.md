# PR #46 integration plan (public-safe)

Checked 2026-12-28. Nothing in this plan authorizes a merge or deploy; each
step below still needs its own explicit approval.

## PR #46 independent check

- PR #46 `review/pakistan-scholarship-discovery` @ `2549a10`, base `main`
  @ `f1d2aab` (same base as PR #47). Open, not draft, mergeable state:
  clean against current `main`. 13 files, +199/−43, 2 commits.
- CI/status: the only commit status reported on the head is Vercel —
  success ("Deployment has completed"). No GitHub Actions check runs are
  reported on the head, so "128 tests and lint passed" in the PR body is
  author-reported, not CI-verified.
- Preview deployment (Vercel connector, project `fullyfundedhub-site`):
  head deployment `dpl_8kfMhwPK3yAgdmWmaA8dNvzaYw2A` is READY, target null
  (preview, not production), branch and SHA match the PR head. The earlier
  commit's preview is also READY. Preview content was not visually
  reviewed in this check.
- What it brings:
  - Pakistan discovery: `Pakistan` navbar link, degree shortcuts and
    resource links on `/guides/pakistan` (prerendered and in the SPA),
    a new sourced `/guides/fulbright-pakistan` guide with official USEFP
    social links, guide breadcrumb JSON-LD via a shared
    `guideBreadcrumbs()` helper.
  - Stipendium Hungaricum tutorial: official video playlist + PDF guide
    with six application steps, shown on `/guides/hungary`, matching
    opportunity detail pages, and in prerendered opportunity HTML;
    title-matching excludes diaspora/bilateral/summer-course listings.
  - Missing-information prompts (`applicationChecks`): listings missing a
    provider link, deadline, eligibility, benefits or steps get a
    "What to confirm before applying" checklist (SPA + prerender).
  - Directory links in initial HTML: `generate-sitemap.js` writes a
    `directory-links.local` snapshot of published opportunity/blog
    id+title pairs; `build-pages.js` renders them as crawler-visible
    links on `/opportunities` and `/blog`.
  - Two new test files (`tests/pakistan.test.js`, `tests/tutorial.test.js`).

## Overlap with PR #47 (`overnight-seo-growth`)

6 of PR #46's 13 files are also changed by PR #47:
`scripts/build-pages.js`, `scripts/generate-sitemap.js`,
`src/components/Navbar.jsx`, `src/content/guides.js`, `src/pages/Guides.jsx`,
`src/pages/OpportunityDetail.jsx`. The other 7 (tutorial/checks content,
components, render helpers, tests) are additive and should port cleanly.

Two features are implemented twice, differently — these decide the merge:

1. Directory links in initial HTML. PR #46 uses a build-time snapshot file
   (`directory-links.local`, id-based URLs). PR #47 fetches listings at
   build time and links them slug-aware (`recordPath`). Keeping both would
   duplicate links and reintroduce UUID URLs once slugs exist.
2. Guide breadcrumbs. PR #46 adds `guideBreadcrumbs()` in
   `src/content/guides.js`; PR #47 uses the shared `breadcrumbList()` /
   `graph()` structured-data helpers. Keeping both risks duplicate
   BreadcrumbList JSON-LD on guide pages.

## Recommended merge order

Merge PR #47 first, then rebase/port PR #46 onto the result. Rationale:
PR #47 is the larger, structural change (slug infrastructure, prerender,
structured data) and PR #46's user-facing content (Pakistan/Fulbright/
Hungary tutorial, missing-info prompts) layers on top of it. Merging #46
first would force the slug work to be re-resolved against #46's snapshot
mechanism and then partly undone. Do not merge both into `main`
back-to-back without the resolution pass below; "clean" mergeable states
are each only against current `main`, not against each other.

## Per-file resolution strategy (6 overlap files)

1. `scripts/build-pages.js` — Keep PR #47's build-time, slug-aware listing
   links and trust-page prerender; drop PR #46's `directory-links.local`
   reading and id-based link rendering. Port PR #46's guide extras into
   PR #47's guide body: Pakistan route links block and Hungary tutorial
   render. Emit breadcrumbs through PR #47's `breadcrumbList()`/`graph()`,
   not PR #46's `graph: guideBreadcrumbs(guide)` option.
2. `scripts/generate-sitemap.js` — Keep PR #47's slug-aware
   `publishedPagesMaybeSlug` reader. Drop PR #46's `directory-links.local`
   writes (including the initial `{}` write) and the `title` column
   additions, which exist only to feed that snapshot. If the snapshot
   mechanism were ever kept instead, `directory-links.local` must be
   gitignored first — it currently is not, so a local build could commit
   a stale snapshot.
3. `src/components/Navbar.jsx` — Union, no real conflict: keep PR #47's
   accessibility changes (Escape-to-close, `aria-expanded`/`aria-controls`,
   logo dimensions) and add PR #46's `Pakistan` nav link, its
   `/guides/pakistan` active-state special case, and the tighter link
   padding. Verify the extra link does not overflow the desktop bar or
   crowd the mobile menu at small widths.
4. `src/content/guides.js` — Union of content: keep PR #47's
   `without-ielts` guide and add PR #46's `fulbright-pakistan` guide,
   `pakistanLinks`, Hungary source-URL updates, and the Fulbright
   guide-matching rule. Decide on one breadcrumb helper: keep PR #47's
   structured-data helpers and delete PR #46's `guideBreadcrumbs()` (or
   keep it only if PR #47's helpers cannot cover guide pages), updating
   all importers so no page emits two BreadcrumbLists.
5. `src/pages/Guides.jsx` — Keep PR #47's SEO/structured-data wiring
   (`seoTitle`, `canonicalPath`, `graph(webPage, breadcrumbList,
   itemList)`, slug-aware listing links). Port PR #46's Pakistan links
   section and Hungary `ApplicationTutorial` block into the guide layout.
   Remove any `guideBreadcrumbs` import per decision in (4).
6. `src/pages/OpportunityDetail.jsx` — Highest-conflict file: PR #47
   rewrites the detail template (facts/funding/checklist sections, share,
   slug canonical, structured data). Do not merge textually; re-apply
   PR #46's three additions onto PR #47's template by hand:
   `ApplicationTutorial` for matching listings, the
   `applicationChecks` "What to confirm before applying" section, and
   the Pakistan guide link. PR #46's source-note relocation is superseded
   by PR #47's source-review display — keep one, not both. Apply the same
   tutorial/checks/Pakistan additions to `scripts/render-opportunity.js`
   (PR #46-only file) and confirm prerendered HTML matches the SPA.

Non-overlap PR #46 files port as-is, with two checks: `src/content/
tutorials.js` / `src/lib/applicationChecks.js` imports still resolve, and
`tests/pakistan.test.js` is updated if `guideBreadcrumbs` is removed
(it imports it directly).

## Test gates (all must pass on the integrated branch before any merge)

1. Full test suite green, including PR #46's `pakistan`/`tutorial` tests
   and PR #47's slug/funding-QA tests; lint and typecheck clean.
2. Production build succeeds with placeholder env and with real preview
   env; sitemap generation succeeds against preview Supabase settings.
3. Built HTML spot-checks: `/opportunities` and `/blog` contain exactly
   one set of listing links (slug URLs where slugs exist, no duplicates);
   a guide page contains exactly one BreadcrumbList; `/guides/pakistan`,
   `/guides/fulbright-pakistan`, `/guides/hungary` and
   `/guides/without-ielts` all render their content in initial HTML.
4. A Stipendium Hungaricum listing shows the tutorial in both SPA and
   prerendered HTML; a diaspora/summer-course listing does not. A listing
   with missing fields shows the confirm-before-applying checklist.
5. Navbar: Pakistan link present, active state correct on
   `/guides/pakistan` (Guides not also highlighted), no overflow at
   mobile and desktop widths, Escape closes the mobile menu.
6. Vercel preview of the integrated branch is READY and visually reviewed
   before merge approval is requested. No production deploy, slug DB
   migration, or backfill is implied by this plan — each remains a
   separate approval (see PR #47).

## Rollback

- Before merge: abandon the integration branch; both PRs remain untouched
  and independently mergeable against `main`.
- After merge, before slug backfill: revert the merge commit(s); UUID URLs
  keep working throughout, and PR #46's content additions are additive, so
  a revert loses features but breaks no URLs.
- After slug URLs are public: do not revert the slug column/links (see
  `docs/slug-migration.md` in PR #47); roll back by reverting only the
  PR #46 content layer or by a forward fix.
- If only PR #46's layer misbehaves post-merge, revert its port commit
  alone — keep the port as a separate commit from PR #47's merge so this
  stays possible.
