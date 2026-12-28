# Technical SEO Report

# Phase 4 — Worker A (Engineering) summary

Branch `overnight-seo-growth`, local commits only. **Not pushed, no merge, no
production deploy, no prod DB/env change, nothing published, no spend.**
All work offline/fixture-safe: **no database-dependent checks were run**
(per user correction — skip DB tonight), and **no task waited on a
placeholder-endpoint approval**; an early placeholder-env build attempt was
abandoned and never retried. DB-verification items are listed under
"Remaining / for REMAINING_WORK.md" below.

## Commits (local)
- `e4ec9c5` Phase 4: canonical/filtered-URL handling, sitemap lastmod validation, structured data (16 files)
- `7fae11c` Phase 4: publisher data-quality validation and publish gate (4 files)
- `7087208` Phase 4: a11y/heading fixes and CSS bundle pruning (9 files)

## Verified defects fixed (phase 2/3 verification)
1. Filtered/search directory URLs (`/opportunities?q=…&funding_type=…`) were
   `index, follow` duplicates of the directory. Now `noindex, follow` with
   canonical `/opportunities` whenever any query param is present. No
   pagination exists (full list renders), so no pagination handling needed.
2. Detail/guide `<title>` was shortened in prerendered HTML but overwritten
   with the long form after hydration; meta descriptions up to 230 chars.
   Shared `src/lib/metadata.js` (`seoTitle`, `metaDescription` ≤155,
   `canonicalPath`) now used by server prerender, `api/document.js` and React
   `SEO`. All 28 static/guide titles unique and ≤65 chars, descriptions
   unique and ≤155 (test-enforced). Visible copy is never truncated.
3. Canonical could point at the UUID URL when a detail page was reached via
   UUID in the SPA. `SEO` accepts `canonicalPath`; opportunity/blog/guide/
   directory pages pass the slug/canonical path. Query strings never enter
   the canonical. Relative OG image paths without a leading slash fixed.
4. Internal links still minted UUID URLs in Guides "related opportunities"
   and Planner — now `opportunityPath(row)` (slug when present).
5. Blog detail errored pre-slug-migration if the slug column was absent
   (no fallback, unlike related posts). Now returns the not-found state;
   UUID URLs keep working via `select('*')`.
6. Admin SPA routes inherited the previous public page's title/canonical/
   `index, follow` robots meta. `AdminLayout` now sets `noindex` SEO.
   Private routes verified end-to-end by test: robots.txt `Disallow` +
   `X-Robots-Tag: noindex` in vercel.json for /admin, /dashboard, /planner,
   /login, /register, /forgot-password, /reset-password; private/404
   documents emit noindex, no canonical, no `og:url` (previously empty).
7. Prerendered H1 was the SEO title (e.g. guide H1 included
   "— FullyFundedHub", /opportunities H1 was the keyword title). H1 now
   matches the React H1 on every static template.

## Technical SEO
- Sitemap (`scripts/sitemap.js`): `lastmod` only when a real calendar date
  and not in the future (invalid/future/garbage omitted, never fabricated);
  static pages still carry no lastmod (no accurate change date known);
  duplicate URLs deduped keeping latest lastmod; rows without id/slug
  dropped (no `/opportunities/undefined`); priority remains dropped.
  Expired-but-published opportunities remain in the sitemap — policy decision
  still open (see Remaining).
- Soft-404: unknown detail ids/slugs return real 404 + `X-Robots-Tag:
  noindex` from `api/document.js`; unknown guide slugs have no prerendered
  file (404.html); SPA not-found page is `noindex`. Filtered-empty directory
  states are now noindex (item 1).
- Redirects: extracted pure `detailRedirect()` — UUID→slug 301 only, slug
  requests and slug-less rows serve 200; target is never a UUID so chains/
  loops are impossible by construction. Test also asserts no vercel.json
  rewrite destination is itself a rewrite source.
- Image alt audit: 11 `<img>` in app code (excl. backups/unused ui), all
  with `alt`. Decorative images (hero atlas, logo mark beside wordmark,
  auth globe) correctly `alt=""`; card images inside links next to the
  title heading changed to `alt=""` to avoid duplicate link names; blog
  cover keeps title alt; dimensions/lazy/decoding already present where
  applicable.
- External official links: 40 source links (35 unique) across 15 guides
  inventoried. **Liveness not checked tonight** (offline instruction) —
  sampled check documented as remaining work, not claimed.

## Structured data (vs visible content)
- New `src/lib/structured-data.js` builders + `validateJsonLd()` with tests
  (context, known types, no duplicate types, breadcrumb/item positions
  sequential, absolute site URLs, Article headline, WebPage URL).
- Prerendered static pages now emit `WebPage`; guides add `BreadcrumbList`;
  `/guides` index adds `ItemList` of the visible guide list; `/opportunities`
  and `/blog` prerenders add `ItemList` only when listing rows were actually
  rendered. Detail documents emit `WebPage` + `BreadcrumbList`, articles
  additionally `Article` with author (Person only when a real author is on
  the row, otherwise Organization — no invented author), publisher logo,
  dates, and a visible byline/date line matching the schema.
