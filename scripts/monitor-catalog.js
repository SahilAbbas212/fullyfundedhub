import { readFileSync } from 'node:fs';
import { publicClient, publishedPages } from './public-client.js';
import { report, seoChecks } from './editorial.js';
const client = publicClient();
async function page(path) {
  try {
    const r = await fetch('https://fullyfundedhub.com/' + path, {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (r.ok) return await r.text();
  } catch {
    /* Missing content is reported by the SEO checks. */
  }
  return '';
}
const [rows, posts, xml, robots, home] = await Promise.all([
  publishedPages(
    client,
    'opportunities',
    'id,title,organization,country,deadline,application_url,funding_type,funding_amount',
  ),
  publishedPages(client, 'blog_posts', 'id'),
  page('sitemap.xml'),
  page('robots.txt'),
  page(''),
]);
const scan = JSON.parse(
  readFileSync(process.argv[2] || 'sources.json', 'utf8'),
);
const liveIssues = seoChecks(rows, posts, { xml, robots, home });
let issues = liveIssues;
if (process.argv.includes('--candidate')) {
  if (process.env.GITHUB_REF === 'refs/heads/main')
    throw new Error('Production monitoring requires the live sitemap');
  const { candidateSitemap } = await import('./rehearse-sitemap.js');
  issues = seoChecks(rows, posts, { xml: await candidateSitemap(), robots, home });
  console.error('Live health findings before release:', liveIssues);
}
const result = report(rows, scan, issues);
console.log(JSON.stringify(result));
