# Competitor Analysis

# FullyFundedHub — Extended Competitor Analysis (15 platforms)

**Date checked:** 2026-12-27
**Scope:** Research only. No publishing, outreach, submissions, spending, or production changes. No competitor content copied; structures are described in original words.
**Inputs:** `~/workspace/fullyfundedhub/research/competitors.md`, `research/backlinks.md`, `growth-research.md`, `week1-audit.md` (all 2026-12-27), plus new public web searches 2026-12-27 for Scholars4Dev, Opportunities Corners, Bright Scholarship, ScholarshipPortal, AfterSchoolAfrica, educations.com, ScholarPositions, Youth Opportunities, IEFA, and Fastweb.
**Evidence labels:** **Verified observation** = seen in a fetched page or search result on 2026-12-27 (prior workstream fetches are cited as such). **Inference** = reasoned from observed evidence. Search-result appearance is **not** a Google ranking, and no traffic, keyword-volume, or ranking figures are claimed for any competitor.
**FullyFundedHub (FFH) baseline for "missing" judgements:** Search Console baseline held privately; ~105 sitemap URLs, 74.3% UUID; guides ~4 short sections, no deadline tables, sparse internal links, inconsistent checked dates/authors; matching, application tracking, GPA + cost calculators already built but not surfaced on guide pages (week1-audit.md; growth-research.md).

## Executive takeaways

1. **Two winning models, one hybrid opportunity.** Database/directory sites (FundedLab, GlobalAdmissions, ScholarshipPortal, IEFA, Fastweb) win on filterable scale; editorial sites (ScholarshipClaude, TheFundedStudent, Scholars4Dev) win on exclusion-first honesty and status tables; social-distribution aggregators (Opportunities Corners, Bright Scholarship, Youth Opportunities) win on volume + Telegram/Facebook/Instagram reach. FFH already owns assets for the first two (Supabase directory + matching/tracking/calculators) and none of the third's distribution. The original wedge remains: **Pakistan seats + PKT deadlines + fee + IELTS rule + PKR remaining cost + save/track in one table** — no competitor below combines all six (Verified observation across fetched/sampled pages).
2. **Scale is not the moat; labelling accuracy is.** GlobalAdmissions, FundedLab, IEFA, and Bright Scholarship all mix partial/full-tuition awards into "fully funded" surfaces or leave deadlines vague (Verified observation). FFH should not chase listing counts; 40–60 QA-passed records with strict funding labels beat scale on trust and long-tail specificity (Inference, consistent with prior research).
3. **Freshness is beatable.** StudyMapped, ScholarshipRoar, Wazifo, and several Hungary pages were stale in peak season (prior research). A daily expiry/status job + visible "checked / what changed" line is a direct counter no sampled competitor demonstrably runs daily.
4. **Distribution is a product feature.** WhatsApp/Telegram channels (StudyMapped, Opportunities Corners, Youth Opportunities), share buttons (Ivyward), and deadline-alert email (Fastweb, ScholarshipPortal) are how aggregators retain users between deadlines. FFH's tracking exists; alert capture on guide pages does not yet (audit).
5. **Do not imitate:** hype titles with "Last date: Different/Varies" (Bright Scholarship), reciprocal-badge launch schemes as a growth strategy, consultancy lead-gen conflicts (Khokhar model), or "Top 10" padding with closed/partial awards.

---

## 1. ScholarshipClaude
- **URL checked:** https://scholarshipclaude.com/blog/fully-funded-undergraduate-scholarships-2027 (fetched in prior workstream, 2026-12-27)
- **Positioning (Verified):** Anti-hype, exclusion-first editorial guide for fully funded undergraduate scholarships; named founder + corrections email in metadata.
- **Strongest page types/structures (Verified):** Short-answer lead → "status checked" date with change note → deadline table (Closes | Scholarship | Who it is for) → "open later" table with basis column → age/grade exclusion table → "what fully funded leaves out" → without-IELTS subsection → decision list → "often listed but not quite" → FAQ → database-fed nearest-deadlines table.
- **Content gaps (Verified):** No application-fee column, no PKR/local currency, no Pakistan seat counts, no tools/matching.
- **Internal linking (Verified):** Every table row links to a scholarship detail page; footer guide links.
- **Tools (Verified/Inference):** Database-fed deadline table implies a structured backend; no user-facing matching/calculator observed.
- **UX advantages (Inference):** Decision-ready scanning; honesty framing builds trust quickly.
- **Missing from FFH:** Status/exclusion tables, checked-date + change-log discipline, row-to-detail linking at scale.
- **Original improvement to adopt:** FFH version of the exclusion table with two extra columns nobody has: **Pakistan seats** and **you still pay (PKR, dated FX rate)**, fed from FFH's own QA-gated database.

