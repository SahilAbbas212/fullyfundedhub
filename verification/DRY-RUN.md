See [the newer provider rehearsal](PROVIDER-REVIEW.md) for the current result.

# Verification rehearsal · December 20, 2026

**NO-GO for automatic publication.** All results are from the read-only snapshot of Editorial watch run 7 and local replays. No web or database deployment.

| Evidence | Result |
| --- | ---: |
| Current Discovery URLs | 115 |
| Older undecided findings rechecked | 2 |
| All undecided findings | 116 |
| Existing current editorial decision preserved | 1 |
| Catalog comparison rows including inactive | 51 |
| Readable HTML | 94 |
| Network failures after retry | 7 |
| Unsupported responses or pages | 8 |
| Redirects held | 5 |
| HTTP 503 | 2 |
| Additional evidence required | 76 |
| Similar title holds | 15 |
| Shared or normalized link holds | 3 |
| Total unresolved leads | 116 |
| Verified / published / auto-rejected | 0 / 0 / 0 |

The evidence and URL availability counts overlap. Title signals are not a labeled duplicate set. There were 50 published and one inactive listing, so draft collisions were tested with local fixtures. No provider policies were enabled. Zero approvals are expected by construction. No real-world precision or recall can be inferred. Do not activate the publisher on this evidence.

### Checks against actual notices

- [Constructor University WRO](https://constructor.university/scholarships/wro-participant-scholarship) mentions first-year Fall 2027 entry, national or international WRO participation, proof, an active offer and a March 15, 2027 application deadline. The tuition package includes deferral. Accommodation, living expenses and other university fees are excluded. Neither fully funded nor an unconditional grant can be assumed. Verify the interest form, repayment, citizenship rules, fee and English requirements before any decision.
- [HSE undergraduate funding](https://admissions.hse.ru/undergraduate-apply/scholarships_ba/) appeared twice with slash variants. Both pages were held even though their HTML digests differed. Do not treat a directory as a single scholarship.
- [Harvard financial aid history](https://college.harvard.edu/about/mission-vision-history/history-financial-aid) is a discovered information link. A provider hostname alone cannot establish an award or application window.

### Test evidence

- 95 existing Node tests and 19 verifier unit tests passed. Includes hostile instructions, hostile destinations, incomplete and conflicting evidence, unsupported statuses, time bounds, shared applications, drafts, pending leads and request retries.
- Disposable PGlite exercised permissions, invalid token, off switches, cap, authorized test insert, rollback on duplicate finding within a batch, replay, stale snapshot, and existing row preservation. Separate replay used the 117 projected findings with 51 projected listings. Two audit calls yielded 117 events and zero new listings. Replay and retry took about 61 ms in the local database. Before the weekly change, five cached verification passes took 207, 191, 167, 172 and 177 ms. This excludes network, GitHub startup and hosted database latency.
- Mock RPC dashboard in Chromium at 390, 768 and 1440 px had no horizontal overflow or axe WCAG 2.0/2.1 A/AA rule violations in the sampled state. Tested a hostile heading and simulated switch save. No real admin session used.
- Production dependency audit returned zero known vulnerabilities. Application lint, TypeScript and Vite build passed. These checks do not cover a live privileged RPC, a real provider positive control, scheduled workflow delivery, trigger interactions on hosted Supabase, or cache expiry after a real insert.

### Saturday schedule rehearsal

The weekly replay used same-day cached responses from the initial dry run, fetched the two outstanding URLs, and skipped the already decided lead. The Asia Foundation page was readable but unverified. The KAUST page was unsupported. Neither was published. The three shared-link and fifteen similarity holds are reasons for review rather than confirmed duplicate counts.

In the disposable database, 03:59 UTC Saturday was blocked, 04:00 UTC and 18:59 UTC Saturday were allowed, and 19:00 UTC Saturday was blocked as local Sunday. The first committed live-mode fixture consumed the slot. A repeated batch ID returned its existing ID, a different batch was denied, and a rolled-back batch did not consume the slot. The simulation used no production credentials. The sitemap test simulated an old response followed by an updated XML response. No scheduled production job, live insert or production sitemap change occurred.
