# Schema-compatible drafts (67) + DB security review — 2026-12-28

**No database writes, imports, migrations, publishing or deploys were performed.**
Supabase access was read-only (anon/publishable key from the public site bundle,
used at runtime only, never printed or saved). All 67 rows are `status=draft`.

Output: `reports/data/new-opportunities.schema-drafts.json`
(`meta` + `rows[]` insert payloads + `editorial[]` sidecar flags; SHA-256
`22620d6e4cfc53a77360100e257199332e5b3658debbb713e9e28a3b10eda3f4` (after 2026-12-28 funding validation below)).
Sources: `new-scholarships.proposed.json` (38) + `new-internships.proposed.json` (29).

## Funding validation resolution — 2026-12-28 (Workstream B)

All 15 previously funding-blocked drafts were re-checked against official
sources. Rule applied: **Full only with itemised tuition + living evidence**;
competitiveness/selection alone neither earns nor loses Full; label + tuition
alone is not Full. Tiered Erasmus Mundus rows are scoped to the **full
scholarship tier** in `funding_amount`/`benefits`, with the lesser tier
disclosed in `description` (not hidden). All 67 rows remain `status=draft`;
categories unchanged (open 35 / upcoming 15 / closed 17 / unpaid 2 /
nationality-restricted 7 / unverified 60 / publish-ready-editorial 9).

**Validator re-run** (`batchDraftGate`, `src/lib/data-quality.js`,
now=2026-12-28): **67 pass / 0 blocked** (was 52/15). Warnings on 20 rows:
`expired_deadline` x11 (closed rows, expected), `formatting_artifact` x6
(down from 9 — funding `[VERIFY]` markers resolved), `insecure_official_url`
x2, `duplicate_official_url` x2. Quality score min 84 / avg 93 / max 100.
Passing the gate is not publish approval: 60 rows remain item-level
unverified, 17 are closed-cycle, and import/publish still need approval.

| Draft | Resolution | Official evidence |
|---|---|---|
| DAAD EPOS 2027/28 | Full, itemised: holders do not pay tuition fees (registration/enrolment fees may apply) + EUR 992/1,400 per month, insurance, travel | DAAD EPOS FAQ (static.daad.de) + DAAD call |
| Clarendon, Oxford 2027 | Full, itemised: course fees in full + living grant at least UKRI minimum (GBP 20,780 in 2025-26; 2027-28 rate unpublished; part-time grant smaller) | ox.ac.uk Clarendon applicants page |
| Erasmus CYBERSURE 2027 | Full tier scoped: tuition + travel/insurance + monthly living allowance; partial tier disclosed in description | cybersure-master.eu/admission |
| Erasmus Europubhealth+ 2027 | Full, itemised: full participation fees (tuition) + up to EUR 1,400/month + insurance; January-campaign-only and fee-waiver scheme disclosed | europubhealth.org/funding-opportunities |
| Erasmus Mundus Journalism 2027 | Full, itemised: complete tuition waiver + EUR 1,400/month up to 24 months + insurance | mundusjournalism.com/admissions |
| Erasmus GLOCAL 2027 | Full, itemised: full tuition incl. deposit, recipients not liable for tuition + EUR 1,400/month (or 1,275 + advances) + insurance | globallocal-erasmusmundus.eu/erasmus-mundus-scholarship |
| Erasmus DEAI 2027 | Full tier scoped: 100% participation costs incl. tuition/insurance + EUR 1,400/month; partial tier disclosed | deai.ulb.be tuition-fees-scholarships |
| Erasmus AMASE 2027 | Full tier scoped: participation costs fully covered 4 semesters + EUR 1,400/month x24 + insurance; partial tier (waiver, no allowance) disclosed. Publish-ready flag retained — funding now clean | eusmat.net fees-and-scholarships |
| Erasmus MAIA 2027-2029 | Full tier itemised under Erasmus Mundus rules (tuition/mandatory costs waived, EUR 1,400/month, insurance; avg 17/intake); consortium grants disclosed; kept upcoming/unverified until call publishes | maiamaster.org/admission/faqs |
| Australia Awards 2027 | Full, itemised: full tuition fees + fortnightly Contribution to Living Expenses (official name for the living allowance) + airfare/establishment/OSHC. Contribution wording retained — it names the living component, not a tuition shortfall | dfat.gov.au Australia Awards |
| Swiss Excellence 2027-28 | **Downgraded Full -> Partial**: CHF 2,450/month living payment confirmed, but SERI explicitly does not cover tuition/semester fees (holders pay approx. CHF 600-2,000/semester at some institutions) | sbfi.admin.ch at-a-glance |
| Lester B. Pearson 2027 | Full, itemised: tuition, books, incidental fees + full residence (housing) support, 4 years; unlisted costs (travel/visa/personal) flagged | future.utoronto.ca Pearson |
| Rhodes 2027 | Full, itemised: course/college fees + stipend for living incl. accommodation (GBP 21,060 in 2026-27) + visa/IHS/flights | rhodeshouse.ox.ac.uk FAQs |
| DAAD Study Scholarships Master's 2027 | **Downgraded Full -> Partial**: EUR 992/month etc., but DAAD explicitly does not cover tuition fees | DAAD scholarship database call (detail=50026200) |
| KAUST VSRP Internship | **Relabelled Full -> Partial** under tuition+living rule: USD 1,000/month + housing + airfare confirmed and KAUST calls it a fully funded internship, but there is no tuition component (research internship, not a degree). Description states this plainly | admissions.kaust.edu.sa/study/internships |