## 2. FundedLab
- **URL checked:** https://www.fundedlab.org/bachelors/ (fetched prior workstream)
- **Positioning (Verified):** Pure deadline-sorted directory by level; closest structural model to FFH's stack.
- **Strongest page types/structures (Verified):** Programmatic level/country/constraint pages; cards with flag, closing date, funding badge/line, level; FAQ answers generated from live counts; tool links (roadmap planner, scam checklist, no-IELTS filter).
- **Content gaps/weaknesses (Verified):** Partial awards (e.g. 25–50% tuition, €5,000 grant) inside a bachelor's list read as fully funded; flat Hungary/Türkiye dates with no expected/dual-portal caveat; no author/checked date visible.
- **Internal linking (Verified):** Directory → detail → tools/guides.
- **Tools (Verified):** Filters incl. no-IELTS, roadmap planner, scam checklist.
- **UX advantages (Inference):** One-glance deadline triage.
- **Missing from FFH:** Server-rendered, deadline-sorted, filterable `/opportunities` (audit: index not server-visible); live-count FAQs.
- **Original improvement to adopt:** Same directory UX but with a **hard funding-label taxonomy** (fully funded = tuition + living at minimum, itemised) and a visible "label basis" tooltip per card — turning FundedLab's main weakness into FFH's trust feature.

## 3. GlobalAdmissions
- **URL checked:** https://www.globaladmissions.com/scholarships/fully-funded (fetched prior workstream)
- **Positioning (Verified):** Scale directory (509 cards on page; counts inconsistent across snippet/page) + events/lead-gen.
- **Strongest page types/structures (Verified):** Filterable card grid (level, funding label, nationality scope, deadline window/countdown); FAQ with aggregate counts.
- **Content gaps/weaknesses (Verified):** Full-tuition-only counted as fully funded; duplicate/near-duplicate cards; vague deadlines ("Annual cycle", "Est. Dec 2027"); no checked date, author, fee, or IELTS fields.
- **Internal linking (Inference):** Card → detail; events cross-promotion.
- **Tools (Verified):** Filters/countdowns; no calculators observed.
- **UX advantages (Inference):** Breadth reassures first-time searchers.
- **Missing from FFH:** Countdown/status chips and aggregate-count FAQs (cheap once DB is QA-gated).
- **Original improvement to adopt:** Publish a **count-integrity rule**: every public count on FFH must be reproducible from the live database query that generated it, with the query date shown. Do not chase 509 listings.

## 4. Scholars4Dev
- **URLs checked:** https://www.scholars4dev.com/fully-funded-scholarships-international-students/ ; https://www.scholars4dev.com/popular-scholarships-for-developing-country-students/ (search-observed 2026-12-27; pages crawled within hours per search result)
- **Positioning (Verified):** Long-running curated lists for developing-country students; explicit definition: fully funded covers at least tuition + living expenses.
- **Strongest page types/structures (Verified):** Evergreen pillar lists segmented by funder type (governments / universities / organisations) and by audience (developing-country, development-related studies); each entry summarises coverage and cycle status, including "next round not announced" honesty.
- **Content gaps (Inference from sampled text):** Graduate-heavy flagship list; no deadline-sorted table, fee/IELTS columns, or local-currency costs in sampled sections; updated ~41 days before check per search result, so peak-season freshness lags.
- **Internal linking (Inference):** Pillar → sibling pillars ("see also") → detail pages.
- **Tools:** None observed in sampled text.
- **UX advantages (Inference):** Definition-first framing sets expectations; funder-type segmentation matches how applicants think.
- **Missing from FFH:** A public, strict **definition of "fully funded"** applied consistently (FFH has a full-funding guide; audit found a mislabelled sample record, so enforcement is the gap, not the definition).
- **Original improvement to adopt:** Funder-type segmentation (government / university / organisation) as a filter + guide structure, combined with FFH's deadline/status table that Scholars4Dev lacks.

