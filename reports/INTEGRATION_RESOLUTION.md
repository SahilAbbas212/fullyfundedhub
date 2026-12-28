# PR #47 + PR #46 integration resolution

Branch `integration/pr47-pr46`, based on PR #47 (`overnight-seo-growth`,
local HEAD `69a47e0` at integration time) as the structural foundation.
PR #46 (`review/pakistan-scholarship-discovery` @ `2549a10`) features were
ported on top per `reports/PR46_INTEGRATION_PLAN.md`. Neither PR is merged
into `main`; this branch is for a single protected preview and review.

## Per-file resolution (6 overlap files)

1. `scripts/build-pages.js` — Kept PR #47's build-time slug-aware listing
   links (`listing-links.js`, loud failure, `build-status.json`) and
   `breadcrumbList()`/`graph()` structured data. Dropped PR #46's
   `directory-links.local` snapshot reading and id-based link rendering.
   Ported PR #46 guide extras into PR #47's guide body: Pakistan
   "Find your scholarship route" links block and Hungary tutorial render
   in prerendered HTML.
2. `scripts/generate-sitemap.js` — Unchanged from PR #47 (slug-aware
   `publishedPagesMaybeSlug`). PR #46's `directory-links.local` writes and
   `title` column additions dropped; no snapshot file is created by a
   local build (verified). The new Fulbright guide enters the sitemap via
   the shared `guides`/`pages` route list.
3. `src/components/Navbar.jsx` — Union: PR #47 accessibility (Escape to
   close, `aria-expanded`/`aria-controls`, logo dimensions) kept; PR #46
   `Pakistan` link, `/guides/pakistan` active-state special case (Guides
   not also highlighted) and tighter `px-2` link padding added. Desktop
   bar is `xl:`-only, so the 7th link cannot crowd tablet/mobile; mobile
   menu gains one item. Visual overflow check still pending on preview
   (no local browser binary available to the integration worker).
4. `src/content/guides.js` — Union of content: PR #47 `without-ielts`
   guide kept; PR #46 `fulbright-pakistan` guide (sourced USEFP content +
   official social links), `pakistanLinks`, Hungary source-URL updates,
   Pakistan guide `related` → `fulbright-pakistan`, and the USEFP
   Fulbright guide-matching rule in `guidesForOpportunity()` added.
   PR #46's `guideBreadcrumbs()` deliberately NOT ported — PR #47's
   `breadcrumbList()`/`graph()` is the single breadcrumb mechanism
   (exactly one BreadcrumbList per guide page, verified in built HTML).
5. `src/pages/Guides.jsx` — Kept PR #47 SEO/structured-data wiring
   (`seoTitle`, `canonicalPath`, `graph(webPage, breadcrumbList,
   itemList)`, slug-aware related-listing links). Ported PR #46 Pakistan
   links section and Hungary `ApplicationTutorial` block. No
   `guideBreadcrumbs` import.
6. `src/pages/OpportunityDetail.jsx` — Hand-ported onto PR #47's detail
   template (not merged textually): `ApplicationTutorial` for matching
   Stipendium Hungaricum listings, `applicationChecks`
   "What to confirm before applying" section, and the Pakistan guide
   link. PR #46's source-note relocation dropped — PR #47's
   source-review display is the single source note. Same
   tutorial/checks/Pakistan additions applied to
   `scripts/render-opportunity.js` so prerendered HTML matches the SPA.

## Non-overlap PR #46 files ported as-is

`scripts/render-tutorial.js`, `src/components/ApplicationTutorial.jsx`,
`src/content/tutorials.js`, `src/lib/applicationChecks.js`,
`tests/tutorial.test.js`. `tests/pakistan.test.js` ported with one
adaptation: it asserted PR #46's `guideBreadcrumbs()` canonical; it now
asserts the canonical via `guidePath()` + sitemap/pages presence and that
no `guideBreadcrumbs` export exists.

## Funding classification edge case (`src/lib/catalog.js`)

An explicit "Fully funded" label plus tuition information alone no longer
classifies as `Full`. `Full` now requires itemised tuition AND adequate
living-support evidence (stipend, living/monthly/maintenance allowance,
accommodation/housing/boarding, salary, or a concrete monthly cash
amount), with no tuition-only/contribution/capped qualifier. Otherwise:
`Full tuition` only when full tuition is evidenced, `Partial` only when a
tuition-only/contribution/capped award is evidenced, else
`Unverified`/needs-review. Vague clauses ("housing assistance, amount
unspecified") do not count as living support. Competitive/selective
language still never downgrades full coverage.

`scripts/funding-review.js` now itemises all coverage components
(tuition + housing + stipend + other) in generated `funding_amount`
instead of tuition only, so the one genuinely fully funded draft
(International Islamic Boarding Scholarship: 100% tuition + boarding/
accommodation + monthly stipend) carries its living evidence and stays
`Full`, while "Full tuition" drafts with unspecified housing assistance
stay `Full tuition`.

New tests in `tests/funding-guardrail.test.js`: label+tuition only →
Unverified/needs-review; label alone → Unverified; label+tuition+living
(incl. monthly cash) → Full; tuition+living without label → Full;
tuition-only evidenced → Partial / Full tuition; competitive + full
coverage → Full.

## Internal-linking quick wins (before → after)

- Guides: 15 → 16 routes (`/guides/fulbright-pakistan` new; sitemap +
  prerender + guides index pick it up automatically).
- `/guides/pakistan`: 0 route-shortcut links → 8 `pakistanLinks`
  (3 degree-filtered opportunity searches + 5 guide links) in both SPA
  and prerendered HTML.
- Navbar: +1 sitewide internal link (`Pakistan` → `/guides/pakistan`).
- Every opportunity detail page (SPA + prerender): +1 Pakistan guide
  link; USEFP Fulbright listings additionally match the Fulbright guide
  in "Guides for this application"; matching Stipendium Hungaricum
  listings link the official video playlist + PDF guide (diaspora/
  bilateral/summer-course excluded).

## Verification

- Tests: 208/208 before → 212/212 after (pakistan ×2, tutorial ×1,
  funding edge case ×1). Lint clean. Typecheck clean.
- Offline production build (`vite build` + `build-pages.js`, no Supabase
  env): succeeds; listing-link retrieval fails loudly as designed
  locally (0 links, errors in `build-status.json`) — preview build with
  real env is the check for crawler-visible listing links.
- Built HTML spot-checks: `/guides/pakistan`, `/guides/fulbright-pakistan`,
  `/guides/hungary`, `/guides/without-ielts` prerendered, each with
  exactly one BreadcrumbList; Pakistan route links and Hungary tutorial
  present in initial HTML; no `directory-links.local` created.
- Mobile/desktop visual check: not done locally (no browser binary);
  pending on the protected preview.

## Rollback

Abandon `integration/pr47-pr46`; PR #46 and PR #47 remain untouched and
independently mergeable against `main`. The PR #46 port and the funding
fix are separate local commits, so either layer can be reverted alone.
