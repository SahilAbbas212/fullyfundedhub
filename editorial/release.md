# Release assessment · 17 December 2026

**Ready for code and editorial review. Production release remains on hold.** This review adds no live records and includes no deployment, migration, policy or grant changes.

## Compatibility

Draft PR #2 continues directly from the PR #1 review tip bc989ca, through the earlier PR #2 tip 38ae4c7. Git ancestry and the combined application were checked. Both PRs belong to the development repository. This does not establish that the production repository or Vercel is on the same revision. Keep the production history intact. Review the combined diff in a separate branch based on the current original production tip before any approved release. Do not deploy the stacked branches independently.

## Listing decisions

[Evidence by award](README.md) and [machine-readable records](awards.json) cover 41 records. Of 31 screened awards, six Bristol undergraduate awards use one application and are consolidated. The result is 26 draft listings across 15 routes. Seven listings offer assessed need-based aid. Some share a university or a portal. Two AUBG awards have regional restrictions excluding the ordinary Pakistan-only applicant. The comparison found no matching listings among the 52 visible published rows. Private duplicates are still possible.

The five new listings are Dartmouth, Williams, Swarthmore, York automatic entrance scholarships and York's distinct transfer award. York PISE also passed review. Its 2027 portal confirms the deadline and the provider states CAD 180,000 over four years. No housing or stipend breakdown is inferred. OUAC lists base and applicant-specific charges. Confirm the final total for the chosen programme. The York distinction tier normally excludes Computer Science, Cybersecurity and Engineering, with a published Ontario curriculum exception.

### Follow-up on the original eleven holds

| Provider | Result of the 17 December source recheck |
| --- | --- |
| York PISE | Screened as a monetary award. See separate nomination deadline. |
| UMY | Application window confirmed. The English rules still reference 2025. Confirm fee and current nationality rules. |
| CUHK-Shenzhen | Current dates and benefit tiers available. Application fee still unconfirmed. Review prior nationality and residence conditions. |
| Bristol, five postgraduate awards | Course profiles and 2027 scheme confirmed. General guidance warns that some programmes charge fees. Linked fee policy returned 404. Keep all five out pending course-level evidence. |
| HKUST, two awards | Rolling admission confirmed. The public selector lists Pakistan and IELTS. Language score, qualification fit and continuing award availability remain unresolved. |
| HSE | Admissions page lists the Olympiad. Registration destination returned 503 on recheck after an earlier 403. No confirmed fee or Pakistani eligibility. |

These ten holds remain excluded. The separately documented upcoming, closed and unverified leads do not enter the batch. Recheck every deadline and any login-gated form before publication. Neither authenticated submission nor selection is demonstrated by an open admissions page.

## Technical checks

- Clean npm installation with scripts disabled. React Router DOM 7.18.8 and Zod 4.6.6 are major upgrades. The full npm advisory scan returned zero known vulnerabilities after updates. This is a point-in-time dependency check. Recharts 2 remains deprecated.
- Lint, TypeScript and 14 unit tests passed. Full production build passed in an isolated checkout with the guest client. Sitemap generation included 52 opportunities and 11 posts, producing 73 URLs. No tracked production sitemap was replaced.
- Chromium guest checks passed at 320, 390, 768 and 1440 pixels. Tested homepage, directory, type, degree, funding, country, field, deadline filters, search, details, calendar link, sharing and application link. The first run timed out after clearing a filter. The repeat waited for all 52 cards between selections. The two new filter categories returned zero on current public data and were exercised with matching research records in unit tests.
- Chromium account tests passed using intercepted mutations and simulated authentication. Verified login, signup, dashboard, role guards, saved-list recovery, draft editing and simulated publication. Live auth and admin permissions still require authorised staging checks.
- Guest HEAD requests using the draft column list returned 52 published rows and zero visible drafts. Neither actual draft count nor effective row-level policies can be inferred from this. The [metadata queries](../scripts/review-access.sql) are read-only and were not run against the managed database.
- [Rehearsal and rollback evidence](import.md) covers transaction rollback, retry, restricted visibility and a near duplicate. Publication is a separate operation. Unknown constraints fail the transaction instead of silently skipping awards.

## Approval gates

1. Obtain the redacted database metadata, grants, policies and trigger inventory. Confirm draft isolation with a known staging draft and student/admin role tests. Compare against all statuses in an authorised environment.
2. Review all 26 proposed drafts and exclusions. The evidence gate closes on 24 December UTC. Renew from official sources before reuse. Run a rollback rehearsal on an isolated copy of the actual schema.
3. Obtain explicit approval before any real draft import. Separately approve production repository changes, merge, publication and Vercel release. Preserve the original project, database and history. No destructive rollback is provided.