## 5. Opportunities Corners
- **URLs checked:** https://opportunitiescorners.com/stanford-summer-research-program-2027/ and sibling programme pages via its Telegram/Facebook/Instagram posts (search-observed 2026-12-27)
- **Positioning (Verified):** High-volume opportunity aggregator spanning scholarships, summer programmes, fellowships, conferences, internships; distribution-led (Telegram channel, Facebook ~530K followers and Instagram ~490K followers per search-result metadata — platform-reported, not independently verified).
- **Strongest page types/structures (Verified):** One programme per semantic slug page; benefit bullets (airfare/stipend/meals/insurance), deadline line, apply link; social posts mirror the page with the same benefit list.
- **Content gaps (Inference):** Conference/summit "fully funded" seats sit beside degree scholarships with similar framing, blurring funding completeness; eligibility exclusions and remaining costs not prominent in sampled posts.
- **Internal linking (Inference):** Category/list pages → programme pages; social → page.
- **Tools:** None observed; channels act as the alert system.
- **UX advantages (Verified/Inference):** Semantic slugs are shareable in WhatsApp/Telegram — exactly what FFH UUIDs are not.
- **Missing from FFH:** Semantic opportunity slugs (planned migration), owned Telegram/WhatsApp deadline channel, social-post-to-page template discipline.
- **Original improvement to adopt:** A **funding-completeness score per opportunity type** (degree vs exchange vs conference) so short programmes never masquerade as degree funding — a distinction volume aggregators blur.

## 6. Bright Scholarship
- **URLs checked:** https://brightscholarship.com/fully-funded-scholarships-2027-2028/ ; https://brightscholarship.com/scholarships-for-african-students/ (search-observed via its Facebook/Instagram posts, 2026-12-27)
- **Positioning (Verified):** Social-first aggregator; posts target Pakistani, Indian, Nigerian, and African students explicitly.
- **Strongest page types/structures (Verified):** Year-labelled roundup pages ("Fully Funded Scholarships 2027-2028") promoted with checklist graphics (degree level, coverage, nationality, award country).
- **Content gaps/weaknesses (Verified):** Sampled graphics state "University: World's Best", "Last date: Different/Varies" — vagueness that raises scam-pattern concerns; no deadline/fee/IELTS precision in sampled material.
- **Internal linking (Inference):** Social → roundup → programme pages.
- **Tools:** None observed.
- **UX advantages (Inference):** Checklist graphics are highly shareable in Facebook groups.
- **Missing from FFH:** Shareable checklist graphics per guide (with real dates), Facebook-group-native distribution.
- **Original improvement to adopt:** The checklist-graphic format **with the missing fields filled**: named scholarship, PKT deadline, fee, IELTS rule, official link QR/short URL. Same shareability, opposite vagueness.

## 7. ScholarshipPortal (Studyportals)
- **URL checked:** scholarshipportal.com (search-observed 2026-12-27; third-party descriptions sampled, official page not fetched this session — treat feature claims as Inference unless noted)
- **Positioning (Inference):** Pan-European scholarship search engine within the Studyportals network (MastersPortal/BachelorsPortal siblings).
- **Strongest page types/structures (Inference):** Search/filter by nationality, destination, level, discipline; listing pages linking to official application pages; account-based matching/alerts described in sampled sources.
- **Content gaps (Inference):** Europe-weighted coverage; partial awards mixed with full funding; no Pakistan-specific seats/PKR/HEC-route guidance expected.
- **Internal linking (Inference):** Portal network cross-links (scholarship ↔ programme ↔ university) — a topical-cluster advantage FFH cannot replicate at scale.
- **Tools (Inference):** Profile matching + alerts.
- **UX advantages (Inference):** Nationality-first filtering matches applicant intent.
- **Missing from FFH:** Nationality as a first-class filter with eligibility logic (not just a guide), saved-search alerts.
- **Original improvement to adopt:** Nationality filter **with reason codes** ("excluded: age cap", "excluded: sending-partner quota filled") — explainable matching, which generic portals do not show.

