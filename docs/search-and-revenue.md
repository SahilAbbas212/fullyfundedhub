# Search and revenue operations

## Search Console and indexing

1. After authorization, verify the domain property for fullyfundedhub.com in Google Search Console using the DNS TXT record Google supplies. Preserve existing DNS records. Alternatively use an HTTPS URL-prefix property and set VITE_SEARCH_CONSOLE_VERIFICATION to the bare Google verification value for the next build. Do not paste raw HTML or credentials.
2. On a preview, confirm the route files from the postbuild step, the packaged HTML shell for api/document.js, a genuine 404 for nonexistent routes and a 503 on upstream failure. Verify canonical HTTPS links and private noindex headers, including dashboard and admin deep links. Confirm the original domain stays primary. A crawler blocked by robots.txt cannot read noindex. For a previously indexed private URL use the Search Console removal process and review crawl access separately. Authentication and RLS remain mandatory.
3. After approved production deployment, submit https://fullyfundedhub.com/sitemap.xml once. Compare published IDs and route counts. Inspect the homepage, a guide, an opportunity and an article in URL Inspection. Compare Google-selected canonicals with the supplied URLs. Validate Article and BreadcrumbList examples using Google's Rich Results Test. The content also uses Organization, WebSite and FAQ data. Do not assume a rich result or an indexing guarantee. JobPosting was removed because internship listings may lack a verified location, hiring entity and actual posting date.
4. Track non-brand clicks and impressions by country, page and query over comparable 28-day windows. Inspect mobile usability, excluded pages and real-user Core Web Vitals before adding more landing pages. This review has no Search Console account data.
5. Guide sources live in src/content/guides.js. Add substantive guidance before adding a category. Keep fields, countries, funding and degree filters canonicalized to the public directory. Avoid indexable permutations. Public article supplements are maintained in src/content/reading.json. Update the related links when retiring a post. Annual titles and old cycle dates need editorial review before reuse. Do not substitute an updated_at field for a verified award date.

## Optional measurement

Default off. An approved implementation would require both VITE_MEASUREMENT_ENABLED=true at build time and MEASUREMENT_ENABLED=true on the server. The browser requires explicit local opt-in and respects Do Not Track and Global Privacy Control. No request is sent for accounts, planner, contact or admin routes. The endpoint accepts only a fixed set of page groups. It never deliberately logs search parameters, user IDs or cookies. Requests omit credentials and the referrer. Hosting providers may retain request metadata. Review Vercel log retention and cost limits before use. Logs are coarse diagnostic counts, not unique visitors, and can include automated traffic. No GA property or tracking script is configured.

## Advertising readiness and controls

**Do not activate with this review.** No publisher ID, ad unit or consent vendor has been supplied. No production database migration is needed for an ad-free release. The ad control remains locked.

- Before applying, verify site ownership, navigation, accurate contact handling, policy review dates, original content, image rights, account eligibility, audience age, legal identity and privacy obligations. Confirm handling of requests to delete data and unsubscribe. Resolve old application dates and review unsupported claims with the provider. Google decides eligibility. No approval or earnings are implied.
- After separate permission, integrate a Google-certified consent management platform appropriate to the target jurisdictions. The local measurement preference is not a certified advertising CMP. Install its adapter before React. The adapter must expose window.ffhConsent.allowed() returning exactly true only for lawful ad requests, subscribe(callback) returning an unsubscribe function and open() for withdrawal. Confirm vendor disclosures, purpose and regional checks, child protections and revocation behavior. Missing consent must always block requests. Update policies, including Google data use and withdrawal instructions, before activation.
- Only after explicit approval, review docs/optional-ads.sql with the database owner and rehearse on staging. It creates one new RLS-protected setting. The public can read only the on/off state. Existing administrators may change the enabled field through the dashboard. The default is off. Do not change existing listing permissions.
- Approved builds require VITE_ADS_APPROVED=true, VITE_ADSENSE_PUBLISHER in the ca-pub format and VITE_ADSENSE_SLOT as a ten-digit unit identifier. The build generates a direct Google ads.txt line only for valid settings. Compare the line to the authorized publisher console. If site verification requires ads.txt before approval, use the DNS or publisher verification process separately with owner approval. Do not invent IDs.
- Use a manual display unit only. Disable Auto ads, overlays, anchor and vignette formats in the publisher console. The only prepared placement follows an article and its editorial links. It reserves 290 px, caps width at 728 px and delays requests until near the viewport. No unit is provided on listings, application buttons, auth, dashboards or planner. Test a denied, granted and withdrawn consent journey and device widths before switching on. No ad placement has been tested with a real vendor.
- To stop ads in an emergency, turn the administrator switch off for subsequent requests, remove the build approval flag and rebuild after authorization. Existing loaded pages may need refreshing. Verify no script requests on a clean load. Preserve decision logs and existing records.

## Commercial review

Require a written review of each partner and date-limited placement. Disclose compensation adjacent to each paid link. For an affiliate placement use a visible label such as “Affiliate link — we may receive a commission” and link attributes rel="sponsored noopener noreferrer". Keep the independent official application link free of tracking and never route it through an affiliate. Label paid cards Sponsored before the heading. Exclude paid ranking from organic filters and matching. Reject guaranteed-admission claims, unnecessary application fees and requests for student documents. Publish only with separate editorial and owner approval.

## References

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Search Console ownership](https://support.google.com/webmasters/answer/9008080)
- [AdSense policies](https://support.google.com/adsense/answer/48182)
- [Google consent management requirements](https://support.google.com/adsense/answer/13554116)
- [Authorized sellers and ads.txt](https://support.google.com/adsense/answer/7532444)
