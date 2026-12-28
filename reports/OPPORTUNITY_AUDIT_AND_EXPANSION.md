# Worker D — Opportunity audit summary (2026-12-28)

Public data only: live sitemap + 52 public opportunity pages fetched 28 Dec 2026,
official provider pages fetched/searched the same day. No DB access, no import,
no publish, no contact, no spend.

## Exact counts

| Metric | Count |
|---|---:|
| Discovered (sitemap `/opportunities/<uuid>`) | **52** |
| Reviewed (every discovered listing) | **52** |
| Officially verified (deadline + status confirmed on official source) | **49** |
| Partially verified (deadline confirmed; funding components not on official host page) | **2** (Amgen Tokyo, Amgen Kyoto) |
| Unverified (no 2027-specific official call found) | **1** (Türkiye Scholarships — annual window only) |
| Classification: open | **50** |
| Classification: upcoming | **1** (Türkiye) |
| Classification: closed/expired | **1** (EMMIR scholarship round, closed 20 Dec 2026) |
| Corrections proposed (`corrections.json` records) | **27** |
| Expired still presented as open | **1** (EMMIR) |
| Exact duplicates (title+org / URL identity) | **0** |
| Remaining unreviewed | **0** |

49 + 2 + 1 = 52; 50 + 1 + 1 = 52. Per-listing detail: `audit-checklist.csv`
(title, URL, deadline, funding label vs components, fee claim, IELTS/English
claim, official link, classification, evidence URL, issues).

## Critical findings (fix first)

1. **Euroculture deadline wrong by a month** — FFH 2027-02-15; official Erasmus
   Mundus scholarship deadline **15 Jan 2027**. Applicants trusting FFH would miss it.
2. **EMMIR expired** — scholarship/non-fee-paying deadline 20 Dec 2026 passed;
   official notice 21 Dec 2026 confirms closure. Still listed as open.
3. **META4.0 "Fully funded" is false** — consortium scholarships cover
   participation costs only; no living support on official portal.
4. **Cambridge Judge route misleading** — direct PhD only for CJBS research-MPhil
   completers; external MPhil/MRes funding deadline was 8 Dec 2026 (passed).
   Proposed: draft + retitle.
5. **Stale status text** — Stipendium Hungaricum 2027/28 is open (announced
   14 Dec 2026, deadline 15 Jan 2027 14:00 CET) though FFH says "not yet
   confirmed"; EMILDAI full scholarships now confirmed (up to 12) though FFH
   says "NOT yet confirmed"; KAIST Regular track is open though FFH says
   "not yet open".
6. **Türkiye 2027 not officially confirmed** — official page gives annual
   10 Jan–20 Feb window only. FFH deadline 2027-02-20 is inferred; do not
   present as confirmed 2027 date. Stipend figure may be stale.
7. **Funding-label inflation on course-admission listings** — Oxford MSc/DPhils
   (×3 + AOPP), Melbourne MDHS, ISTA internships: competitive/variable funding
   labelled "Fully funded". Proposed downgrade to Partial with itemised
   `funding_amount`. Same for KAIST (living shortfall) and Stipendium
   (contribution-level stipend/accommodation).
8. **Degree-level errors** — Gates (PhD only → All Levels/postgraduate),
   Melbourne (Masters → All Levels), KAIST/Türkiye (All Levels → Undergraduate),
   Amgen ×5 (All Levels → Undergraduate), ISTA internships (Undergraduate → All Levels).
9. **Dartmouth official conflict** — RD deadline listed as both 1 Jan and 2 Jan;
   FFH 1 Jan is the safe date, keep + warn. Williams aid deadline extended to
   25 Jan 2027; MIT aid extension for College Board outage — neither on FFH.
10. **Title typo** — ". Amgen Scholars 2027 – IIIT Hyderabad" (leading dot).

## What checked out

- 2026-12-17-reviewed batch (Nusa Putra ×3, AUBG ×10, Constructor ×2, York ×3,
  Bristol, US need-based ×7) and HKUST ×2 (2026-12-20): no material
  discrepancy vs official pages on 28 Dec 2026 — deadlines, amounts, fees
  (incl. OUAC/UCAS/HKD 600), IELTS routes all spot-confirmed. Nusa Putra
  closes **31 Dec 2026** (3 days) — urgency, not error.