## 8. educations.com (Keystone)
- **URLs checked:** https://www.educations.com/scholarships ; https://www.educations.com/countries/usa/scholarships ; https://www.educations.com/countries/australia/scholarships (search-observed 2026-12-27)
- **Positioning (Verified):** Programme-search platform with a scholarship directory (550+ scholarships in 47+ countries per its page) plus its **own** named scholarships (e.g. €5,000 Master's in Europe, $5,000 Bachelor's in USA — amounts as stated on page).
- **Strongest page types/structures (Verified):** Country scholarship guides with key-takeaways box, tuition ranges, government/university/private source taxonomy, application checklist, directory CTA; winner stories/committee tips for its own awards.
- **Content gaps (Inference):** Own awards are small partial grants beside fully funded government schemes; country guides are generic (no origin-country lens, no fee/IELTS table in sampled text).
- **Internal linking (Verified/Inference):** Country guide → directory → institution/programme pages.
- **Tools (Inference):** Directory search; programme matching is the core product.
- **UX advantages (Verified):** Key-takeaways + checklist format is scannable and AI-answer friendly.
- **Missing from FFH:** Key-takeaways boxes, tuition-range context per destination, winner/alumni stories (FFH has founder story only).
- **Original improvement to adopt:** Country guides with **origin-country remaining-cost ranges in PKR** instead of generic tuition ranges; defer any FFH-branded scholarship until real funding exists (never fake one for listings).

## 9. AfterSchoolAfrica
- **URLs checked:** https://www.afterschoolafrica.com/124830/universitas-nusa-putra-international-undergraduate-scholarships/ ; https://www.afterschoolafrica.com/124828/jwu-global-full-tuition-scholarship/ ; https://www.afterschoolafrica.com/123913/euroculture-erasmus-mundus-joint-master-scholarships/ (search-observed 2026-12-27)
- **Positioning (Verified):** Africa-origin scholarship publisher with detailed single-programme pages; named author on sampled pages.
- **Strongest page types/structures (Verified):** Deep programme pages: deadline/key-dates block first, tracks/tiers explained, who-can-apply with age caps, eligible-countries list (explicitly noting absent countries in one sampled page), benefits, how-to-apply steps, author bio.
- **Content gaps (Inference):** Africa-first lens (Pakistan eligibility must be checked per page); numeric ID in URL path; no tools/filters observed.
- **Internal linking (Inference):** Programme → category/related programmes.
- **Tools:** None observed.
- **UX advantages (Verified):** Deadline block + eligibility exclusions above the fold; honest "confirm with provider" notes where dates conflict.
- **Missing from FFH:** Per-programme depth at this standard (FFH opportunity sample had formatting/QA defects), named author bios, eligible/absent-country explicitness.
- **Original improvement to adopt:** The **"who is explicitly NOT eligible"** line per opportunity (nationality, age, prior enrolment) — high-trust, low-cost, and rare among aggregators.

## 10. ScholarPositions
- **URLs checked:** https://scholarpositions.com/funding/fully-funded/ ; https://scholarpositions.com/latest-fully-funded-scholarships/page/3/ (search-observed 2026-12-27). Note: a second domain, scholarship-positions.info, also appeared with similar content; relationship unverified — do not treat them as one site without checking.
- **Positioning (Verified):** High-volume fully funded listing feed with status chips ("Open · 17 days left") and funding labels.
- **Strongest page types/structures (Verified):** Category feeds (fully funded, latest) with countdowns; single-programme pages whose sampled excerpts lead with a caveat ("You do not get one scholarship. You get a tier.").
- **Content gaps/weaknesses (Verified/Inference):** Partial awards (50% tuition waiver) appear in fully funded feeds in sampled results; volume-first model risks stale/duplicate entries.
- **Internal linking (Inference):** Feed → programme → category.
- **Tools (Verified):** Days-left countdowns.
- **UX advantages (Inference):** Countdown chips create urgency and return visits.
- **Missing from FFH:** Days-left/status chips on listings and guides; caveat-first programme intros.
- **Original improvement to adopt:** Countdown chips **tied to the expiry job** so a chip can never show "open" past its deadline — accuracy-guaranteed urgency.

