# Scholarship operations

The daily Editorial watch runs at 05:25 UTC. It reads all published opportunities and posts, then compares deadlines, normalized titles and providers, shared application URLs, search metadata and the site's sitemap. It scans only the reviewed URLs in awards.json and links.json. It does not follow redirects or fetch discovered links. New same-host links are suggestions, never application records. No service role key is needed.

## Review workflow

1. Open **Admin → Editorial**. Check the scan time. An overdue notice after 36 hours means you should check Actions. The metrics reflect the selected scan. Pending and All show current decisions on findings present at that scan. Audit shows the latest 200 decisions across all scans. Older data remains in Supabase.
2. Prioritize expired dates, changed content, inaccessible sources and missing links. Expired means a recorded date before today UTC. Confirm timezone, extensions and new rounds on the provider's website before using Listings to mark a record inactive. Bulk expiry rechecks published status and the original deadline. Never delete prior records to resolve a duplicate.
3. Verify the intake, application status, nationality rules, degrees, fees, language requirements, coverage, exclusions and official application URL. Record the evidence URL, date and reasoning. Text hashes detect change but cannot verify factual accuracy. Date snippets may concern a different award. Monthly reviews renew even for unchanged sources.
4. Check both published and unpublished listings in Listings before adding a new draft. Matching titles with the same provider suggest duplicates. A shared portal alone is inconclusive. Review the same institution's distinct awards individually.
5. Approval records an immutable editorial decision only. Create drafts manually. Use a separate, deliberate publishing step. Dismiss unrelated leads. Changed evidence or a recurrence after absence opens fresh review. Source baselines require a reviewed Git change to source-hashes.json after official confirmation.
6. For a new monitored page, review the exact public HTTPS URL in links.json by PR. Exclude secrets, user identifiers, tracking links and private endpoints. Review provider access policies. The crawler caps response size and spaces requests per host. Treat external text as untrusted.

## Activation after owner approval

- Confirm the original Supabase project, backup and GitHub repository. Run queue.sql once as database owner after approval. It creates only new objects. No existing content grants, policies or accounts are changed.
- Generate a private random token locally with at least 32 random bytes encoded as hex. Store only the token as GitHub Actions secret EDITORIAL_TOKEN. Compute SHA-256 of the exact hex text locally without a newline. Never paste the token into SQL or chat. As owner insert only its hash with the following statement, replacing the placeholder.

```sql
insert into ffh_editorial.config(singleton,digest)
values(true,decode('<64 hexadecimal digest characters>','hex'))
on conflict(singleton) do update set digest=excluded.digest;
```

- Verify Actions variables VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY and the equivalent Vercel server environment. Use only a publishable key. Keep EDITORIAL_ENABLED unset while checking the dry run. Automated delivery requires a main-branch run, the explicit variable EDITORIAL_ENABLED=true and a matching header token. Protect main and workflow edits. The ingest function accepts observations only. Actor identity for decisions comes from auth.uid() and is checked by is_admin().
- After approved deployment check /sitemap.xml for XML, public IDs and no drafts. The Vercel URL caches for 15 minutes plus up to five minutes of background refresh. Temporary query failures return 503. The build snapshot is separate. Allow cache refresh before retrying a sitemap discrepancy.
- Enable delivery only after approved end-to-end testing with a disposable staging project or a supervised first run. Use Run workflow on main. Confirm the scan appears for administrators only, reject an unauthorized request, then check a second scan preserves decisions. A retry of the same run number is a no-op. Start a fresh run for new evidence.
- GitHub Issues must be enabled with workflow issue write permission for alerts. Failures open or update one generic issue linked to Actions. Native failure notifications are the fallback. Close the issue after recovery. Artifacts last seven days and contain public-source observations only. No private decisions are exported. No automatic database pruning. Monitor database usage monthly, particularly source history.
- To stop ingestion disable Editorial watch and unset EDITORIAL_ENABLED. Rotate the token and replace the stored hash to revoke prior access. Restore the prior Vercel deployment if necessary. Leave the audit tables intact. These steps do not roll back manual publication decisions.

## Tests and scope

Run npm test, npm run typecheck, npm run lint and npm run build. Run npm run test:accounts against the local preview on port 4182 with Chromium installed. Only the initial public read uses the real catalog. Browser sessions and writes are intercepted. Catalog checks runs tests/editorial-local.sql inside an isolated PostgreSQL container with stub identity functions. Never run this fixture on Supabase.

The audit trail covers scans and editorial decisions, not arbitrary direct changes in Supabase. The rolling queue supports up to 900 findings per run and rejects oversized batches rather than truncating. The source registry requires review for additions. Provider blocks, redirects and script-rendered pages need manual inspection. No public page loads the queue.
