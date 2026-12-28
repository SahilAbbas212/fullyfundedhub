# GEO/AEO Strategy

# GEO/AEO — Documented Evidence Only (Phase 4-B, 2026-12-28)

**Rule for this file:** only claims traceable to Google documentation as reported in sampled secondary sources on 2026-12-28 are stated as documented. Anything else is labelled Inference/Unverified. No speculative AI-file claims.

## What is documented (via sampled sources citing Google Search Central)
Sources sampled 2026-12-28: roughworks.ca, spurlockstudios.com, airankaudit.com, searchlab.nl — all summarising Google Search Central AI-features / generative-AI optimisation guides. **Coordinator should verify directly on developers.google.com/search before implementing** — this file does not substitute for the primary docs.

1. **No special AI markup/files required.** Google: "There are no additional requirements to appear in AI Overviews or AI Mode, nor other special optimizations necessary… You don't need to create new machine readable files, AI text files, or markup… no special schema.org structured data." → **Do not build llms.txt / AI text files as an SEO tactic for Google.** (Other AI crawlers' use of such files: Unverified here; no claim made.)
2. **Eligibility floor = ordinary SEO:** indexed + snippet-eligible (+, per Dec 2026 guide as reported, inclusion under Search Console generative-AI control, default on). → Fix indexing/snippet eligibility (UUID/thin guides) before any GEO work.
3. **FAQ rich results retired:** stopped appearing 7 May 2026 (reported); FAQPage markup remains valid schema but buys no rich result and is not an AI-Overview requirement. → Keep visible Q&A content (extractable answers); FAQ JSON-LD optional, must match visible text.
4. **Structured data = hygiene, not ticket:** Article/Organization/Person/BreadcrumbList matching visible content; JSON-LD recommended format; markup must describe visible information. HowTo not in rich-result gallery (reported).
5. **Measurement exists:** Search Console Generative AI performance report (clicks/CTR reported from 1 Dec 2026). → Use it once GSC access lands; do not invent AI-visibility metrics before then.

## Inference (labelled, not documented fact)
- Pages with a direct answer in first 2–3 lines, a status/comparison table, named official citations, checked date, and confirmed-vs-expected labelling are more extractable/citable by answer engines and more useful to humans. This is consistent with sampled competitor structures (Interscholar/EduIQ/ScholarshipAuditor tables) but **no citation-rate claim is made** — FFH has no AI-citation measurement yet.
- Question-form H2s matching real queries (PK-Q / LOW-GPA / ENG-ALT clusters in keywords-expanded.csv) serve both featured-snippet-style extraction and human scanning.

## FFH implementation checklist (no speculative items)
- [ ] Every guide/program page: 40–60 word direct answer up top; status table; official-source links; checked date + author; Confirmed/Expected/Closed per row.
- [ ] Visible FAQ (5–8 Qs) answering the cluster's question keywords; answers identical in substance to table.
- [ ] Article + Organization + BreadcrumbList JSON-LD matching visible text; author Person where byline exists.
- [ ] Internal links: cluster owner ↔ program pages ↔ deadlines (see cannibalization map in content-gap.md).
- [ ] No llms.txt/AI-file project, no FAQ-schema-for-rankings project, no "AI optimisation" retainer — reallocate to verification/expiry.
- [ ] Measure: GSC Generative AI report + per-query export once access granted; baseline before claiming GEO impact.