## 11. Youth Opportunities (youthop.com)
- **URLs checked:** https://www.youthop.com/scholarships/university-of-toronto-mastercard-foundation-doctor-of-public-health-scholarship-2027-2028 ; https://www.youthop.com/conferences/youth-leadership-certification-usa-2027 (search-observed 2026-12-27)
- **Positioning (Verified):** Youth-opportunity aggregator (scholarships, conferences, fellowships) with iOS app and Messenger channels segmented by type (fully funded conferences / full scholarships / paid internships).
- **Strongest page types/structures (Verified):** Programme pages with Benefits / Eligibilities / Application Process / Deadline / "Application Closed + Official link" state, plus a standard disclaimer that it is not the official page.
- **Content gaps (Verified/Inference):** Closed pages remain prominent; conference seat categories (fully/partial/self-funded) blur "fully funded" meaning; disclaimer shifts accuracy burden to reader.
- **Internal linking (Inference):** Category → programme; channel → programme.
- **Tools (Verified):** Mobile app; Messenger channel alerts by category.
- **UX advantages (Verified):** Closed-state labelling + official-link button is clearer than most aggregators.
- **Missing from FFH:** Closed-state page treatment (keep page, banner, next-cycle guidance), category-segmented alert channels.
- **Original improvement to adopt:** Closed pages that **convert to next-cycle preparation** (document checklist + alert signup) instead of dead ends — retention from expired content.

## 12. IEFA (International Education Financial Aid)
- **URL checked:** https://www.iefa.org/scholarships (search-observed 2026-12-27; sampled result pages show 788–930 items depending on filters)
- **Positioning (Verified):** Legacy scholarship database; quick search by field/nationality/host country; table of award name, field, description.
- **Strongest page types/structures (Verified):** Browse/search tables with nationality + host-country fields per award.
- **Content gaps/weaknesses (Verified):** Sampled listings include dated/legacy items (e.g. a 2019 fellowship, small coupon-style scholarships) beside major awards — freshness/quality control appears weak; descriptions truncated, no deadline/status prominence in sampled table.
- **Internal linking (Inference):** Search → award detail.
- **Tools (Verified):** Field/nationality/host filters.
- **UX advantages (Inference):** Nationality + host-country pairing is the right data model.
- **Missing from FFH:** Nationality × host-country structured fields on every record (prerequisite for reason-coded matching).
- **Original improvement to adopt:** IEFA's data model with **expiry enforcement**: no record stays "open" without a verified future deadline or an explicit "expected window" label.

## 13. Fastweb
- **URL checked:** fastweb.com (search-observed 2026-12-27 via its tips/FAQ material; US-focused)
- **Positioning (Verified):** Profile-matching scholarship search (primarily US students) with email alerts.
- **Strongest page types/structures (Verified):** Registration profile → matched scholarships with deadline/amount/awards count → "Manage My Scholarships" tracker → deadline calendar → separate subscriptions for new-match vs deadline-reminder emails.
- **Content gaps (Inference):** US-centric database and marketing-consent model are wrong for FFH's audience; match volume can overwhelm; listings can lag sponsor changes (per sampled guidance).
- **Internal linking (Inference):** Account-centric, not SEO-cluster-centric.
- **Tools (Verified):** Matching, saved scholarships, deadline calendar, dual alert streams.
- **UX advantages (Verified):** Two distinct alert types (new match / deadline approaching) with user control.
- **Missing from FFH:** Guest (no-account) alert capture, dual alert streams, deadline calendar view/.ics export (retention research already prioritised these).
- **Original improvement to adopt:** Fastweb's dual-alert model **without the marketing-consent trade**: alerts only, no third-party marketing opt-in bundled in.

## 14. TheFundedStudent
- **URL checked:** https://www.thefundedstudent.com/blog/fully-funded-undergraduate-scholarships-pakistan (fetched prior workstream; published 26 Dec 2026)
- **Positioning (Verified):** Pakistan-undergraduate decision guide; best-in-class for FFH's home intent.
- **Strongest page types/structures (Verified):** Short answer naming open-now options with dates → status table with Pakistan places → decision segments (FSc finishing / USAT / no USAT / maths-strong / English-taught) → per-award pays/needs/costs → HEC deadline-discrepancy warning → document chain (USAT, CSCA, IBCC, apostille/MOFA) → month calendar → FAQ.
- **Content gaps (Verified):** No PKR conversions, no fee/IELTS summary columns, no author byline observed, no tools.
- **Internal linking (Inference):** Single-article hub; limited database depth behind it.
- **Tools:** None observed.
- **UX advantages (Inference):** Segmented by applicant situation, not just by scholarship.
- **Missing from FFH:** Pakistan-places column, decision-segment structure, document-chain checklist, discrepancy warnings.
- **Original improvement to adopt:** Match its specificity, then add what it cannot: **live DB table + PKR remaining cost + save/track + eligibility self-check** on the same page.

