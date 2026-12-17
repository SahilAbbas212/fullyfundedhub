# Catalog operations

## Read-only checks

Run `npm run check:catalog` with the same publishable environment used for the website. The command fetches published listings in pages and checks one scholarship detail. It prints aggregate counts and never writes records, follows application links or prints credentials.

- A failed request or a catalog without published scholarships exits nonzero. Confirm the project is running, then check the URL, public key, service status and policies.
- If there are published rows but no active ones, review deadlines. A missing date counts as open. The date of closing is inclusive in the visitor’s local calendar. The seven-day filter includes today and six more days.
- Invalid links require editorial review. A well-formed URL does not establish that applications are open.
- For a permissions investigation, an authorized administrator can run [the read-only SQL check](../scripts/check-public-opportunities.sql). Verify that anonymous visibility matches intended published rows and excludes nonpublic records. Check column grants separately. Never disable RLS to fix an empty result.

## Verification before release

1. Run `npm ci`, `npm test` and `npm run check:catalog`. The tests need no credentials.
2. Run `npm run build`. Review the sitemap counts in the log. A failed fetch preserves the previous XML file. Confirm freshness before release. Published records are enumerated in stable pages, including archived deadlines.
3. Run `npm run preview`. Check the public homepage totals, a real scholarship, calendar import, a filtered URL and mobile navigation. Verify provider time zones independently. Calendar exports are snapshots and do not update after download.
4. Confirm retry, empty and missing-detail states. Test saved listings and admin workflows only with approved test accounts. Run `npm run lint` and `npm run typecheck` for the active application. Archived Base44 copies stay in history and are excluded from these checks.
5. Require explicit approval for production deployment. Never change the production project, DNS, Vercel connection or database as part of a routine build.

## Contributor notes

The active backend is Supabase. Historical Base44 files are migration references. The client must never be the authority on publication or staff privileges. Review RLS independently of UI checks. Report security issues privately to the maintainer with redacted steps and no keys, user data or raw database dumps.
