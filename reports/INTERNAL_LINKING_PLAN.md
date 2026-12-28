# Internal Linking Plan
- Homepage -> category/country/degree guides -> individual opportunities -> related guides/calculators -> application preparation.
- Prerendered listing links on /opportunities and /blog (build-time, env-gated with safe fallback); footer policy links in initial HTML; visible breadcrumbs + BreadcrumbList schema.
- Detail pages link slug canonicals; Guides/Planner internal links use slug paths (UUID fallback preserved).
- One primary URL per keyword cluster (see CONTENT_GAP_ANALYSIS.md cannibalization map); natural anchors, avoid excessive exact-match.
- Remaining: contextual guide<->opportunity links at scale once slug backfill is approved; orphan re-crawl after merge.
