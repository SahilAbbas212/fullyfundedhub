// Produces a reviewable execution manifest; never writes to production.
export function buildSeoExecutionPlan(approvalResult, { baseCommit } = {}) {
  if (!approvalResult || !Array.isArray(approvalResult.accepted)) throw new TypeError('Validated approvals required');
  if (typeof baseCommit !== 'string' || !/^[a-f0-9]{40}$/i.test(baseCommit)) throw new Error('Pinned 40-character base commit required');
  const seen = new Set();
  const steps = approvalResult.accepted.map(item => {
    if (!item || item.action !== 'manual_review_required' || typeof item.reviewer !== 'string' || !item.reviewer.trim()) throw new Error('Unreviewed approval');
    if (seen.has(item.id)) throw new Error('Duplicate approval');
    seen.add(item.id);
    const url = new URL(item.url);
    if (url.origin !== 'https://fullyfundedhub.com' || url.search || url.hash) throw new Error('Unsafe target');
    const expected = '<link rel="canonical" href="' + url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '">';
    if (item.proposedTag !== expected) throw new Error('Unexpected patch');
    return { id: item.id, url: url.href, reviewer: item.reviewer, proposedTag: expected, mode: 'manual_patch_review', status: 'pending' };
  });
  return { baseCommit, steps, changesApplied: 0, requires: ['source-template identification', 'owner-approved code diff', 'passing CI', 'deployment verification', 'rollback reference'], note: 'Plan only. No writes or deployment.' };
}
