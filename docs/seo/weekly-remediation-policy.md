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

## Owner-facing weekly action report

Every finding must be grouped into one of three sections:

1. **Automatically safe to correct** — deterministic, verified, reversible changes only, with tests and a complete change log. Do not auto-deploy before the correction engine and rollback validation are implemented.
2. **Needs approval** — SEO titles, descriptions with editorial judgment, redirects, canonicals, robots directives, and any content or scholarship facts. Provide an exact proposed diff and approve/reject choice.
3. **Owner action required** — inaccessible provider pages, Google Search Console permissions, third-party performance issues, and ambiguous facts. Include URL, severity, why it matters, precise instructions, and verification steps.

## Google Search quality checklist

- Crawlability, sitemap coverage, robots directives, indexing/canonical consistency, redirects, 404/5xx and HTTPS.
- Unique helpful titles and descriptions, accurate on-page headings, structured data where valid, and relevant internal links.
- Mobile usability, Core Web Vitals, performance, image alt text, accessibility, and security.
- Published scholarship freshness, source credibility, author transparency, original editorial value, and no fabricated deadlines or funding.
- Search Console indexing, queries, clicks, impressions, CTR, and page-level trends when authorized data is available.

**Scope limitation:** Current scheduled scanner only checks HTTP status, HTML titles, canonicals and noindex for up to 120 sitemap URLs. All other checks above are a roadmap, not existing capabilities. Search ranking cannot be guaranteed.
