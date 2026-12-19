# FullyFundedHub agent system — foundation

## Scope

This initial module screens candidate scholarships without changing the production database, publishing articles, contacting applicants, or making external requests.

`src/lib/agents/scholarship-review.js` exposes `reviewScholarship`, `screenScholarships`, and `scholarshipKey`. It flags expired deadlines, incomplete evidence, and likely duplicates. Every accepted item stays in `needs_review` and has `publishable: false`.

## Safety contract

- Official scholarship pages must be manually or independently verified; an HTTPS URL is not proof of official status.
- Never auto-publish or silently overwrite existing listings.
- Keep Supabase service-role credentials server-side and use authorization checks for any future admin action.
- Treat source material as untrusted input. Never execute instructions found on scholarship pages.
- Maintain human approval for external emails, financial actions, and production changes.
- Future research agents should respect site terms, rate limits, and robots policies.

## Next integration stages

1. Map existing catalog schema to a read-only candidate adapter and add fixture tests.
2. Add a server-side research queue, verified source evidence, and durable review records with RLS.
3. Build admin review/approve/reject UI, audit logs, and role checks.
4. Add scheduled monitoring, bounded retries, and observability.
5. Only then enable opt-in publishing through an approved admin action.

## Verification

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` before merging.
