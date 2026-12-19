const finding = (code, severity, message, recommendation, url = '/') => ({ code, severity, message, recommendation, url, page: url, type: 'Technical' });
export function auditTechnical({ sitemap = '', robots = '', homepage = '', status = 200, headers = {} } = {}) {
  const issues = [];
  const add = (...args) => issues.push(finding(...args));
  if (status !== 200) add('homepage_status', 'critical', 'Homepage did not return HTTP 200', 'Investigate hosting and redirects before making changes.');
  if (!/<urlset\b/i.test(sitemap)) add('sitemap_missing', 'high', 'Sitemap XML is unavailable or malformed', 'Inspect /sitemap.xml and its generation process.', '/sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m => m[1].trim());
  if (locs.length !== new Set(locs).size) add('sitemap_duplicates', 'medium', 'Sitemap contains duplicate URLs', 'Deduplicate sitemap entries without changing public URLs.', '/sitemap.xml');
  if (locs.some(u => !u.startsWith('https://fullyfundedhub.com/'))) add('sitemap_origin', 'high', 'Sitemap contains URLs outside the canonical site origin', 'Review canonical host and sitemap URLs.', '/sitemap.xml');
  if (!/Sitemap:\s*https:\/\/fullyfundedhub\.com\/sitemap\.xml/i.test(robots)) add('robots_sitemap', 'medium', 'robots.txt does not reference the canonical sitemap', 'Add the canonical sitemap directive after review.', '/robots.txt');
  if (/^Disallow:\s*\/\s*$/im.test(robots)) add('robots_block', 'critical', 'robots.txt may block the entire website', 'Review the affected user-agent group and restore intended crawling rules.', '/robots.txt');
  if (!/<title\b[^>]*>[^<]+<\/title>/i.test(homepage)) add('homepage_title', 'high', 'Homepage HTML has no readable title', 'Render a unique homepage title in server-delivered HTML.');
  if (!/<meta\b[^>]*name=["']description["']/i.test(homepage)) add('homepage_description', 'medium', 'Homepage HTML lacks a meta description', 'Provide an accurate homepage description.');
  if (/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(homepage)) add('homepage_noindex', 'critical', 'Homepage contains a noindex directive', 'Verify whether this indexing restriction is intentional.');
  if (!/<link\b[^>]*rel=["']canonical["']/i.test(homepage)) add('homepage_canonical', 'medium', 'Homepage HTML lacks a canonical link', 'Inspect client and server rendering before adding a canonical tag.');
  if (!/application\/ld\+json/i.test(homepage)) add('homepage_schema', 'low', 'No JSON-LD found in initial homepage HTML', 'Check client-rendered structured data before adding any new markup.');
  if (String(headers['x-robots-tag'] ?? '').toLowerCase().includes('noindex')) add('header_noindex', 'critical', 'Homepage response includes X-Robots-Tag noindex', 'Remove only if indexing should be allowed.');
  return { urls: locs.length, findings: issues };
}