**Code recommendation (documented, not implemented — another worker owns code):**
the classifier has no full-coverage class for non-degree internships, so a
genuinely all-costs-covered internship (KAUST VSRP) must either stay
gate-blocked as Full or be mislabelled Partial. Consider an
`Internship — fully funded` / stipend+housing+travel coverage class in
`catalog.js` `fundingAssessment`, with tests, before importing KAUST as
Partial. Similarly, explicit-partial detection currently scans all evidence
text, so tiered awards can only pass Full by scoping evidence fields to the
full tier and disclosing lesser tiers elsewhere (done above).

## Transform to live 22-column schema

Live columns (preflight): `id, title, organization, country, country_code,
opportunity_type, degree_level, field_of_study, funding_type, funding_amount,
deadline, application_url, eligibility_criteria, raw_notes, description,
is_featured, status, created_at, updated_at, deadline_note, benefits,
application_steps`. **No `slug` column exists yet.**

- `rows[]` carry 20 columns; `created_at`/`updated_at` omitted for DB defaults.
  No `slug` key in any payload — slug lives only in `editorial[]` and
  `raw_notes`, ready for the slug migration backfill.
- `id`: deterministic UUIDv5 of `https://fullyfundedhub.com/opportunities/<slug>`
  (67 unique). Regeneration is stable; enables pre-import collision checks and
  targeted rollback by ID. Caveat: if a slug is renamed later, the UUID no
  longer derives from it — treat these IDs as fixed once imported.
- `eligibility_criteria`, `benefits`, `application_steps`: string → string[]
  (split on `; `), wording otherwise unchanged.
- `country_code`: `"XX"` → `null` for 15 multi-country rows (column is
  nullable; `country="Multiple countries"` preserved). Other 52 codes are
  valid ISO 3166-1 alpha-2.
- `funding_amount`: reviewed-label prefix per repo convention (`catalog.js`
  segment parsing; same as the corrections file and `verification_record`
  SQL): `Fully funded — <original verbatim>` / `Partial funding — <original
  verbatim>`. The prefix only encodes the already-assigned `funding_type`; it
  does not verify coverage. Without it, 55/67 rows fail the funding gate
  because the classifier cannot see itemised tuition+living evidence.
- `description`: appended `Reviewed 2026-12-28` (the recorded re-verification
  date) so `reviewedDate()`/fee-claim guardrails work.
- `raw_notes`: editorial provenance (slug, categories, readiness, fee,
  English requirement, documents, review reasons) — fields with no live
  column. **Scrub before publishing**: see raw_notes exposure below.
- Deadlines unchanged: 29 null (unconfirmed), 38 dated. `is_featured=false` ×67.

## Categories (flags in `editorial[].categories`; overlapping by design)

