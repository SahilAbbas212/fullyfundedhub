# Provider review · 20 December 2026

This supersedes the initial DRY-RUN report for the same editorial run 7. The daily and weekly schedules have not changed. Nothing has been activated.

## Decision

Two HKUST awards passed the policy checks for 2027/28 international qualifications. Both share the [official admission portal](https://join.hkust.edu.hk/apply) and the [rolling round](https://join.hkust.edu.hk/admissions/international-qualifications/application-procedures) through June 30, 2027. HKD 600 is the admission fee. There is no separate scholarship application. The [international requirements selector](https://join.hkust.edu.hk/admissions/international-qualifications) lists Pakistan HSSC and provides 935/1100 or 85% as a competitiveness reference. IELTS Academic 6.0 overall is one accepted English route. Programme and qualification conditions still apply.

- [Olympiad medalists](https://join.hkust.edu.hk/scholarship-scheme-for-international/asian-olympiad-medalists) · Selected international gold and silver medalists and specified Asian gold medalists receive full tuition. International gold adds HKD 65,000 annually and Asian gold HKD 30,000 before any discretionary top-up. School or programme nomination is necessary. No housing guarantee.
- [Other qualifications](https://join.hkust.edu.hk/university-admissions-scholarship-for-other-qualifications-holders) · Merit assessment. Awards may be one-off or renewable, partial or full tuition. The top package adds HKD 65,000 annually subject to satisfactory performance. No guaranteed amount.

The 116 undecided findings produced two verified records, one Chinese-language duplicate and 113 holds. An existing decision was preserved. The holds include 22 inaccessible or unsupported responses, 14 similarity flags, three shared links, five specific policy holds and 69 requiring more evidence. Five holds cover Bristol research and Wong bursary fee clarification, an ambiguous India Excellence cutoff, the unreachable Kochi portal and Constructor's tuition deferral. All 51 catalog rows were included. No actual draft rows existed, so draft collision tests used isolated data.

## Evidence and limits

- Two independent fetches of 21 supporting pages matched the reviewed visible text, including the two fixed admissions selectors. Changed content on any required page forced a hold. All tested pending, draft, inactive and published collisions were blocked.
- Disposable PGlite replay rejected changed fees. The two real projected inserts reached the sitemap renderer, retry returned the same IDs and rollback restored the original projected catalog. A disposable PostgreSQL 16 and PostgREST 12 stack on an isolated network also handled all 117 findings, denied anonymous snapshot and student controls, accepted local admin JWT controls and the worker header, and inserted exactly two records with the switch enabled. The simulated Saturday slot and test identities were local. No real account, hosted RLS session, production write, Vercel cache expiry or real weekly trigger was used.
- 27 Python checks, isolated database suite, 95 existing application tests, lint, TypeScript, panel-enabled Vite build and static route generation passed. This is a small positive sample from one university. It does not establish a general accuracy rate.
- For a controlled release, review the migration and two projections separately, check active production protections again, and start with publishing off. Run a real permission and audit-only smoke check before authorizing the two-record batch. The owner authorization expires in at most 14 days. Use a cap of two only for this approved scope. Stop if the queue, evidence or authorization has changed. All other sources remain in review.
