const KEY = 'fullyfundedhub:seo-fix-reviews:v1';
const STATUSES = ['pending', 'approved', 'rejected'];
export function readFixReviews(storage) {
  try {
    const value = JSON.parse(storage.getItem(KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).filter(([,status]) => STATUSES.includes(status))) : {};
  } catch { return {}; }
}
export function updateFixReview(storage, reviews, id, status) {
  if (!STATUSES.includes(status)) throw new Error('Invalid review status');
  const next = { ...reviews, [id]: status };
  storage.setItem(KEY, JSON.stringify(next));
  return next;
}
export function approvedFixes(proposals, reviews) {
  return proposals.filter(proposal => reviews[proposal.id] === 'approved');
}