## 15. Scholify.pk
- **URL checked:** https://scholify.pk/blog/fully-funded-scholarships-pakistani-students-2026 (fetched prior workstream)
- **Positioning (Verified):** Pakistan scholarship platform with free account, deadline reminders, AI CV builder, filterable scholarships page; includes domestic options (LUMS NOP, IBA NTHP, PEEF/Honhaar).
- **Strongest page types/structures (Verified):** Short answer by level → definition → open-now table → domestic options → documents → steps → FAQ.
- **Content gaps/weaknesses (Verified):** Slug still `-2026`; omits Stipendium Hungaricum from open-now table; KAIST listed only as MS/PhD (misses undergraduate round); Türkiye window stated as fact; no fee/IELTS/PKR columns.
- **Internal linking (Inference):** Guide → filterable directory → account tools.
- **Tools (Verified):** Reminders, AI CV builder, filters.
- **UX advantages (Inference):** Domestic + international in one view matches real Pakistani applicant behaviour.
- **Missing from FFH:** Domestic-scholarship coverage decision (scope choice), CV/document tooling, reminder capture on guide pages.
- **Original improvement to adopt:** If FFH adds domestic routes, do it as a **separate, clearly labelled section** so international fully funded positioning is not diluted; beat Scholify on completeness (Hungary/KAIST-undergrad) and fee/IELTS/PKR columns.

---

## Cross-competitor synthesis for FFH (original, sequenced)

| Priority | Adopt / build | Evidence source | FFH prerequisite |
|---|---|---|---|
| P1 | Deadline/status table + exclusion columns + checked-date/change log on Pakistan, without-IELTS, no-fee pillars | ScholarshipClaude, TheFundedStudent, AfterSchoolAfrica | QA gate + expiry job; semantic slugs |
| P1 | Server-rendered filterable directory with funding-label taxonomy, countdown chips, nationality × host fields | FundedLab, ScholarPositions, IEFA | Rendering fix; DB field completion |
| P1 | Guest deadline alerts (dual stream) + closing-soon calendar/.ics | Fastweb, Youth Opportunities, StudyMapped | Email provider; expiry accuracy |
| P2 | Shareable checklist graphics with real dates/fee/IELTS; WhatsApp/Telegram channel | Bright Scholarship, Opportunities Corners | Pillar pages live first |
| P2 | Reason-coded eligibility matching ("excluded because…") | ScholarshipPortal (inferred gap), FFH matching exists | Structured eligibility fields |
| P2 | Closed-page → next-cycle prep conversion | Youth Opportunities | Status lifecycle policy |
| P3 | Key-takeaways boxes, funder-type segmentation, winner stories | educations.com, Scholars4Dev | Author/E-E-A-T system |
| Never | Vague "last date varies" hype, fake own-scholarship, paid/reciprocal link schemes, consultancy conflicts | Bright Scholarship; backlinks research exclusions | — |

**Limitations:** Several competitors (ScholarshipPortal, Fastweb, IEFA, Bright Scholarship, Opportunities Corners) were search-observed, not fully fetched, this session; feature claims for them are labelled Inference. Prior-workstream fetches (ScholarshipClaude, FundedLab, GlobalAdmissions, TheFundedStudent, Scholify.pk) are relied on as recorded 2026-12-27. No rankings, traffic, or volume figures are claimed. All competitor deadline/amount facts must be verified on official sources before FFH publishes anything derived from them — especially the Stipendium Hungaricum 15 Jan vs 1 Feb 2027 discrepancy.


---

# Phase 4 expansion (SERP-observed, 2026-12-28)

# FullyFundedHub — Competitor Expansion (Phase 4-B)

**Date/method:** 2026-12-28. Fresh `browser.search` SERP samples for 12 query families (IN, BD, NG, GH/KE, EG/ID/NP, low-GPA, MOI/English alternatives, internships/exchange, currently-open Jan 2027, application prep, Hungary official, QECS, Brunei official, Türkiye official). Appearance in these samples is **not** a Google ranking. No traffic/volume/ranking figures claimed. Builds on, does not repeat, the 15-competitor analysis of 2026-12-27 (ScholarshipClaude, FundedLab, GlobalAdmissions, Scholars4Dev, Opportunities Corners, Bright Scholarship, ScholarshipPortal, educations.com, AfterSchoolAfrica, ScholarPositions, Youth Opportunities, IEFA, Fastweb, TheFundedStudent, Scholify.pk). Nothing copied; structures described in original words.