- EDISS (12 Jan 2027 15:00 Helsinki), ISTA PhD (8 Jan 2027), KAUST (3 Jan 2027),
  InterMaths (17 Feb 2027, no fee), Amgen ×5 deadlines (1 Feb 2027), Gates
  full-cost components: confirmed.
- No exact duplicates. Shared application portals (AUBG ×10, Constructor ×2,
  York ×2, HKUST ×2) are distinct awards — duplicate detection must not merge
  on `application_url` alone (repo `validateCatalog` would flag these; treat
  as known-shared-portal, not duplicates).
- No IELTS-free claim on FFH was found to be false; where FFH is silent
  (META4.0, Amgen, Judge, Oxford), corrections explicitly say do not claim
  IELTS-free/no-fee. Verified no-fee: Euroculture, InterMaths, AUBG,
  Constructor, ISTA (all programmes), KAUST. Verified no English certificate:
  ISTA scientific internships only.

## Systemic issues (not per-record corrections)

- **Prerendered HTML omits `deadline_note`** (`scripts/render-opportunity.js`
  shows only the date): AUBG priority/donor-doc dates, US aid deadlines, Gates
  course-dependence, HKUST rolling/priority context are invisible to crawlers
  and no-JS readers even where the DB note is correct.
- **Official link ≠ evidence link**: for portal-link listings (Common App,
  AUBG/Constructor/York/HKUST apply, Bristol Fillout form) the evidence URLs
  live only inside description text. Consider a dedicated source field.
- **Funding label derivation**: `funding_type=Full` survives because
  conditional/competitive wording sits in `description`, not `funding_amount`
  (catalog.js guardrail only scans `funding_amount`). Corrections itemise
  `funding_amount` so the guardrail can bite.
- Older batch still carries "Verified Date: 11/07/2026" (ambiguous format) and
  stale caution/status sentences — corrections refresh to `Reviewed 2026-12-28`.

## Files

- `audit-checklist.csv` — all 52 listings, classification, evidence, issues.
- `corrections.json` — 27 import-ready proposed update records (stable UUIDs,
  existing schema fields; see `import-dry-run.md`). **Not executed.**
- `import-dry-run.md` — dry-run + rollback procedure. **No execution.**
- `work/` — sitemap, fetched public pages, official-page texts, build script.
# Worker E — New Scholarships + Internships (Phase 4)

Date of verification: **2026-12-28** (Asia/Karachi). Official sources only. No DB access/import, no publishing, no contacting, no spending. All JSON entries are `status: "draft"`.

## Exact counts

### Scholarships — target ≥30 verified: **MET (38 verified)**
- Discovered candidates assessed: **44** (38 verified + 6 unverified/excluded entries; one unverified entry groups 6 programmes, see below)
- Verified and included in `new-scholarships.json`: **38**
  - Open: **14**
  - Upcoming: **7**
  - Closed (verified, labelled closed, for next-cycle planning): **17**
- Unverified/excluded, **not** in verified count: **6 entries** in `unverified_excluded`
  - IMSISS Erasmus Mundus — scholarship deadline date not on fetched official apply page ([VERIFY]; third-party 7 Jan 2027 not asserted)
  - IsDB Scholarship Programs 2027–2028 — official programme list confirmed, exact deadline not on fetched call page
  - Brunei BDGS — official MFA page stale (2026/2027 session, closing 15 Feb 2026)
  - VLIR-UOS ICP — 2027 deadline not confirmed officially
  - Manaaki NZ / Ireland GOI-IES / Italy MAECI / Malaysia MIS / SINGA / Hong Kong PhD Fellowship — 2027 deadlines not confirmed from official sources
  - Vanier CGS — discontinued (replaced by Canada Graduate Research Scholarship–Doctoral)

Open/upcoming scholarships (21): France Excellence Eiffel, TaiwanICDF, SI Pioneering Women in STEM, SI Global Professionals, NL Scholarship, DAAD EPOS (course-specific), GKS Graduate (upcoming, ~March pattern), JJ/WBGSP, ADB–Japan, MBZUAI Graduate, HBKU Graduate, Schwarzman (upcoming), Knight-Hennessy (upcoming), Oxford Clarendon, Erasmus Mundus CYBERSURE / Europubhealth+ / Mundus Journalism / GLOCAL / DEAI / AMASE / MAIA (upcoming, call not yet dated).

