# FullyFundedHub

**A student-built scholarship directory and application planner for international applicants.**

[Live platform](https://fullyfundedhub.com/) · [Explore opportunities](https://fullyfundedhub.com/opportunities) · [Open the planner](https://fullyfundedhub.com/planner) · [Read the student journal](https://fullyfundedhub.com/blog)

![FullyFundedHub desktop view with scholarship search, funding filters and an illustrated globe](docs/screenshots/home.webp)

A tuition waiver and a living stipend solve different problems. FullyFundedHub helps students compare those details, check the provider’s original notice and track deadlines across programs. It also gives editors a way to investigate changes without letting an automated scan publish an award.

**Review branch.** The screenshots show a local production build using published catalog content. The guides, article additions, search infrastructure and advertising controls are proposed changes. Advertising and optional measurement are off. The live site may differ.

## Try the student journey

1. Search the [directory](https://fullyfundedhub.com/opportunities) by country, degree or subject. Compare tuition coverage with living support.
2. Read eligibility and follow the official link. A match is a shortlist suggestion. The provider decides eligibility.
3. Compare options in the [planner](https://fullyfundedhub.com/planner), change the application stage and export deadlines to a calendar. Local plans stay on the device. Account saves use the database.

<table>
<tr><td width="71%"><img src="docs/screenshots/directory.webp" alt="Desktop funding directory with searchable results and active filters"></td><td><img src="docs/screenshots/mobile.webp" alt="Mobile scholarship planner showing comparison and tracking controls"></td></tr>
<tr><td>Directory and filters</td><td>Mobile planning</td></tr>
</table>

![Scholarship field guides for different country, program and budget decisions](docs/screenshots/guides.webp)

## Engineering highlights

| Problem | Implementation | Trade-off |
| --- | --- | --- |
| Deadlines cross time zones | Calendar-day comparisons and calendar export in [deadline utilities](src/lib/deadlines.js) | Applicants still need the provider’s exact closing time |
| A university offers multiple awards through one portal | [Review logic](scripts/editorial.js) separates shared links from title and provider matches | Editors resolve ambiguous program names |
| A successful HTTP response can still contain a changed award | [Source monitor](scripts/watch-sources.py) fingerprints visible content and records changes | Dynamic sites and blocked sources need manual review |
| An untrusted client can hide or alter interface controls | PostgreSQL permissions, row policies and restricted functions enforce access | Local UI tests need separate database permission tests |
| Shared SPA metadata hides page identity | Static entries for evergreen pages and a published-only [document handler](api/document.js) for changing content | Direct detail requests incur a database lookup before React loads |

## Architecture

~~~mermaid
flowchart LR
  Student[Student browser] --> CDN[Vercel static assets]
  Student --> React[React Router and TanStack Query]
  React --> Auth[Supabase Auth]
  React --> API[Supabase Data API]
  API --> DB[(PostgreSQL and RLS)]
  Robot[Search crawler] --> Pages[Static pages and Vercel functions]
  Pages -->|Published rows only| API
  Providers[Reviewed provider URLs] --> Monitor[GitHub Actions]
  Monitor -->|Restricted ingest| DB
  Editor[Administrator] --> Desk[Editorial dashboard]
  Desk -->|Decide with authenticated identity| API
  Desk -->|Separate manual listing edit| API
~~~

**Client.** React, JavaScript with TypeScript checks, Vite, React Router, TanStack Query, Tailwind CSS and Lucide. Route chunks keep the planner, administration and Markdown renderer out of the initial homepage bundle.

**Services.** Supabase Auth and PostgreSQL, Vercel static hosting and Node functions, Python with Beautiful Soup for source monitoring, GitHub Actions for testing and scheduling. No database administrator credential belongs in the browser.

### Database model

~~~mermaid
erDiagram
    AUTH_USERS ||--o| PROFILES : creates
    AUTH_USERS ||--o{ SAVED_OPPORTUNITIES : owns
    OPPORTUNITIES ||--o{ SAVED_OPPORTUNITIES : referenced_by
    EDITORIAL_RUNS ||--o{ EDITORIAL_QUEUE : opens
    EDITORIAL_QUEUE ||--o| EDITORIAL_DECISIONS : receives
    EDITORIAL_RUNS {
      bigint run_id PK
      jsonb stats
      jsonb history
    }
    EDITORIAL_QUEUE {
      bigint finding PK
      text fingerprint
      jsonb evidence
      bigint opened FK
      bigint latest FK
    }
    EDITORIAL_DECISIONS {
      bigint finding PK
      uuid actor
      text decision
      text reason
    }
~~~

This diagram shows selected relationships. Blog posts, opportunity submissions, contact messages and newsletter sign-ups are separate resources. Public reads filter on publication state. Deleting an opportunity cascades to its saves, so editorial expiry review favors inactivation. The review branch includes an optional, uninstalled advertising control.

### Verification and publication

~~~mermaid
flowchart TD
  Scan[Daily scan at 05:25 UTC] --> Check[Links, text changes, dates and duplicates]
  Check --> Queue[Private review queue]
  Check --> SEO[Live sitemap and SEO checks]
  SEO -->|Failure| Issue[Maintainer alert]
  Queue --> Human[Check current provider evidence]
  Human -->|Uncertain| Hold[Hold or dismiss]
  Human -->|Supported| Record[Record decision and reason]
  Record --> Draft[Editor prepares or revises a draft]
  Draft -->|Explicit human action| Publish[Published listing]
  Publish --> Map[Cached public sitemap]
~~~

A reviewer checks the application cycle, nationality and degree restrictions, fees, language conditions, exclusions, provider link and deadline. A scan timestamp is never used as the last human verification date. Repeated observations retain decisions. A recurrence after disappearance receives a new review. The decision log is not a universal audit of direct database edits.

Read the [editorial runbook](editorial/operations.md), [queue migration](editorial/queue.sql) and [access review](docs/access-review.md).

## Reproducible development

Use Node.js 24, npm and a **non-production** Supabase project with compatible tables, policies and Auth. The repository includes incremental SQL, not a complete database bootstrap. The application can write to its configured project through account and form actions.

~~~bash
git clone https://github.com/SahilAbbas212/fullyfundedhub.git
cd fullyfundedhub
npm ci
npm run dev
~~~

Set the project URL and **publishable** client key in an ignored local environment file or the process environment. Use the names `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Build scripts need them too. Never use a service role key. Keep automation credentials outside Vite, logs and screenshots.

~~~bash
npm run lint
npm run typecheck
npm test
npm run build
npm run preview -- --port 4182
~~~

In a second terminal with Chromium available, run `npm run test:accounts`. This browser suite reads a public listing and intercepts account writes. The static preview does not emulate all Vercel functions or rewrite rules. Use the [quality report](docs/quality.md) for the test scope and limitations.

## Measured results

In three mobile Lighthouse simulations per build, the homepage median stayed at **90 performance, 100 accessibility and 100 SEO**. Median LCP moved from 2.35 s to 2.33 s with zero measured layout shift. The slowest review run scored 77. These are local measurements with a replayed public catalog. See the [full results and limitations](docs/quality.md).

The review crawl returned 96 unique initial page titles and 96 matching canonicals. The base build returned one shared initial title and no initial canonical across 87 public URLs. All 26 published articles received individual reading notes. The review passed 28 Node tests.

## Delivery and evidence

- [Catalog checks](.github/workflows/catalog.yml) runs lint, type checks, Node tests, a Vite bundle check and disposable PostgreSQL permission tests. No production credentials are required for the catalog CI job.
- [Editorial watch](.github/workflows/editorial.yml) separates branch rehearsal from production delivery. [Recorded production run](https://github.com/SahilAbbas212/fullyfundedhub/actions/runs/50218877541) was manually dispatched. Its findings are observations, not scholarship counts.
- The connected Vercel project builds from GitHub. A branch push may create a preview. Main changes can deploy automatically. Keep database migrations separate from web rollouts and preserve the previous deployment for rollback.
- [Performance and accessibility evidence](docs/quality.md) · [Search and revenue safeguards](docs/search-and-revenue.md) · [Student planner design](docs/planner.md)

## Roadmap

1. Compare field performance for direct detail visits and client navigation after an authorized release.
2. Confirm Search Console coverage and resolve stale article references with the original providers.
3. Add reproducible staging fixtures for authenticated flows and test with keyboard and screen-reader users.
4. Evaluate sponsorship only after owner approval, consent testing and independent editorial review. Search, planning and official links remain free.

Please report broken notices through [Contact](https://fullyfundedhub.com/contact). Include a public source and the affected page. Never post identity documents or credentials in a public issue.