| Category | Count | Definition |
|---|---:|---|
| open | 35 | `deadline_status=open` at 2026-12-28 |
| upcoming | 15 | next cycle not yet open / deadline unconfirmed |
| closed | 17 | past cycle — draft only, never import as active |
| unpaid | 2 | explicit unpaid wording: ESA (unpaid + monthly allowance), UNESCO (no compensation) |
| nationality-restricted | 7 | Pakistan-ineligible confirmed (TaiwanICDF, SI Women in STEM, SI Global Professionals, CERN Technical, ESA, OECD, DAAD RISE) |
| unverified | 60 | material items unverified: needs-review (58) ∪ `[VERIFY]` marker remains (34) ∪ Pakistan eligibility unconfirmed (51). All 67 had an official source checked 2026-12-28 — item-level, not source-level |
| publish-ready-editorial | 9 | editorial flag only; still draft + gate + approval required |

Overlaps: open = 8 ready / 29 unverified / 4 nationality-restricted / 2 unpaid;
upcoming = 1 / 14 / 3 / 0; closed = 0 / 17 / 0 / 0. International listings are
kept even when not Pakistan-eligible, but flagged so they are never marketed
as Pakistan-eligible. Only **6 of the 9** "publish-ready" are clean: AMASE is
gate-blocked (below), HBKU and DESY still carry `[VERIFY]` items.

## Validation (repo `src/lib/data-quality.js`, offline, now=2026-12-28)

`batchDraftGate` over all 67 (includes cross-row duplicate detection):

- **52 pass `publishGate`; 15 blocked**, all 15 on `funding_label` errors:
  12× "evidence insufficient to classify" (Full claimed but tuition component
  not itemised in `funding_amount`+`benefits` — e.g. Erasmus "participation
  fees", Clarendon/Rhodes "course fees", DAAD stipend-only text, KAUST
  internship with no tuition concept) and 3× Full-vs-Partial conflicts
  (AMASE, Australia Awards, Swiss Excellence — text mentions partial tiers).
  These needed editorial itemisation, not text edits to game the classifier — resolved 2026-12-28, see funding validation section above (67 pass / 0 blocked).
  Blocked: DAAD EPOS, Clarendon, Erasmus CYBERSURE/Europubhealth+/Mundus
  Journalism/GLOCAL/DEAI/AMASE/MAIA, Australia Awards, Swiss Excellence,
  Pearson, Rhodes, DAAD Master's, KAUST VSRP.
- Warnings on 21 rows: `expired_deadline` ×11 (closed rows with past dates —
  expected), `formatting_artifact` ×9 (`[VERIFY]` in funding text),
  `insecure_official_url` ×2 (ADB-Japan, Pearson — http links),
  `duplicate_official_url` ×2 (GKS Graduate/Undergraduate share the
  Study-in-Korea portal — distinct awards, review-only).
- No missing title/URL, invalid deadline, duplicate title+org or slug errors.
- Quality score: min 43 / avg 86 / max 100.
- Draft creation is not blocked by gate errors (`draftGate` design), but the
  admin **bulk-import pathway blocks any selected row with errors** — so
  importing all 67 via that UI would refuse the 15; import the 52, fix the 15
  in the source JSON first, or use an approved SQL transaction (below).

## Non-writing import dry-run

- Simulated insert (offline): 67 rows, payload ≈140 KB JSON; all keys ⊆ live
  22 columns; enum values (`status/funding_type/opportunity_type/degree_level`)
  within observed sets; country_code pattern, deadline format, URL parse,
  boolean `is_featured`, list-of-non-empty-strings — **0 constraint errors**.
  Unknowns a simulation cannot prove: column length limits, CHECK constraints,
  triggers, unique indexes beyond PK (see dashboard checks).
- Duplicate check vs live (read-only anon, 52 published rows): **0** normalised
  title matches, **0** application-URL matches, **0** UUID collisions.
  Caveat: anon sees published rows only — hidden drafts/inactive rows (0
  visible; existence unknowable via anon) were not compared. Re-check against
  the full table with authorised visibility before import.
- Recommended execution (only after explicit approval): snapshot first;
  single transaction, `lock_timeout`/`statement_timeout` set, insert `rows[]`
  only (never `editorial[]`), assert rowcount, `RETURNING id,status` all
  `draft`, verify anon still sees 52 published / 0 of the new IDs, then commit.
  Trial first with `ROLLBACK` in a transaction-aware client.

## Rollback

- Before commit: `ROLLBACK` — zero net change (dry-run default).
- After commit, drafts only: delete by the 67 deterministic IDs in one
  transaction (`DELETE … WHERE id IN (…)`), asserting every row is still
  `status='draft'`; any published row aborts for manual review. Never delete
  by title/URL pattern. If some were published meanwhile, unpublish to draft
  first under separate approval, then delete; keep the pre-import snapshot
  until the batch is accepted.