Closed verified scholarships (17): Chevening 2027-28, Australia Awards 2027, GKS Undergraduate 2027, MEXT Research 2027, MEXT Undergraduate 2027, Commonwealth Shared 2027/28, Swiss Government Excellence 2027-28, ETH ESOP, EPFL Master Excellence, Lester B. Pearson Toronto, Rhodes 2027, DAAD Master's All Disciplines, Fulbright Foreign Student (country deadlines), KNB Indonesia, Romanian MFA, UBC International Scholars, McCall MacBain.

**Honesty note:** only 21/38 scholarships are open/upcoming. The 17 closed entries are major awards missing from the site, included with exact past deadlines and `deadline_status: "closed"` so they are never presented as open. If the parent wants open-only imports, import the 21 and hold the 17 for next-cycle refresh.

### Internships — target ≥25 verified: **MET (29 verified)**
- Discovered candidates assessed: **35** (29 verified + 6 unverified/excluded entries)
- Verified and included in `new-internships.json`: **29**
  - Open / rolling: **20**
  - Upcoming / expected next cycle with official calendar evidence: **9**
  - Closed: **0** (closed cycles were only included as upcoming/expected where the official page shows an annual calendar pattern, with the previous deadline stated in `deadline_note`)
- Unverified/excluded, **not** in verified count: **6 entries**
  - Google STEP/SWE 2027 — official 2027 posting not confirmed (older FAQ North America only)
  - Amazon SDE Intern 2027 — no official posting surfaced
  - ADB Internship 2027 — official page still 2026, no open opportunities, no 2027 calendar evidence
  - IMF Fund Internship — eligibility confirmed, application window not confirmed
  - Max Planck CaCTüS/MPIIB-ISI/MPL — deadline unknown or closed without clear next-cycle evidence
  - WIPO Young Experts — not an internship, closed 17 Dec 2026

Open/rolling internships include CERN Summer/OPENLAB/Technical Studentship, KAUST VSRP, MBZUAI MGRIP (28 Feb 2027), PSI (31 Jan 2027), RIKEN CBS (8 Jan 2027), RIKEN R-CCS Term 2 (8 Feb 2027), ESA (Jan 2027 postings), Microsoft Explore/Global + Cambridge Research, NVIDIA, IBM, UNICEF, UNDP, UNESCO (explicitly unpaid), OECD, WHO, FAO RAP (closes 30 Dec 2026).
Upcoming/expected: OIST Fall 2027 (15 Apr 2027), DESY (January pattern), ILO roster (Apr/Oct), World Bank WBG Pioneers (Jan–Feb), A*STAR ARAP (1 Jun 2027 nomination), ETH SSRF, EPFL E3, DAAD RISE Germany, Mitacs Globalink (last four are next-cycle expected with previous-cycle dates stated).

## Dedupe method
- Checked against `crawl.csv` titles (105 titles; `~/workspace/fullyfundedhub/overnight/crawl.csv`, identical crawl in the goals overnight folder). Automated title-match check in `build.py`: **0 duplicates** in either file.
- Existing opportunity listings excluded by design include: MIT/Harvard/Bowdoin/Notre Dame/Williams/Dartmouth/Swarthmore need-based aid, EMILDAI, EDISS, Euroculture, EMMIR, InterMaths, META4.0, ISTA PhD + ISTA internships, AUBG awards, Amgen Scholars (Tokyo/Tsinghua/NUS/Kyoto/IIIT Hyderabad), Constructor, York awards, Gates Cambridge, Oxford programme-specific Clarendon listings (general Clarendon scheme is new), HKUST, KAUST Fall 2027 degrees (VSRP internship is new), Stipendium Hungaricum, Melbourne MDHS, KAIST, Türkiye Scholarships Bachelor's, Bristol Think Big, Nusa Putra awards, Cambridge Judge PhD.
- Guide/blog pages (Hungary, Türkiye, DAAD, MEXT, GKS/KAIST, etc.) were not treated as opportunity listings, so MEXT/GKS/DAAD listings are genuinely new.

