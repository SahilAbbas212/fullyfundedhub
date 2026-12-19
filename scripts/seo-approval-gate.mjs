// Strict approval gate for SEO proposals. No content writes or deployments.
const ORIGIN = 'https://fullyfundedhub.com';
export function validateSeoApprovals(proposals, approvals) {
  if (!Array.isArray(proposals) || !Array.isArray(approvals)) throw new TypeError('Expected proposal and approval arrays');
  const byId = new Map(proposals.map(p => [p.id, p]));
  const seen = new Set();
  const accepted = [];
  const rejected = [];
  for (const entry of approvals) {
    const id = entry?.id;
    if (typeof id !== 'string' || seen.has(id)) { rejected.push({ id: id ?? null, reason: 'invalid_or_duplicate_id' }); continue; }
    seen.add(id);
    const proposal = byId.get(id);
    if (!proposal) { rejected.push({ id, reason: 'proposal_not_found' }); continue; }
    if (entry.approved !== true || typeof entry.reviewer !== 'string' || !entry.reviewer.trim()) { rejected.push({ id, reason: 'explicit_approval_and_reviewer_required' }); continue; }
    let url;
    try { url = new URL(proposal.url); } catch { rejected.push({ id, reason: 'invalid_url' }); continue; }
    if (url.origin !== ORIGIN || url.search || url.hash || proposal.issue !== 'missing_canonical' || proposal.status !== 'needs_approval') {
      rejected.push({ id, reason: 'unsafe_or_unsupported_proposal' }); continue;
    }
    const expected = '<link rel="canonical" href="' + url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '">';
    if (proposal.proposedTag !== expected) { rejected.push({ id, reason: 'proposal_changed_since_review' }); continue; }
    accepted.push({ id, url: url.href, reviewer: entry.reviewer.trim(), action: 'manual_review_required', proposedTag: expected });
  }
  return { accepted, rejected, applied: 0, note: 'Approval validation only. No website or database edits were made.' };
}
