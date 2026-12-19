# Weekly SEO remediation policy

The Monday 08:15 PKT audit is **read-only**. Findings must be classified before any correction. No scheduled job has permission to change published content, database records, or deploy production.

## Safe correction workflow

1. **Detect:** Record URL, finding code, evidence, timestamp and scan scope.
2. **Verify:** Re-fetch the affected page and confirm the finding still exists. Do not treat a transient HTTP failure as a broken link.
3. **Propose:** Prepare an exact, reversible diff with original values and a reason.
4. **Review:** A human approves editorial changes, provider facts, redirects, canonical strategy, or publication status. Never guess scholarship eligibility, deadlines, fees or funding.
5. **Test:** Run automated checks on the proposed branch and inspect preview HTML, links and metadata.
6. **Release:** Merge and deploy only after approval and successful checks; keep rollback available.
7. **Re-audit:** Confirm the issue is fixed and record the outcome. If validation fails, revert.

## Fix eligibility

| Finding | Handling |
| --- | --- |
| Missing title / meta description | Draft from verified page content; review before publication. |
| Missing canonical | Compare expected public URL and redirects; code PR, tests and approval. |
| Broken internal link | Verify intended destination; repair through reviewable PR or approved content edit. |
| HTTP 5xx | Investigate logs, retry, do not automatically rewrite links. |
| Noindex | Determine intentional vs accidental before change. |
| Duplicate or long titles | Editorial review; no automatic title rewriting. |
| Missing official source | Verify provider's official URL; human approval. |
| Expired scholarship | Verify provider's current intake; review before archive/update. |

## Not implemented yet

This PR only schedules and stores weekly public-page audit artifacts. It does **not** implement automatic fix proposals, database writes, auto-PR generation, approvals in the admin dashboard, notifications, Search Console integration, or post-deployment validation. Those require a separate tested implementation. Never describe this read-only monitor as self-healing.