## Schema mapping
Inferred from `repo/src/lib/catalog.js`, `src/hooks/useCatalog.js`, `src/lib/bulkImportParser.js`:
- DB/import fields present on every entry: `id`, `slug` (stable, human-readable), `title`, `organization`, `country`, `country_code`, `degree_level` (`Undergraduate`/`Masters`/`PhD`/`All Levels`), `field_of_study`, `opportunity_type` (`Scholarship`/`Internship`), `funding_type` (`Full`/`Partial`), `funding_amount`, `deadline` (ISO date or `null`), `deadline_note`, `is_featured: false`, `description`, `application_url`, `eligibility_criteria`, `application_steps`, `benefits`, `status: "draft"`.
- Extra research fields (strip or map on import if the table has no columns): `provider` (= organization), `funding_components` (= benefits), `deadline_status` (`open`/`upcoming`/`closed`), `official_url` (= application_url), `eligibility`, `documents`, `fee`, `english_requirement`, `verification_status`, `source_checked_date`.
- Funding QA applied per catalog.js: conditional/competitive/need-based/tuition-only/partial awards are `funding_type: "Partial"` even when generous (Eiffel — tuition not covered; NL €5,000; HBKU competitive stipends; ETH ESOP; EPFL Excellence; Romanian; UBC need-based; all stipend internships). `Full` is used only where tuition + living support are covered.
- `deadline: null` always comes with a `deadline_note` explaining rolling/country/institution-specific/upcoming timing. No deadline was invented: expected next-cycle dates are labelled expected in the note, and the ISO `deadline` is left null in those cases (DESY is the one exception where the expected January pattern date is entered — flagged in its note as pattern-only; parent may null it before import).

## Discrepancies and [VERIFY] flags carried in the JSON
- Eiffel: institution submission 6 Jan vs 8 Jan 2027 on official pages; PhD allowance €2,000 vs €2,100.
- Commonwealth Shared: CSC page 10 Dec 2026 vs some universities 8 Dec.
- DEAI: official admission page 18 Jan 2027 vs older news 11 Jan.
- TaiwanICDF monthly allowance amount not in official guidebook checked.
- SI Global Professionals exact country list/amounts; Schwarzman exact closing date; MBZUAI MGRIP funding package; ESA nationality eligibility; PSI core-programme dates (2 Jul–20 Aug vs 5 Jul–27 Aug on different official pages); CERN exact closing dates (portal check needed); CERN Technical Studentship currently cannot consider Pakistani nationals (Associate Membership ceiling) — flagged prominently in the entry.
- Corporate internships (Microsoft/NVIDIA/IBM) are rolling postings: work authorization and location rules vary; IBM example posting was pipeline-only, flagged in note.
- UNESCO internship is unpaid — included only with explicit unpaid warning.

## Remaining checklist (targets met; quality follow-ups before any import/publish)
1. Re-check every `open` entry's live portal on import day — several close 4–15 Jan 2027 (CYBERSURE, Europubhealth+, Mundus Journalism, GLOCAL, RIKEN CBS, FAO RAP 30 Dec 2026).
2. Resolve [VERIFY] items above, especially Eiffel dates/amount, SI Global country list, MGRIP funding, ESA nationality, CERN closing dates.
3. Decide policy: import closed scholarships now as closed/next-cycle pages, or hold until new calls open.
4. Null or confirm the DESY expected deadline before import.
5. Confirm extra research fields are stripped/mapped by the importer; keep `status: draft` until editorial review and explicit approval to publish.
6. Optional next research batch: IMSISS/IsDB deadlines, Google/Amazon official 2027 postings, ADB/IMF windows, Canada Graduate Research Scholarship–Doctoral (Vanier replacement), SINGA/HKPF official deadlines.

## Files
- `new-scholarships.json` — 38 verified + 6 unverified/excluded
- `new-internships.json` — 29 verified + 6 unverified/excluded
- `build.py` — reproducible generator + dedupe/validation checks (JSON parses, unique slugs, 0 crawl-title duplicates)
- `summary.md` — this file
