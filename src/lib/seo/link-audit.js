const ROOT = 'https://fullyfundedhub.com';
const prefix = (path) => path.replace(/\/+$/, '') || '/';

export function extractInternalLinks(markdown = '') {
  const links = new Set();
  const source = String(markdown || '');
  const candidates = [
    ...[...source.matchAll(/\]\(([^)\s]+)(?:\s+["'][^"']+["'])?\)/g)].map(m => m[1]),
    ...[...source.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]),
  ];
  for (const raw of candidates) {
    if (/^(?:#|mailto:|tel:|javascript:|data:|\/\/)/i.test(raw)) continue;
    if (!raw.startsWith('/') && !/^https?:\/\//i.test(raw)) continue;
    try {
      const parsed = new URL(raw, ROOT);
      if (parsed.origin !== ROOT) continue;
      links.add(prefix(parsed.pathname));
    } catch { /* Invalid link handled by content editor, not guessed here. */ }
  }
  return [...links];
}

export function auditInternalLinks(posts, listings) {
  const known = new Set(['/', '/blog', '/opportunities', '/about', '/guides', '/faq', '/contact', '/editorial-policy', '/advertising', '/privacy', '/terms', '/disclaimer', '/cookie-policy', '/planner']);
  for (const row of posts) known.add('/blog/' + encodeURIComponent(row.id));
  for (const row of listings) known.add('/opportunities/' + encodeURIComponent(row.id));
  const findings = [];
  let linksChecked = 0;
  for (const post of posts) {
    const links = extractInternalLinks(post.content);
    linksChecked += links.length;
    for (const target of links) {
      if (known.has(target)) continue;
      // Dynamic guide URLs and non-content routes are not asserted broken without a crawl.
      if (!/^\/(?:blog|opportunities)\//.test(target)) continue;
      findings.push({
        code: 'unresolved_internal_link', severity: 'high',
        message: 'Article links to a page not present in the published catalog',
        recommendation: 'Check whether the target was unpublished, renamed or removed. Verify before changing the link.',
        page: post.title || '(Untitled article)', type: 'Internal links',
        url: '/blog/' + encodeURIComponent(post.id), target,
      });
    }
    if (!links.some(link => link.startsWith('/opportunities/')) && listings.length) {
      findings.push({
        code: 'scholarship_link_opportunity', severity: 'low',
        message: 'Article has no direct link to a scholarship listing',
        recommendation: 'Consider linking to a genuinely relevant published opportunity; do not insert irrelevant links.',
        page: post.title || '(Untitled article)', type: 'Internal links',
        url: '/blog/' + encodeURIComponent(post.id),
      });
    }
  }
  return { posts: posts.length, linksChecked, findings };
}
