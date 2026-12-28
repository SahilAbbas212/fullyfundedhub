# Deployment Checklist (requires explicit approval at each gate)
1. Review PR #47 + signed-in Vercel preview; decide merge order vs PR #46 (5 overlapping files).
2. Visual check CSS pruning + listing-link prerender on preview (Supabase env present there).
3. Lighthouse mobile/desktop on preview; fix critical regressions only.
4. Merge to main (approval) -> production deploy -> verify canonicals, robots, sitemap, headers, redirects, noindex on private routes.
5. Slug DB migration + backfill (separate approval, backup first, docs/slug-migration.md); submit updated sitemap in Search Console.
6. Confirm RLS policies + blog slug/author columns read-only in Supabase.
7. Monitor Search Console indexing/queries for 2-4 weeks before AdSense application decision.
