// Read-only verification of approved canonical corrections on live pages.
// No production writes, deployment, or automatic merge.
export async function verifyCanonicalFixes(approved, { fetchPage = fetch } = {}) {
  if (!Array.isArray(approved)) throw new TypeError('Expected approved entries');
  const results = [];
  for (const entry of approved.slice(0, 120)) {
    let url;
    try { url = new URL(entry.url); } catch { results.push({ id: entry.id, status: 'invalid_url' }); continue; }
    if (url.origin !== 'https://fullyfundedhub.com' || url.search || url.hash || entry.action !== 'manual_review_required') {
      results.push({ id: entry.id, status: 'not_authorized' }); continue;
    }
    try {
      const response = await fetchPage(url.href, { redirect: 'follow', signal: AbortSignal.timeout(12000) });
      if (!response.ok) { results.push({ id: entry.id, url: url.href, status: 'http_error', httpStatus: response.status }); continue; }
      if (new URL(response.url || url.href).origin !== url.origin) { results.push({ id: entry.id, url: url.href, status: 'cross_origin_redirect' }); continue; }
      const html = await response.text();
      const head = html.match(/<head\\b[^>]*>([\\s\\S]*?)<\\/head>/i)?.[1] || '';
      const tags = [...head.matchAll(/<link\\b[^>]*>/gi)].map(x => x[0]);
      const canonicals = tags.filter(tag => /\\brel\\s*=\\s*(["'])canonical\\1/i.test(tag));
      const href = canonicals[0]?.match(/\\bhref\\s*=\\s*(["'])(.*?)\\1/i)?.[2];
      const status = canonicals.length === 1 && href && new URL(href, url.href).href === url.href ? 'verified' : 'needs_review';
      results.push({ id: entry.id, url: url.href, status, canonicalCount: canonicals.length });
    } catch (error) { results.push({ id: entry.id, url: url.href, status: 'fetch_error', message: String(error?.message || error) }); }
  }
  return { checked: results.length, verified: results.filter(x => x.status === 'verified').length, results, changesApplied: 0 };
}
