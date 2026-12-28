# Content Gap Analysis

# FullyFundedHub — Content Gap Analysis + Cannibalization Map (Phase 4-B, 2026-12-28)

Inputs: overnight-2026-12-27 package (keywords.csv 299, keyword-mapping.csv 32 clusters, competitor-analysis.md 15, 3 drafts) + fresh SERP samples 2026-12-28 (see competitor-expanded.md). Volume/difficulty: **unavailable** throughout (no tool/GSC per-query export). Nothing published.

## Validation of existing 299
- **Sound:** PK/program/constraint/deadline-month clusters; P1 ordering; unavailable labelling; anti-thin rules for masters/PhD.
- **Gaps found (counts in 299):** India 0, Egypt 0, Bangladesh 2, Nigeria 2, Ghana 1, Kenya 1, Nepal 1, Indonesia-as-audience ~1 (rest destination), GPA 4, percentage 2, low-requirements 0, question-form ~0, English-alternatives beyond MOI ~2, application-prep 4, named programs beyond original 18 (Erasmus Mundus, Commonwealth, Chevening, Australia Awards, Swedish Institute, QECS, IsDB, KAUST, TaiwanICDF, Global UGRAD) ~0.
- **Structural risk:** masters/PhD (24 rows) mapped to generic `/opportunities` — cannot satisfy named-program or level intent; destination guides for ID conflated with Indonesian-audience intent.
- **Expansion:** `keywords-expanded.csv` = **135 new primary keywords, 0 exact duplicates** vs 299 (checked programmatically), P1=46 / P2=74 / P3=15, across NAT-IN/BD/ID/NG/GH/KE/EG/NP (7 each), PK-Q 8, LOW-GPA 8, ENG-ALT 12, OPEN-SEASONAL 12, FUNDING 8, INTERN-EXCHANGE 8, PREP 8, LEVEL-PROGRAM 7, DEST-NEW 8.

## Cannibalization map — one primary URL per cluster (owner wins; others link, not compete)
| Cluster | Primary URL (owner) | Must NOT create / must link instead |
|---|---|---|
| Without IELTS (all levels/nationalities) | `/guides/without-ielts` (proposed) | No per-nationality without-IELTS pages; nationality pages use `#without-ielts` section + link |
| No application fee | `/guides/no-application-fee` (existing) | Nationality `#no-fee` sections only |
| Undergraduate level | `/guides/undergraduate` | Nationality `#undergraduate` sections; program pages link up |
| Masters / PhD level | `/opportunities?level=masters|phd` canonical **until** ≥15 QA rows each, then `/guides/masters`, `/guides/phd` | No thin pillar now; nationality `#masters/#phd` sections |
| Nationality (PK/IN/BD/ID/NG/GH/KE/EG/NP) | `/guides/pakistan` (existing); `/guides/india|bangladesh|nigeria` (proposed P1 test); GH/KE/EG/NP/ID-audience test-only, section-first | ID audience ≠ `/guides/indonesia` (destination/KNB); if ID-audience built use `/guides/indonesian-students` |
| Deadlines / open now / seasonal / monthly | `/guides/deadlines` (proposed, DB-fed, one canonical) | No 12 monthly pages, no per-nationality deadline pages; filters/embeds only |
| Low GPA / percentage / low requirements | `/guides/low-gpa-scholarships` (proposed) | GPA calculator stays tool owner `/guides/gpa-calculator`; link both ways |
| MOI / English certificate / alternatives | `/guides/medium-of-instruction-certificate` (proposed) | Without-IELTS pillar links here for template; no separate Duolingo/PTE pages initially |
| Application prep / documents | `/guides/application-documents` (proposed hub) | Motivation/recommendation/CV = hub sections until demand proven |
| Funding components / remaining cost | `/guides/full-funding` + `/guides/scholarship-cost-calculator` | No stipend-amount listicle duplicating program pages; comparison table lives on full-funding |
| Internships / exchange | `/opportunities` filtered view + semantic program pages | No internship guide farm; HEC USEP section/page per prior mapping |
| Named program (Hungary, Türkiye, Brunei, QECS, Erasmus…) | Semantic program page (or existing country guide where program=country) | Nationality pages summarise + link; never full duplicate |
| Destination country | Existing country guides; new only with ≥3 QA programs | No destination page per keyword permutation |

**Rule:** if two URLs could answer a query, the cluster owner gets title/H1/table; the other gets a 2–3 row summary + internal link with descriptive anchor. Title tags must not repeat primary keyword across owners.

## Priority content gaps (build order)
1. **P1 — Currently-open Jan–Feb 2027 table** (Draft 02): Hungary/QECS/Brunei confirmed, Türkiye calendar, IsDB/KAUST [VERIFY official]. Time-critical; expires fast — needs expiry job.
2. **P1 — Low-GPA/percentage honest guide** (Draft 01): zero FFH coverage, weak sampled SERP, serves PK/IN/BD/NG/GH.
3. **P1 — MOI/English-alternatives guide+template** (Draft 03): extends prior MOI keyword; decision table.
4. **P1 — Nationality pillars IN/BD/NG** (test): only with ≥10 QA rows each + local route/time; otherwise section on deadlines page. GH/KE/EG/NP/ID: validate via GSC country data first — do not build on assumption.
5. **P1 — Semantic program pages** for Erasmus Mundus, Commonwealth, QECS, IsDB, KAUST, Australia Awards, Swedish Institute (named-program intent `/opportunities` cannot serve).
6. **P2 — Application-documents hub, funding-component comparison, internship/exchange filters.**
7. **Improve existing guides** (per 2026-12-27 audit): status table + checked date + author + fee/IELTS-type columns on pakistan/undergraduate/hungary/turkiye/south-korea; surface calculators + save/track on guide pages.

## Quality gates (apply to every draft below)
Official source per deadline/fee/funding claim or `[VERIFY]`; Expected ≠ Confirmed; closed never shown open; partial/loan/capped never "fully funded"; English rule typed; local-time conversion shown; author + checked date + change note; FAQ answers match visible table (no schema-only claims).
