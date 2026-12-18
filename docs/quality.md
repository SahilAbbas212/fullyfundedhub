# Review evidence · 18 December 2026

Base commit `4426ba5` on SahilAbbas212/fullyfundedhub. This comparison uses local production builds. It measures neither production traffic nor Google rankings. No production credentials, account records or private dumps are included.

## Homepage performance

Lighthouse 12.8.2 mobile simulation in headless Chromium. Both versions served gzip responses over loopback. The same 51 public opportunity rows were replayed with 150 ms added API latency. External requests were blocked. Three paired runs alternated order, first baseline, then candidate, then baseline. No outliers were discarded.

| Measure | Base runs | Review runs | Base median | Review median |
| --- | --- | --- | ---: | ---: |
| Performance / 100 | 91, 90, 81 | 94, 77, 90 | 90 | 90 |
| Accessibility / 100 | 100, 100, 100 | 100, 100, 100 | 100 | 100 |
| SEO / 100 | 100, 100, 100 | 100, 100, 100 | 100 | 100 |
| FCP (ms) | 1940, 1966, 2049 | 1899, 2196, 1999 | 1966 | 1999 |
| LCP (ms) | 2345, 2313, 2559 | 2329, 2634, 2318 | 2345 | 2329 |
| Total blocking time (ms) | 270, 317, 544 | 183, 686, 300 | 317 | 300 |
| Layout shift | 0, 0, 0 | 0, 0, 0 | 0 | 0 |

An earlier exploratory pair scored 96 and 93. The repeat runs above used a corrected server for the web manifest. A 77 in the review build coincided with 686 ms of blocking. The spread is larger than the median change. No performance gain can be inferred. FCP was 33 ms slower at the median. Measure cold and warm visits on real devices, especially initial document latency on detail pages. These scores are for the homepage before final detail-only metadata edits. INP requires field data.

Vite reports the entry module at 16.72 → 16.94 kB gzip, excluding vendor chunks. The lazy article module grew from 38.37 to 56.38 kB gzip with Markdown table support and article notes. The new guide code and the Markdown renderer do not ship on the homepage.

## Search audit

Live GET requests returned identical HTML titles, no canonical and no raw navigation links on the sampled homepage, directory, article, listing, blog, privacy and login pages. A deliberately nonexistent URL returned 200. React already supplies metadata after rendering on many pages. The raw HTML issue is particularly relevant to link unfurlers and crawlers without JavaScript.

| Local HTML crawl | Base | Review |
| --- | ---: | ---: |
| Sitemap URLs returning 200 | 87 | 96 |
| Distinct initial titles | 1 | 96 |
| Distinct initial descriptions | 1 | 96 |
| Initial canonical tags matching sitemap | 0 | 96 |
| Missing path | 200 | 404 |

The 96 entries comprise 51 opportunities, 26 published articles, ten original static routes, six curated field guides, a guide index and two policy pages. The local test server used the application handlers with public data replay and emulated Vercel routing. It parsed JSON-LD, confirmed noindex on private routes and checked malformed and absent detail IDs. The directory, article and provider content still relies on React for full rendering. The initial document is not a complete server rendering of the article. Static prebuild files and the live Vercel sitemap are separate. Verify production build output and function packaging in a Vercel preview after authorization.

## Functional and accessibility evidence

- Lint, checked JavaScript via TypeScript, production build, 28 Node tests and dependency audit passed. npm reported zero known vulnerabilities at test time.
- Tested the 26 published article IDs at 390 px. Each displayed an individual practical note, guide and related article. Internal article links resolved against known paths. Eight tables rendered, no horizontal page overflow, one H1 per article and zero observed ad or measurement requests. Content enhancements use public article IDs and do not rewrite database records. Recheck links if an article is withdrawn or retitled.
- Before and after, checked nine common screens in dark mode at 320, 390 and 1440 px. Added five review screens. Axe WCAG 2 A, AA and 2.1 AA scans at 390 px returned zero violations in the sampled sets. The original UMY article had two H1 elements, now one. Additional light theme checks on five screens at 390 and 1440 px reported zero axe violations and no viewport overflow. No claim of complete WCAG conformance. Physical devices, assistive technology and manual keyboard journeys remain to be checked.
- Browser tests passed for the planner, comparison, tracking persistence, guest routing, signup validation, simulated student login and saves, admin guard, editorial approval and mock draft operations. The advertising control showed its locked state. Error simulation confirmed a failed contact submission preserved the form. No real messages, publications or authenticated production writes occurred.
- Tested the optional advertising SQL on a disposable PostgreSQL 16 instance without networking, using a stub administrator predicate. The initial flag was off, anonymous writes were denied, student updates affected zero rows and admin changes affected one row in each direction. Tested preference storage, refusal, missing consent adapter and the disabled measurement endpoint. No live ad request, publisher review or production SQL execution.
- An initial 37-URL provider and article link check returned 25 HTTP 200, seven redirects and five blocked responses. Replaced the UMY guide redirect with its directly tested admissions URL. Recheck Telkom admissions, its FAQ and scholarship page, Australia's research training page and Campus China manually. Automated HTTP 403/412 responses do not establish closure. No new award or eligibility claim was certified by these checks.
