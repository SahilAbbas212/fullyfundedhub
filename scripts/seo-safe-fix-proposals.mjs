// Suggest deterministic changes without modifying production files or content.
// A human must verify target pages and approve any generated proposal.
export function proposeSeoFixes(results) {
  return results.flatMap(page => (page.findings || []).flatMap(code => {
    if (code !== 'missing_canonical') return [];
    let parsed;
    try { parsed = new URL(page.url); } catch { return []; }
    if (parsed.origin !== 'https://fullyfundedhub.com' || parsed.search || parsed.hash) return [];
    return [{
      id: 'canonical:' + parsed.pathname,
      url: parsed.href,
      issue: code,
      proposedTag: '<link rel="canonical" href="' + parsed.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '">',
      status: 'needs_approval',
      instructions: 'Check redirects, indexing intent, and page template before adding the canonical tag. This is a proposal, not a deployed fix.',
    }];
  }));
}
