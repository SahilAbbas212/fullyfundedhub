// Read-only triage: never modify published content or claim an issue was fixed.
export function classifySeoFinding(code, url) {
  const rules = {
    missing_description: ['needs_approval', 'Review and add an accurate page-specific meta description.', 'medium'],
    duplicate_title_review: ['needs_approval', 'Check whether titles describe distinct pages; revise only if needed.', 'medium'],
    canonical_mismatch_review: ['needs_approval', 'Check whether cross-page canonical is intentional before changing.', 'high'],
    invalid_canonical: ['needs_approval', 'Verify canonical target and correct invalid URL after review.', 'high'],
    missing_title: ['needs_approval', 'Review page-specific title and template; add an accurate, unique HTML title.', 'medium'],
    missing_canonical: ['needs_approval', 'Confirm preferred indexable URL and redirects, then add a canonical tag via reviewed code change.', 'high'],
    noindex: ['needs_approval', 'Check whether noindex is intentional before changing robots directives.', 'high'],
    fetch_failed: ['owner_action', 'Retry URL and inspect availability/network logs; do not infer the page is broken from one failure.', 'medium'],
  };
  const rule = rules[code] || (code.startsWith('http_') ? ['owner_action', 'Investigate response status, redirects and server logs; retry before editing links.', 'high'] : ['owner_action', 'Inspect page and verify the finding manually.', 'medium']);
  return { url, code, category: rule[0], action: rule[1], priority: rule[2], status: 'open' };
}

export function buildSeoTriage(results) {
  const items = results.flatMap(page => (page.findings || []).map(code => classifySeoFinding(code, page.url)));
  const counts = { safe_auto_fix: 0, needs_approval: 0, owner_action: 0 };
  for (const item of items) counts[item.category] += 1;
  return { items, counts, note: 'No automatic content or code changes were applied. All items are recommendations pending verification.' };
}

export function formatSeoTriageMarkdown(triage) {
  const headings = { safe_auto_fix: 'Safe automatic fixes (none enabled)', needs_approval: 'Review and approval required', owner_action: 'Owner action required' };
  const lines = ['# Weekly SEO correction queue', '', triage.note, ''];
  for (const [category, heading] of Object.entries(headings)) {
    lines.push('## ' + heading, '');
    const items = triage.items.filter(item => item.category === category);
    if (!items.length) lines.push('No findings in this category.', '');
    else for (const item of items) lines.push('- **' + item.priority.toUpperCase() + '** ' + item.code + ' — ' + item.url + '\n  - ' + item.action);
    lines.push('');
  }
  return lines.join('\n') + '\n';
}