- Client and server now emit the same graph shapes. `FAQPage` retained only
  on /faq where the same Q&A array is visibly rendered (accordion).
  `EducationalOccupationalProgram`/`MonetaryGrant` deliberately **not**
  emitted: provider/program/amount data is not structured enough to claim
  them accurately. Organization/WebSite in the static shell parse and
  validate (test). OG image is `logo.jpg` 1024×559 (not 1200×630 — noted,
  not changed; needs a real branded asset decision).

## Data-quality validation (`src/lib/data-quality.js`, pure/offline)
- `validateOpportunity`: missing title/official URL (errors), invalid or
  credential-bearing official URL, http official URL, invalid calendar
  deadline (error), expired deadline / missing deadline+note (warnings),
  funding-label issues reused from catalog guardrail, title claiming
  "fully funded" while derived label is not Full (error — conditional/
  competitive/contribution never Fully funded), unreviewed "no fee" /
  "no IELTS" claims flagged unless a `Reviewed YYYY-MM-DD` note is present,
  formatting artifacts (mojibake, HTML entities, markdown bold, [VERIFY]/
  TODO/TBD, lorem ipsum), invalid/reserved slug.
- `validateCatalog`: duplicates by normalised official URL (utm/hash/
  trailing-slash-insensitive), normalised title+organization, and slug.
- Wired into admin bulk-import preview (per-row issues incl. in-batch
  duplicates) and the opportunity form publish gate (errors block publish,
  warnings shown; draft save unaffected). It never fetches URLs — official
  link liveness remains a separate scheduled check.

## UX / a11y (brand preserved)
- Heading hierarchy: removed h1→h3 skips (About values, Blog cards,
  OpportunityCard title, Opportunities "Filters" now h2).
- FAQ accordion: `aria-expanded`, `aria-controls`, labelled region.
- Mobile nav: `aria-controls`/menu id, Escape closes.
- Global `:focus-visible` outline (keyboard only). Skip link already existed.
- Loading state for blog grid labelled (`role="status"`); empty/error states
  already present on directory/blog/detail and left as-is.
- Contrast measured: muted-foreground on background 6.66:1, primary on
  background 8.39:1, foreground 17.3:1 (dark theme tokens) — all pass WCAG
  AA for normal text; no colour change needed.

## Performance (measured, offline build)
Before = branch build at start of phase 4; after = same `vite build` +
`build-pages`, no DB env (listing fallback path).
- CSS: **104,908 → 65,282 bytes (−39,626, −37.8%)** by stopping Tailwind
  scanning 26 `*.base44.backup.*` files and unused `components/ui`
  primitives (only button/input/label are imported; verified their classes
  remain in output).
- Largest JS chunks unchanged in nature: vendor-supabase 215.54 kB
  (gzip 55.86), BlogPostDetail 183.25 kB (gzip 57.49, lazy route,
  react-markdown), vendor-react 175.56 kB (gzip 58.03), index 101.40 kB
  (gzip 31.99). Routes already lazy-loaded; calculators lazy within Guides.
- dist total: 1,492,284 → 1,478,567 bytes (includes prerendered pages).
- Lighthouse: **not run** (not available offline in this environment) — no
  scores claimed. Font already preloaded + immutable-cached; hero image
  responsive/lazy already.

## Regression
- Tests: **139/139 → 154/154 pass** (+15 new: metadata uniqueness/length,
  canonical, sitemap lastmod/dedupe, JSON-LD validation incl. static shell,
  redirect loop-freedom, private-route robots/headers, data-quality rules).
- `npm run lint` clean, `npm run typecheck` clean, offline `vite build` +
  `node scripts/build-pages.js` succeed; prerender spot-checked (titles,
  descriptions, canonicals, single H1, JSON-LD types, word counts) for
  home, guides index, without-ielts guide, FAQ, opportunities, private, 404.

## Risks
- Tailwind content pruning: a class used only in an excluded file would now
  be missing. Mitigated by scanning all renderable dirs + the three imported
  ui primitives; visual check on preview still recommended before merge.
- `noindex, follow` on filtered URLs: if a filtered view is ever intended as
  a landing page, it needs its own route/content instead.
- Publish gate may block legacy rows with missing official URL/title —
  intended; draft saving still works.
- Article `author` column is now selected in `api/document.js`; if the column
  does not exist in prod the detail API would 503 for blog posts. Client code
  already reads `post.author` via `select('*')` and admin form writes it, so
  the column is expected — but this is a DB-verification item (below).

## Remaining / for REMAINING_WORK.md (DB + external checks skipped tonight)
1. Verify in Supabase (read-only): `blog_posts.author` and `slug` columns,
   RLS policies on main tables, slug migration/backfill status.
2. Sampled liveness check of the 35 unique guide official-source URLs and
   published opportunity `application_url`s (document status/redirects).
3. Decide sitemap policy for expired-but-published opportunities.
4. Lighthouse/PageSpeed on preview (5 templates) before claiming CWV.
5. OG image 1200×630 branded asset (current logo.jpg is 1024×559).
6. Visual regression check of CSS pruning + heading/FAQ/nav changes on the
   signed-in Vercel preview; merge order vs PR #46 still unresolved.
7. GSC/GA4 verification unchanged (access still pending).
