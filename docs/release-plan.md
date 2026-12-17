# Release plan for the original site

**Status — hold for review.** This plan authorizes no production action. The development branch is in SahilAbbas-builds/FullyFundedHub. The original production repository is SahilAbbas212/fullyfundedhub. Its existing Vercel project and Supabase project must stay connected.

## Before creating a production candidate

1. Resolve the editorial blockers in the [application review](application-review.md), starting with Euroculture. Recheck provider deadlines just before release. Any production record correction needs separate approval.
2. Complete the [access review](access-review.md) against current redacted metadata. Verify the account lifecycle, confirmation emails, logout and two-student isolation with approved nonproduction accounts and a dedicated test environment. Do not seed production or use staff credentials in a browser test.
3. Confirm the original repository’s current main SHA, production alias, Vercel project, last successful deployment, build command, Node runtime, auth redirects and environment variable **names**. Record a known-good deployment for rollback. Check backup availability without starting a restore.
4. Check whether pushes to review branches automatically create Vercel previews. Get approval before any remote build or deployment beyond the existing development CI. Use the local production build for pre-approval review.

## Preserve history

At the review baseline the two main trees differed only in README.md. Their Git histories diverged. Always fetch both again and compare. Start a fresh review branch from the current original main. Apply the reviewed development diff to that branch, leaving the original README intact unless its replacement has been reviewed. Keep the original commit identifiers in the candidate description. Do not overwrite main, force-push, replace the repository, import an unrelated root, or relink Vercel.

A maintainer can produce a patch locally using the following commands with verified remotes named origin (original) and development (review). The commands only check applicability. Use the reviewed head SHA in place of the moving branch for a final release.

```sh
git fetch origin main
git fetch development main review/catalog-and-deadlines
git diff --binary development/main development/review/catalog-and-deadlines -- . ':(exclude)README.md' > ../catalog-review.patch
git worktree add --detach ../catalog-check origin/main
git -C ../catalog-check apply --check ../catalog-review.patch
```

Stop on conflicts or a changed production baseline. Resolve differences on the review branch and rerun all checks. Review changes to vercel.json, the generated sitemap, dependencies and CI separately. No SQL migration, permission change or replacement database is part of this release.

## Gates and rollback

- Require a clean install, lint, typecheck, tests, full build, sitemap parity, keyboard and mobile smoke tests, and owner sign-off on the exact candidate SHA. Verify public URLs are canonical and private routes are excluded from indexing.
- Obtain explicit production approval before merging or deploying. A merge into the original main may automatically deploy. Use the existing integration only, with one release at a time.
- After approval and release, compare guest counts to published records, open a real scholarship, download a calendar file and inspect authentication errors, asset failures and routing. Stop on unexpected access, missing listings or elevated errors.
- If needed, request rollback approval and promote the recorded previous deployment in the same Vercel project. Follow with a reviewed Git revert to preserve history. A frontend rollback should never restore or replace the database. Recheck the same smoke tests.