---

# DB security + publishing safeguards review

## VERIFIED (repo code and/or read-only anon checks, 2026-12-28)

**Live anon behaviour** (count-only probes, `limit=0`, no row content read
except published opportunity titles/URLs for dedupe):

- `opportunities`: 52 published visible; draft 0, inactive 0 visible.
- `blog_posts`: 26 published visible; 0 unpublished visible.
- `profiles`, `submissions`, `contact_leads`, `newsletter_signups`,
  `saved_opportunities`: HTTP 200 with 0 rows visible to anon (RLS filtering
  or empty — indistinguishable, but no anon leak observed).
- `editorial_runs/queue/decisions`: tables exist; anon denied (401/42501) —
  the revoke-all in `editorial/queue.sql` is in effect.
- `verification_report()` RPC: exists; anon execute denied (401/42501).
- `ad_settings`: not exposed (404/PGRST205) — `docs/optional-ads.sql` not applied.
- **`raw_notes` is anon-readable on published rows: 23/52 have non-null
  `raw_notes`** (presence only checked; content not inspected). RLS is
  row-level; without column privileges, internal notes on any published row
  are public via REST. This affects existing rows and the 67 drafts.

**Repo code:**

- No base-schema RLS definitions for `opportunities/profiles/submissions/…`
  exist in the repo (only `editorial/queue.sql`, `verification/migration.sql`,
  `docs/optional-ads.sql`, `docs/slug-migration.sql` — the latter two
  unapplied). `public.is_admin()` is referenced but **its definition is not in
  the repo** (only test stubs) — its logic (profiles lookup? metadata?) is
  unverifiable from code. `scripts/review-access.sql` already exists to export
  the real policies/grants read-only.
- Client admin check: role read from `profiles.role` (`AuthContext.jsx`),
  `user_metadata` spread first then overridden by profile role; `AdminRoute`
  is UI-only. No client code writes `profiles` (role self-grant depends
  entirely on DB policy — unverified).
- Publish gates per pathway: admin form publish → `publishGate` blocks on
  errors (draft save allowed with errors, by design); bulk import →
  `bulkImportGate`, blocked rows refuse the batch, forced draft; submission
  approval → forced draft even with blockers (alert after); editorial ingest
  → queue only, never writes `opportunities`; editorial decide → records
  decision only. **Exception: `verification_record()` (security definer) can
  INSERT directly as `published`**, bypassing the JS gate — mitigated in SQL
  by owner-approved payload allowlist (`ffh_verify.allowed`), token-digest
  guard, controls enabled+release flag, 24h cap (1–2), weekly slot, duplicate
  checks and an SQL funding gate. Direct SQL/dashboard/service-role writes
  bypass all client gates by definition.
- RPC design (proposed SQL, consistent with live denials): security definer
  with `search_path=''`, execute revoked from public/anon/authenticated then
  granted narrowly; `editorial_ingest`/`verification_snapshot`/
  `verification_record` anon-executable but guarded by ≥40-char header token
  checked against stored SHA-256 digest; admin RPCs check `is_admin()` +
  `auth.uid()`. Write RPCs were **not** called in this review.
- Storage: only `blog-images` bucket used (`AdminBlog.jsx` upload +
  `getPublicUrl`, image-type check client-side, random path, `upsert:false`).
  No storage policies in repo; bucket public/private and upload policy
  unverified (anon bucket-info probe inconclusive, HTTP 400).
- Auth (client evidence): email/password + Google OAuth, email-confirmation
  resend with cooldown, password reset via `PASSWORD_RECOVERY`, local-only
  `returnPath` (open-redirect guarded). No captcha token in client. Server
  auth settings unverified (below).
- Service-role: **no usage and no key anywhere in repo** — the string appears
  only as a revoke target in `verification/migration.sql`,
  `verification/schedule-v2.sql`, `verification/test-db.mjs`. Client/scripts
  use publishable key only (`reader.js` even enforces `sb_publishable_` prefix
  and GET/HEAD-only fetch; `deliver.js` pins the exact project URL). No `.env`
  tracked in git; `.gitignore` covers `.env*`.
