const ORIGIN = 'https://fullyfundedhub.com';
const issue = (code, severity, url, message, recommendation) => ({ code, severity, url, page: url, message, recommendation, type: 'Public page crawl' });
export function inspectPublicPage({ url, status, html = '', headers = {} }) {
  const issues = [];
  const add = (code, severity, message, recommendation) => issues.push(issue(code, severity, url, message, recommendation));
  if (status !== 200) { add('page_http', 'high', 'Page returned HTTP ' + status, 'Check the URL and server response.'); return issues; }
  if (!/<title\\b[^>]*>\\s*[^<\\s][^<]*<\\/title>/i.test(html)) add('page_title', 'high', 'No title in initial HTML', 'Verify server-rendered title and client-side metadata before changing code.');
  if (!/<meta\\b(?=[^>]*name=["']description["'])[^>]*content=["'][^"']+/i.test(html)) add('page_description', 'medium', 'No populated description in initial HTML', 'Verify client-side metadata and add an accurate unique description if needed.');
  const canonical = html.match(/<link\\b(?=[^>]*rel=["']canonical["'])[^>]*href=["']([^"']+)["']/i)?.[1];
  if (!canonical) add('page_canonical', 'medium', 'No canonical in initial HTML', 'Confirm canonical is provided after rendering before changing markup.');
  else { try { const target = new URL(canonical, ORIGIN); if (target.origin !== ORIGIN) add('page_canonical_origin', 'high', 'Canonical points outside the production origin', 'Review whether the cross-origin canonical is intentional.'); } catch { add('page_canonical_invalid', 'high', 'Canonical URL is invalid', 'Fix canonical URL after review.'); } }
  if (/<meta\\b(?=[^>]*name=["']robots["'])[^>]*content=["'][^"']*noindex/i.test(html) || String(headers['x-robots-tag'] || '').toLowerCase().includes('noindex')) add('page_noindex', 'high', 'Page includes a noindex directive', 'Verify whether indexing should be allowed.');
  return issues;
}
export function sitemapUrls(xml, limit = 30) {
  const urls = [...xml.matchAll(/<loc>\\s*([^<]+)\\s*<\\/loc>/gi)].map(match => match[1].trim());
  return [...new Set(urls)].filter(value => { try { const url = new URL(value); return url.origin === ORIGIN && !url.search && !url.hash; } catch { return false; } }).slice(0, limit);
}
export async function crawlPublicPages({ fetchPage, sitemap, limit = 30 }) {
  const urls = sitemapUrls(sitemap, Math.min(Math.max(1, limit), 30));
  const findings = [];
  const checked = [];
  for (const url of urls) {
    try {
      const response = await fetchPage(url);
      checked.push({ url, status: response.status });
      findings.push(...inspectPublicPage({ url, status: response.status, html: await response.text(), headers: { 'x-robots-tag': response.headers?.get?.('x-robots-tag') || '' } }));
    } catch {
      checked.push({ url, status: 'unavailable' });
      findings.push(issue('page_fetch_failed', 'medium', url, 'Unable to inspect page', 'Retry the crawl and inspect network errors.'));
    }
  }
  return { checked, findings, total: urls.length };
}