## Headline change since 2026-12-27 package
A new cohort of **nationality-first, status-table editorial sites** now appears for exactly the markets the 299-keyword set under-covered (IN=0 rows, EG=0, BD/NG=2 each, GH/KE/NP=1 each). They are fresher and more accurate than the hype aggregators, and they raise the bar: FFH cannot win IN/BD/NG with a generic list.

## Newly observed competitors (sampled 2026-12-28)

### 1. Interscholar (interscholar.org)
- **Appears for:** IN, BD nationality queries; Brunei program page.
- **Strongest structure (observed in snippets):** "Guide, not a single scholarship" disclaimer; status-check date; ranked open-now table (Rank | Scholarship | Level | Deadline (official) | Funding | Eligibility fit for [country]); per-program sections; local-route notes (e.g. India UGC route, Bangladesh Ministry nomination); expected-vs-official labelling (Türkiye 2027 "not yet published" at check date).
- **Internal linking/tools/retention/monetization/technical:** Not verified from snippets — [VERIFY by fetch before claiming]. No tool/social claim made.
- **Weakness/gap:** Rank ordering implies recommendation without stated criteria [inference from snippet]; single check-date for whole table risks silent staleness; no remaining-cost/local-currency column observed; no save/track observed.
- **FFH wedge:** Same status table + fee + IELTS-rule-type + PKR/local remaining cost + save/track + per-row checked date and change log.

### 2. FICC Bangladesh deadline finder (ficc.com.bd)
- **Appears for:** BD deadline query, position 2 in sample.
- **Structure:** Tool-led: "deadline finder", open-today list, days-left, what opens next, local-time conversions (Bangladesh time), "official pages last read 19 Dec 2026", count claim (64 read / 31 open — their claim, unverified).
- **Strength:** Tool + local time + daily-change framing = retention. This is the BD equivalent of FFH's proposed `/guides/deadlines`, already shipped by a local consultancy.
- **Weakness:** Consultancy lead-gen conflict [inference: FICC is an education consultancy domain]; mixes partial fee-waivers (DTU, Helsinki) into scholarship deadline list without funding-component separation in snippet.
- **FFH wedge:** Neutral (no consultancy), funding-component columns, nationality filter across 9 markets not just BD.

### 3. ScholarshipAuditor (scholarshipauditor.com) + ExpressAdmissionPortal
- **Appear for:** NG/GH without-IELTS.
- **Structure:** Scholarship-rule vs university-rule distinction upfront; table (Scholarship | Where | English test at application? | Next round); verified date; closed-round honesty (Chevening/Commonwealth closed, next round expected).
- **Weakness:** Expected dates (Türkiye 10 Jan–20 Feb 2027) presented in table alongside confirmed; FFH must label Expected in-cell. ExpressAdmissionPortal snippet dated 3 Nov 2026 already stale re Commonwealth Shared closing 8 Dec 2026.
- **FFH wedge:** Per-cell status (Confirmed/Expected/Closed) + official-source link per row.

### 4. OpenCampusHub (opencampushub.com) — IN
- **Structure:** Count-led title ("12 Fully Funded…"), calendar table, MOI Generator + Italy ISEE Calculator tools, paid SOP/CV service upsell.
- **Weakness (observed):** Mixes loans (JN Tata, Narotam — interest-free loans, not grants), partial discounts (GREAT £10k, Texas waiver) and capped grants under "fully funded"; stale (updated 71 days ago in sample) yet ranking in sample; service upsell = conflict.
- **FFH wedge:** Strict funding labels (Grant/Loan/Partial/Capped), never count-led titles without verified count. Tools are worth matching (MOI template, ISEE explainer) without paid-service conflict.

### 5. EduIQ (eduiq.in) + TheStudentScholarships — IN
- **EduIQ strength:** Explicit definition ("fully funded only when scheme pays tuition AND living"), Yes/No/Partly table (Eiffel/NL = not fully funded), open vs closed-by-date split, checked dates. This is the accuracy standard to match.
- **TheStudentScholarships:** Expected labelling, "not yet verified" disclosure for Chevening/Fulbright/Commonwealth English rules — honest, but gaps FFH can close by verifying.
- **FFH wedge:** Adopt definition + Partly label; verify the rows they left unverified.