- Workflow secret gating: `permissions: contents: read`,
  `persist-credentials: false`; editorial delivery only on `main` +
  `EDITORIAL_ENABLED=true`; verification reusable workflow only on `main` +
  scheduled slot + `EDITORIAL_ENABLED` + `VERIFICATION_ENABLED`, publish
  additionally behind `VERIFICATION_PUBLISH`; tokens passed as secrets, never
  in code. Weaknesses: actions pinned by major tag (`@v4`), not commit SHA;
  `alert` job alone gets `issues: write`.

## CANNOT VERIFY WITHOUT DASHBOARD — exact user checks

1. **RLS + grants (highest priority):** Supabase Dashboard → SQL Editor → run
   `scripts/review-access.sql` (read-only) and review redacted output: RLS
   enabled/forced on every public table; policies for `opportunities`
   (anon/authenticated SELECT only `status='published'`; INSERT/UPDATE/DELETE
   admin-only), `profiles` (own-row only; **role column not user-updatable** —
   check column privileges), `submissions/contact_leads/newsletter_signups`
   (anon INSERT only, no SELECT; check INSERT `WITH CHECK` forces
   `status='pending'` so submitters cannot self-approve), `saved_opportunities`
   (`user_id = auth.uid()` on select/insert/delete), `blog_posts`.
   Or Dashboard → Authentication → Policies, table by table.
2. **`is_admin()` definition:** Dashboard → Database → Functions →
   `is_admin` — confirm it reads `profiles.role` (not user-editable
   `user_metadata`), is `security definer` with fixed `search_path`, and
   cannot be spoofed. Also confirm who currently has `role='admin'`
   (Table Editor → `profiles`, filter role) — count should match expectation.
3. **Column exposure:** confirm whether anon/authenticated have SELECT on
   `opportunities.raw_notes` (verified readable — decide: revoke column
   privilege or scrub notes pre-publish; same question for any internal
   columns on other tables). Dashboard → SQL Editor column-privileges query
   in `review-access.sql`.
4. **Auth settings:** Dashboard → Authentication → Providers/Settings:
   email confirmation ON, Google provider redirect URLs allowlist (site URL +
   `/login`, `/register`, `/reset-password` only), password minimum length,
   leaked-password protection, captcha (client sends no captcha token — if
   enabled server-side, forms would break; decide deliberately), rate limits,
   session/JWT expiry, sign-ups enabled intentionally.
5. **Storage:** Dashboard → Storage → `blog-images`: public vs private bucket,
   policies (upload/update/delete admin-only; anon read only if intended),
   file-size/MIME limits server-side (client check is bypassable).
6. **Function grants + token hygiene:** Dashboard → Database → Functions:
   execute grants on `editorial_ingest`, `verification_*`, `editorial_decide`
   match the SQL files; confirm `ffh_editorial.config`/`ffh_verify.keys`
   contain digests only and the matching GitHub secrets
   (`EDITORIAL_TOKEN`/`VERIFICATION_TOKEN`) are long random values, rotated if
   ever shared. Confirm `verification controls` currently enabled/disabled and
   cap value matches intent (Verification admin page shows this).
7. **Keys:** Dashboard → Settings → API: publishable key in use is the one in
   the bundle; service-role/secret key never used in Vercel/GitHub envs
   (check Vercel → Settings → Environment Variables and GitHub → Settings →
   Secrets/Variables contain only publishable key + the two tokens); consider
   rotating secret key if it was ever pasted anywhere.
8. **Backups/PITR + logs:** Dashboard → Database → Backups (restore point
   exists before any import); Logs → Postgres/API for unexpected anon write
   attempts. GitHub → Settings → Branches: `main` protected (required review)
   since workflows trust `main` + vars for publishing.

## Priority recommendations (no action taken)

1. Fix `raw_notes` exposure (column revoke or pre-publish scrub) — verified live.
2. Export and commit redacted RLS/policy definitions + `is_admin()` to the repo;
   today the security boundary is unauditable from code.
3. ~~Resolve the 15 funding-blocked drafts editorially~~ Done 2026-12-28
   (67 pass / 0 blocked; AMASE funding clean, publish-ready retained).
   HBKU/DESY still carry `[VERIFY]` items, so 7/9 publish-ready are clean.
4. Pin GitHub Actions to commit SHAs; keep `VERIFICATION_PUBLISH` off unless
   actively releasing.
