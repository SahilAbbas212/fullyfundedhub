# FullyFundedHub verification record

**16 December 2026 UTC · Development review only**

FullyFundedHub helps students discover opportunities and reach the provider’s application page. The review checked the guest experience with published records and tested account flows without creating accounts, sending mail or changing the live database.

| Check | Result and evidence |
| --- | --- |
| Active code | ESLint, TypeScript and the Vite build passed. The lint scope covers source files. TypeScript follows the main entry and page imports. Archived Base44 backup copies are excluded. |
| Unit tests | 9 passed, including invalid returns after sign-in, calendar escaping, date windows and incomplete data handling. |
| Catalog | 52 listings, including 45 scholarships and 7 internships. 23 active scholarships across 14 countries, 4 homepage cards. The original public API returned all 52 individual details in the read-only check. |
| Directory | Search, scholarship and internship types, all four degree values, both funding levels, a country and a field, seven-day and undated windows, clear filters and detail navigation passed. |
| Accounts | Intercepted signup mismatch and confirmation, rejected and successful sign-in, student dashboard, admin denial, failed save and retry, saved state after navigation, removal, staff overview, draft creation, editing and publication passed. |
| Real calendar import | Downloaded application-deadline.ics from the EMILDAI detail page in Chromium. khal 0.14.1 listed the all-day event on 17 January 2027. calcurse 4.8.1 exported the same date and title after import. Both used isolated calendars. |
| Responsive layout | No horizontal page overflow on home, catalog and a populated detail page at 320, 390, 768 or 1440 CSS pixels in Chromium. |
| Accessibility | axe-core 4.14.1 with WCAG 2.0/2.1 A and AA tags at 390 pixels found contrast and contact-label issues initially. After fixes, zero reported violations on the seven sampled screens below. |
| SEO | Generated XML parsed successfully. 73 unique HTTPS URLs matched 10 public routes, all 52 published opportunities and 11 published posts. No auth, dashboard or admin URLs. Check the deployed sitemap separately after an authorized release. |
| Link review | [All provider checks](application-review.md) include HTTP results, expired deadlines, discrepancies and manual follow-up. |

## Rendered page sample

| Screen | Index directive | Description length | Horizontal overflow | axe violations |
| --- | --- | ---: | ---: | ---: |
| /opportunities/0797c732-d768-4cbe-9e6c-2e070568075e | index, follow | 160 | 0 | 0 |
| / | index, follow | 146 | 0 | 0 |
| /opportunities | index, follow | 134 | 0 | 0 |
| /login | noindex, nofollow | 89 | 0 | 0 |
| /register | noindex, nofollow | 106 | 0 | 0 |
| /about | index, follow | 157 | 0 | 0 |
| /contact | index, follow | 134 | 0 | 0 |

Canonicals matched the preview origin and path. These are rendered-page checks. Search engine indexing, social previews without JavaScript and mobile field performance remain unverified.

## Reproduce

1. Use Node 24, run `npm ci`, then `npm run lint`, `npm run typecheck` and `npm test`.
2. Configure only the authorized publishable environment described in the [README](../README.md). Run `npm run check:catalog`, then `npm run build`.
3. Start `npm run preview -- --host 127.0.0.1 --port 4182 --strictPort`. In another terminal run `npm run test:accounts` with CHROMIUM_PATH set if Chromium is outside /usr/bin. The test reads one published scholarship using the public client. It intercepts the browser’s external requests and simulates auth, roles and mutations in memory.
4. For manual checks, open a dated listing, compare the closing date against the official provider, download the calendar file and import into an empty calendar. Check mobile filtering, keyboard focus and error recovery.

## Evidence limits

The browser checks used a local production-mode bundle. The test environment relayed public HTTPS reads through Node with TLS validation. Third-party fonts and images were not part of those checks. No live signups, sign-ins, staff operations, destructive actions or account permission changes were performed. The account simulations test UI behavior, not server authorization or mail delivery. [Production policy review](access-review.md) is pending. No manual screen-reader audit, physical-device testing, or Google, Apple or Outlook calendar imports were performed. Automated checks alone cannot certify accessibility or provider eligibility.

[Release gates and rollback](release-plan.md)
