const FIXES = {
  page_title: ['Add or correct the page title in the server-rendered page template.', 'code'],
  page_description: ['Write an accurate, unique meta description for this page.', 'editorial'],
  page_canonical: ['Add a canonical URL matching the intended public page.', 'code'],
  page_canonical_invalid: ['Correct the invalid canonical URL.', 'code'],
  page_canonical_origin: ['Review the cross-origin canonical and use the intended public URL.', 'review'],
  page_noindex: ['Review indexing intent before removing noindex.', 'review'],
  page_http: ['Inspect routing, redirects and server response for this URL.', 'review'],
  page_fetch_failed: ['Retry the scan and investigate network or access errors.', 'review'],
  homepage_title: ['Add a unique title to the homepage template.', 'code'],
  homepage_description: ['Write a relevant homepage description.', 'editorial'],
  homepage_canonical: ['Add the intended homepage canonical URL.', 'code'],
  sitemap_missing: ['Repair sitemap generation or serving.', 'code'],
  sitemap_duplicates: ['Remove duplicate sitemap entries.', 'code'],
  robots_block: ['Review robots.txt user-agent rules before changing crawl restrictions.', 'review'],
  header_noindex: ['Check response headers and intended indexing rules.', 'review'],
};
export function buildSeoFixProposals(findings = []) {
  return findings.map((finding, index) => {
    const code = finding.code || finding.id || '';
    const [suggestion, mode] = FIXES[code] || [finding.recommendation || 'Review this issue and verify the correct change.', 'review'];
    return {
      id: String(index) + ':' + code + ':' + (finding.url || finding.page || ''),
      code,
      severity: finding.severity || 'medium',
      page: finding.url || finding.page || '/',
      issue: finding.message || finding.issue || code || 'SEO review',
      proposedFix: suggestion,
      mode,
      requiresApproval: true,
      status: 'proposed',
    };
  });
}
export function exportSeoFixProposalsCsv(proposals) {
  const escape = value => '"' + String(value ?? '').replaceAll('"', '""').replaceAll(/^[=+@-]/, "'$&") + '"';
  return ['Severity,Page,Issue,Proposed fix,Category,Status', ...proposals.map(p => [p.severity,p.page,p.issue,p.proposedFix,p.mode,p.status].map(escape).join(','))].join('\n');
}
