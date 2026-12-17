# Draft review and release gate

Reviewed on 17 December 2026 UTC. This branch changes no app routes, settings, deployment workflows, database schema or grants. The application now displays reviewed coverage using the existing funding_amount column and keeps the two legacy funding_type values. The JSON sits outside the Vite public directory. It contains public provider research only.

## Evidence and scope

The prior review tip was bc989ca. The local working tree was clean before this branch. Earlier research was retained separately and official pages revisited. The public guest check returned 52 published records, 45 scholarships and 23 active scholarships. One scholarship detail was also read successfully. The existing Open Doors bachelor listing was excluded manually.

The offline comparison against those 52 records returned no matches for the 26 proposed listings by normalised title, provider and cycle. This is a screening result. Abbreviations, mirror URLs and hidden drafts can conceal matches. No private records were downloaded. Check all statuses and aliases before approval.

| Check | Review result |
| --- | --- |
| npm test | 14 passed, including evidence, exclusions, freshness and SQL safety |
| npm run lint and npm run typecheck | Passed |
| Production build | Passed in a separate build directory including 73 sitemap URLs |
| npm run test:accounts | Passed on local Chromium after binding preview to 127.0.0.1 port 4182. Guest redirect, signup, login rejection and success, dashboard, save denial and recovery, removal, admin guard, draft create and publish simulation. Auth and writes intercepted. |
| Isolated PostgreSQL via PGlite 0.6.3 | Trial left zero rows. First committed simulation produced 26 drafts. Repeated simulation stayed at 26. An existing award sharing an institution and application form preserved its nine siblings. A role subject to RLS was rejected before insert. |
| Live policies, triggers and constraints | Unverified. The isolated model uses UUID IDs, text arrays and date deadlines. Obtain a redacted schema and policy review before any use against a real project. |

## Offline checks

Run from repository root using Node 24. These commands do not connect to Supabase. The optional JSON input must be an array of catalog objects containing title, organization and deadline. Keep it outside source control.

```sh
node scripts/funding-review.js
node scripts/funding-review.js --compare /path/to/catalog.json
npm test
```

The generator pins the reviewed file digest and refuses use from 24 December 2026 UTC onward. Recheck dates, fees, language rules, eligibility, application endpoints, local time zones and available funds before renewing. A digest proves file identity only. Obtain fresh human approval for a revised batch.

## Rehearsal and rollback

In a disposable checkout, install the test-only dependency with `npm install --no-save --package-lock=false --ignore-scripts @electric-sql/pglite@0.6.3`. Run `node tests/integration/funding.mjs` during the validity window. The test creates in-memory databases with no connection string. Role creation and RLS simulation occur only there.

`node scripts/funding-review.js --trial-sql > trial.sql` writes a transaction ending in ROLLBACK. It performs real temporary inserts if executed. Use only on an isolated schema copy after checking triggers and outbound integrations. Inspect RETURNING rows and confirm zero net changes. The default Node dry run never executes SQL.

## Approval required

1. Confirm the original repository, deployed revision and existing Supabase project. Verify backups and the restore procedure. Review draft visibility, RLS policies, grants, constraints, field lengths, unique indexes, generated columns and triggers. Check for non-transactional side effects. Keep RLS enabled. Do not change permissions for this script.
2. Compare again with the complete catalog using existing authorised visibility. Stop if visibility is incomplete. The SQL refuses an RLS-filtered session. Do not grant elevated access to satisfy this check. An identical provider-qualified title matches, as does the award title with matching provider and cycle. Unversioned names require the same deadline. A common portal or university alone never suppresses a candidate. Unexpected database uniqueness conflicts abort the transaction. An unexpected skip requires manual review.
3. Only with separate explicit database approval, generate the draft transaction with `node scripts/funding-review.js --draft-sql REVIEWED_SHA256` using the approved digest. Compare with the trial. The final statement changes to COMMIT. The generator never runs SQL. Use a single transactional session with stop-on-error. The short table lock can block writers. Schedule accordingly.
4. For interactive rollback, execute through RETURNING without the final COMMIT in a transaction-aware client. Issue ROLLBACK on any discrepancy or error. Otherwise commit only after approval. Save inserted IDs and returned statuses in the private change record. There is no post-commit deletion command. After commit, retain unpublished drafts and request separate approval for any corrective operation. Never restore over unrelated records.
5. Independently confirm drafts are invisible to guests. Recheck provider links, donor restrictions and aid dates before any later publication. No publishing, production deployment or branch merge is authorised by this review.
