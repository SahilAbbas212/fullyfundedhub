# Designing a scholarship shortlist

This review branch addresses a common student decision. Which scholarships fit my studies, what would I still have to pay and when should I act? The planner is available at `/planner` in a local build. It does not require an account.

## Try it

1. Choose a degree, enter a subject such as computer science and choose a destination. Check which preferences appear on each card.
2. Compare up to three programs. Review coverage, deadlines and eligibility side by side. On a small screen, scroll the comparison table horizontally.
3. Open a listing, check the provider's requirements and mark the application Preparing. Return to Track after reloading. Export a calendar event and inspect the date before importing it. Choose Not tracked to remove the local entry.

## Architecture and tradeoffs

- **Catalog** — React Query reads the published Supabase catalog through the existing paginated client. The planner reuses that cache. Signed-in students can filter by their saved records. The planner adds no database writes or new schema.
- **Ranking** — [Matching rules](../src/lib/planner.js) put degree conflicts last and score degree (4), subject keywords (3), destination (2) and funding (1). Earlier deadlines break ties. A linked listing can be pinned. Keywords can miss synonyms or match incidental text. Missing dates require manual checks. The checklist supports self-assessment. Nationality, language, finances and admission decisions remain with the provider.
- **Privacy** — [Workspace](../src/pages/Planner.jsx) stores only listing IDs and stages under a browser key scoped to the account or guest. Other users of that browser profile can inspect storage. Logging out does not erase it. Clear entries on shared computers. Preferences and comparisons reset on leaving. No student data goes to a matching service.
- **Deadlines** — Considering and Preparing show reminders in the final 14 calendar days. Imported calendars can display a one-day alert for dates more than a day away. Clients may ignore alarms. Dates follow local calendar days. Verify closing times with the provider. No background notifications or automatic calendar updates.
- **Interface** — The route loads on demand. The home illustration uses a local SVG based on Natural Earth public-domain geography via world-atlas. Navigation supports keyboard skipping and motion preferences. Personal planning screens request no indexing.

## Reproduce the checks

Use Node 24 and the [operations guide](operations.md) to configure a public URL and publishable key. Run npm ci, npm run lint, npm run typecheck, npm test and npm run build. Start the built preview on 127.0.0.1 port 4182. With Chromium installed run `node tests/browser/planner.mjs` and `npm run test:accounts`. Account tests simulate API responses. Test real authentication separately in authorized staging.

## Editorial automation

Run `python3 scripts/watch-sources.py` with beautifulsoup4 4.14.3 and `node scripts/monitor-catalog.js` for JSON reports. The first scans reviewed URLs, rejects redirects, compares normalized text and collects same-host links for human review. The second checks published dates and compares the historical proposal set even after its approval window closes. Neither writes to Supabase.

The Editorial watch workflow runs Monday and Thursday on the default branch once approved and merged. The optional public catalog step requires both public Vite variables as repository variables. No privileged secrets. Review artifact reports within seven days. A successful run means the report was generated. Investigate changed, unavailable and manual sources, renew old evidence, and review every candidate before updating any digest. No automatic publication.

## Release order

Review catalog #1, editorial safeguards #2 and planner #3 as a stack. Follow the [original repository release plan](release-plan.md) using the final reviewed head for the combined patch. Keep the original README and port documentation deliberately. Recheck current heads, staging authentication and the [publication gates](publication-review.md). Obtain separate approvals for code merge, deployment and any data operation. Reverting planner code leaves the existing database untouched.
