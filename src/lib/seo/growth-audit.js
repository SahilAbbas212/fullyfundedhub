export function buildGrowthRecommendations(listings = [], posts = []) {
  const findings = [];
  for (const post of posts) {
    const body = String(post.content || '').replace(/<[^>]*>/g, ' ').replace(/[#*_\[\]]/g, ' ');
    const title = String(post.title || '');
    const excerpt = String(post.excerpt || '');
    const url = '/blog/' + encodeURIComponent(post.id);
    const add = (code, severity, message, recommendation) => findings.push({ type: 'Growth', code, severity, page: title || '(Untitled article)', url, message, recommendation });
    if (title.length > 65) add('title_review', 'medium', 'Article title may be truncated in search results', 'Review clarity and search intent. Google may rewrite displayed titles; do not shorten solely to meet a character count.');
    if (excerpt.length > 170) add('snippet_review', 'low', 'Article summary is long', 'Consider a concise, accurate summary that reflects what readers will find; snippets are selected by Google.');
    if (body.trim() && !/\b(eligib|requirement|deadline|apply|application|funding|tuition)\w*/i.test(body)) add('reader_questions', 'low', 'Article may not address common applicant questions', 'Review whether eligibility, funding, deadlines and official application steps are relevant and sufficiently explained. Verify all claims against official sources.');
    if (!/https?:\/\//i.test(String(post.content || ''))) add('source_review', 'low', 'No absolute source link detected in article body', 'Check whether official scholarship or university sources should be cited. Relative links may already exist; verify manually.');
  }
  const titles = new Map();
  for (const row of [...posts, ...listings]) {
    const key = String(row.title || '').trim().toLowerCase();
    if (!key) continue;
    titles.set(key, (titles.get(key) || 0) + 1);
  }
  const duplicateCount = [...titles.values()].filter(n => n > 1).length;
  return { findings, duplicateTitleGroups: duplicateCount, reviewed: posts.length };
}
