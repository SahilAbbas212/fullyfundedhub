# Linkable assets — candidates, built asset, outreach angles

Date: 2026-12-28. Status: implemented locally on `integration/pr47-pr46`,
**not pushed, not merged, not deployed**. Outreach below is angles/drafts
only — nothing sent; sending needs explicit approval per message.

Existing linkable surface before this work: GPA/CGPA calculator
(`/guides/gpa-calculator`), scholarship cost calculator
(`/guides/scholarship-cost-calculator`), planner with per-listing `.ics`
export, and 15 sourced guides. Gap: no single citable reference other
sites can link instead of re-verifying dates themselves (also flagged in
`EXPANSION_KEYWORDS_DISTRIBUTION_ADSENSE_2026-12-28.md`: "Deadline-calendar
assets: free ICS feed + printable deadline table — linkable, shareable").

## Five candidates

1. **Verified scholarship deadline calendar + comparison table (BUILT).**
   One table: programme, confirmed deadline with time zone, live status,
   application fee, English rule, official source + checked date; `.ics`
   download; copy-citation button. Why it earns links: deadline posts are
   the most-copied, most-stale content in this niche; a table that labels
   unconfirmed dates instead of guessing is citable by counsellors,
   school/university resource pages and scholarship blogs that need a
   date they can defend. Data already verified in-repo, so it could ship
   without new fact-finding.
2. **Funding-coverage comparison table** (tuition / stipend / housing /
   airfare / insurance per programme, "contribution vs full" labelling).
   Extends `/guides/full-funding`. Partially verified already (Hungary
   HUF 43,700 + HUF 40,000 housing contribution, KAIST KRW 350,000/month,
   MEXT JPY 117,000/month, Türkiye benefit categories) but needs a
   per-programme verification pass before publishing amounts side by side.
   Link angle: "what fully funded actually covers" explainers and
   comparison listicles.
3. **Application-cost calculator** (pre-departure: application fees,
   tests, attestation/translation, passport, visa, deposits; PKR-first,
   user-entered amounts only). Complements the remaining-cost calculator,
   which starts after an award. No fabricated prices — the method and
   checklist are the asset. Link angle: "no application fee" content that
   currently ignores the other costs; embeddable in counsellor pages.
4. **English-requirements matrix** (scholarship rule vs university rule vs
   visa rule per programme; where MOI certificates are actually accepted).
   Extends `/guides/without-ielts`, the site's P1 pillar. Needs
   programme-level checks — acceptance varies by programme, so rows must
   stay narrow and sourced. Link angle: the large "without IELTS" content
   ecosystem, which rarely separates the three rules.
5. **Eligibility-threshold reference** (age/marks/GPA thresholds that are
   officially stated, e.g. Türkiye bachelor's 70% + under 21, KAIST
   continuation GPA above 2.7/4.3) as a table, not a predictor. Shareable
   and searchable, but highest misuse risk: must never imply admission
   probability, so it ranks last despite demand.

## Built asset: `/guides/deadline-calendar`

- Route/metadata: a guide entry in `src/content/guides.js`, so it inherits
  the existing route, SEO component, prerender (`scripts/pages.js` +
  `scripts/build-pages.js`), sitemap inclusion and guide-index listing.
  Listed first under "Start here"; linked from the Pakistan, Hungary,
  Türkiye and undergraduate guides and from the footer.
- Data: `src/content/deadline-calendar.js` — 8 rows copied only from
  already-checked guides (KAIST Fall 2027, Stipendium Hungaricum Tempus +
  HEC portals, Türkiye YTB–IsDB joint + general, Fulbright Pakistan,
  GKS Pakistan embassy, MEXT Pakistan embassy), each with official source
  URL and checked date (2026-12-26…28).
- Integrity rule enforced in data + tests: unconfirmed dates are
  `deadline: null` with an explanatory note (HEC 1 Feb 2027 16:00 PKT is
  announced but not confirmed on the HEC website; Türkiye general 2027
  announcement not released; Fulbright closing date unstated). The `.ics`
  export contains confirmed, not-yet-closed deadlines only.
- Features: status filter (open / opening soon / unconfirmed / closed),
  status computed in-browser at view time (never a stale build-time
  "open"), days-remaining, `.ics` download, copy-citation (Markdown)
  button, per-row official source + checked date + full-guide link.
  Prerendered table in initial HTML via
  `scripts/render-deadline-calendar.js` for crawlers/no-JS readers.
- Maintenance: when a guide's deadline facts change, update the matching
  calendar row and its `checked` date in the same commit; tests fail if a
  row's guide slug, source or checked date is malformed. Re-check rows
  before each deadline passes and roll closed rows to the next cycle only
  on a new official notice.

## Outreach angles (drafts only — approval required before any send)

1. **Correction-led pitch to scholarship blogs / listicle owners** whose
   Hungary/Türkiye deadline posts still show pre-extension dates: "Your
   Stipendium Hungaricum date is the old 15 January one — Tempus extended
   it to 1 Feb 2027 14:00 CET; we keep a sourced table with checked dates
   you can cite." Value first, link second; never ask for a paid placement.
2. **Resource-page pitch to school counsellors / university international
   offices** (Pakistan first): a free, no-signup deadline table + calendar
   file for their students, with unconfirmed dates labelled — the exact
   thing counsellors cannot safely copy from blogs.
3. **Student-community share** (Reddit r/IntltoUSA-style subs, Pakistan
   study-abroad groups, WhatsApp channels): "Two-portal trap" explainer —
   Tempus 18:00 PKT vs HEC's earlier announced 16:00 PKT — linking the
   table as the reference, posted as help, not promotion; follow each
   community's self-promo rules.
4. **LinkedIn data post** from the founder account: what changed this
   cycle (extension, unconfirmed HEC time, closed GKS/MEXT windows) with
   the table as the citable source; tag nothing, sell nothing.
5. **Expert-quote / HARO-style responses** on scholarship-deadline
   stories, citing the checked-date methodology and linking the calendar
   as the underlying reference.
6. **Embed/citation offer** in the page itself (already built): "cite
   this table" copy button, asking citers to link the official source too
   — lowers the friction for the links above to actually happen.

Measure after any approved outreach: referring domains to
`/guides/deadline-calendar`, `.ics` downloads and citation copies are not
currently instrumented — do not claim numbers until analytics exist.