### 6. ResearchScholarships.org (African students) + OpportunityNest (BD) + OpportunityLab/OpenDoors/Dares2Dream
- **ResearchScholarships:** Multi-country eligibility matrix ("All four" NG/GH/KE/ET), ministry-earlier-deadline warning (Nigeria Hungary docs 28 Dec 2026), timezone conversions per country, closed-for-2027 section. Strong model for FFH nationality pages.
- **OpportunityNest:** Nomination-route detail (BD Commonwealth via Ministry/UGC), closed dates, next-round watchlist. Dated 9–20 Oct 2026 — stale on Hungary (call since opened 14 Dec 2026): freshness gap FFH can beat today.
- **OpenDoors.to:** Directory claim "191 open now" (unverified count), funder-source framing. Count-led directory = do not imitate without QA.
- **OpportunityLab:** Exclusion-first ("Chinese citizens only, not open to Africans") — good honesty pattern for program pages.

### 7. Low-GPA cohort: ScholarWing, ItsNewsWeb, Medium/TrapNetwork, GlobalScholarships
- **Weakness (observed):** US-domestic awards (Gilman, FEA) mixed into international lists; grade-scale equivalences asserted without source (e.g. 2:1 ≈ 60–65%); "accepts 2.5" claims for CSC/Aga Khan/HEC without official citation in snippet; Medium post = no editorial accountability.
- **FFH wedge:** Stated-minimum (official, cited) vs competitive-reality separation; country grade-scale table with sources or [VERIFY]; exclude ineligible-by-nationality rows. Draft 01 does this.

### 8. MOI/English cohort: Fully-FundedScholarships.com, DAADScholarship.com, LearnZora, MCQsWorld
- **Strength:** 3–5 route taxonomy (no-test / MOI / alternative test / language-year / internal exam) is now table stakes; scholarship-vs-university-vs-visa distinction explicit.
- **Weakness:** DAADScholarship.com is not DAAD (brand-confusion risk — FFH must never imply official status); stale dates (165/104 days); programme-specific acceptance still vague ("selected universities").
- **FFH wedge:** Named-university/programme acceptance table with checked date, or honest [VERIFY].

### 9. Internship/exchange cohort: Scholarships Corner (social), MyPathwayGuide, OpenDoorHub, EngineerAlerts
- **Strength:** Social distribution (Instagram/Facebook/Threads carousels, large follower counts in snippets) drives discovery; single-program pages with funding components.
- **Weakness:** Social posts omit participating-country eligibility (UGRAD varies by country/year); HEC USEP posts repeat 31 Dec 2026 deadline without official link in snippet.
- **FFH wedge:** Country-eligibility checker table per exchange; official-source-first program pages; social as distribution of verified pages, not substitute.

### 10. Application-prep cohort: InternationalFreeScholarship, UpcomingOpportunity (Blogspot), ScholarshipStep, ScholarsBee
- **Weakness:** Generic checklists; Blogspot host; unsourced claims ("motivation letter = 60% of success"); attestation timing (before vs after nomination) rarely separated — the PK-specific gap.
- **FFH wedge:** Documents hub tied to named programs + timing column + HEC/IBCC attestation sequencing.

## Cross-cutting gaps FFH can own (specific, buildable)
1. **Per-row provenance:** official link + checked date + Confirmed/Expected/Closed per row. No sampled competitor does all three per row.
2. **Funding-component matrix:** Tuition / Stipend (amount) / Accommodation / Airfare / Insurance / Fee — Y/N/amount. Partial/loan/capped labelled, never "fully funded".
3. **Local-route + local-time:** nomination body, earlier home-country deadline, deadline in PKT/IST/BST/WAT/EAT etc.
4. **Remaining cost in local currency** with dated FX note (existing calculator, surfaced on guides).
5. **English-rule type:** None / MOI accepted (named) / Alternative test / University-set / Visa-set — five distinct values, not binary "without IELTS".
6. **Expiry discipline:** daily status flip; closed rounds stay visible as Closed + next-round prep (sampled stale pages prove the gap).
7. **Retention without conflict:** save/track + deadline alerts; no consultancy/paid-SOP upsell (OpenCampusHub/FICC conflict is FFH trust wedge).
8. **Do not imitate:** count-led titles with unverified counts, loans-as-grants, expected dates as confirmed, brand-adjacent domains, social-only deadline posts.
