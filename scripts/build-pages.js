import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { documentHtml, escapeHtml as esc } from './document.js';
import { pages } from './pages.js';
import { pakistanLinks, guides, guidePath, featuredGuides, guideGroups } from '../src/content/guides.js';
import { renderTutorial } from './render-tutorial.js';
import { renderDeadlineCalendar } from './render-deadline-calendar.js';
import { hungaryTutorial } from '../src/content/tutorials.js';
import { homeHeading, homeIntro, homeSearchResources } from '../src/content/home-search.js';
import { renderHomeResources } from './render-home-resources.js';
import { adSetup } from '../src/lib/commerce.js';
import { trustBody } from './prerender-trust.js';
import { breadcrumbList, graph, itemList, webPage } from '../src/lib/structured-data.js';
import { loadEnv } from 'vite';
const dir = resolve(process.argv[2] || 'dist');
const env = loadEnv('production', process.cwd(), 'VITE_');
let shell = readFileSync(resolve(dir, 'index.html'), 'utf8');
const verification = env.VITE_SEARCH_CONSOLE_VERIFICATION;
if (verification && /^[A-Za-z0-9_-]{12,150}$/.test(verification))
  shell = shell.replace(
    '</head>',
    '<meta name="google-site-verification" content="' +
      verification +
      '" /></head>',
  );
writeFileSync(resolve(dir, 'route-shell.html'), shell);
const ad = adSetup(env);
if (ad)
  writeFileSync(
    resolve(dir, 'ads.txt'),
    'google.com, ' + ad.publisher.slice(3) + ', DIRECT, f08c47fec0942fa0\n',
  );
function emit(file, options) {
  const target = resolve(dir, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, documentHtml(shell, options));
}
// Crawler-visible listing links for /opportunities and /blog initial HTML
// (orphan fix: previously zero listing links without JS). Pages still emit
// without Supabase env, but retrieval failure is LOUD: build-log errors,
// per-section counts in dist/build-status.json, and a failing build when
// BUILD_REQUIRE_LISTING_LINKS=1. Retrieval uses the anon publishable key
// (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY via public-client)
// and assumes anon RLS allows SELECT on published rows only.
async function listingLinks() {
  const { collectListingLinks } = await import('./listing-links.js');
  let clientPromise;
  const load = (table, columns) => async () => {
    clientPromise ??= (async () => {
      const { publicClient } = await import('./public-client.js');
      const { publishedPagesMaybeSlug } = await import('./reader.js');
      return { client: publicClient(), publishedPagesMaybeSlug };
    })();
    const { client, publishedPagesMaybeSlug } = await clientPromise;
    return publishedPagesMaybeSlug(client, table, columns);
  };
  return collectListingLinks({
    loadOpportunities: load('opportunities', 'id,title,country,degree_level,deadline'),
    loadPosts: load('blog_posts', 'id,title'),
  });
}
// Prerendered H1 must match the React H1, not the SEO <title>.
const HEADINGS = {
  '/': homeHeading.join(' '),
  '/opportunities': 'All Opportunities',
  '/blog': 'Study Abroad Blog',
  '/about': 'Built by a student, for students.',
  '/contact': 'Get in touch',
  '/faq': 'Frequently Asked Questions',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms & Conditions',
  '/disclaimer': 'Disclaimer',
  '/cookie-policy': 'Cookie Policy',
  '/advertising': 'Advertising and partnerships',
  '/editorial-policy': 'Editorial policy',
  '/guides': 'Scholarship guides: deadlines, fees and funding checks',
};
const listings = await listingLinks();
{
  const { buildStatusArtifact } = await import('./listing-links.js');
  writeFileSync(
    resolve(dir, 'build-status.json'),
    JSON.stringify(buildStatusArtifact(listings.status, env), null, 2) + '\n',
  );
}
for (const [path, title, description] of pages) {
  const guide = guides.find((g) => guidePath(g.slug) === path);
  const body = guide
    ? (guide.slug === 'pakistan' ? '<h2>Find your scholarship route</h2><p>Degree searches include international listings. Confirm Pakistani eligibility with each provider.</p><ul>' +
        pakistanLinks.map(([label, href]) => '<li><a href="' + esc(href) + '">' + esc(label) + '</a></li>').join('') + '</ul>' : '') +
      (guide.slug === 'hungary' ? renderTutorial(hungaryTutorial) : '') +
      (guide.slug === 'deadline-calendar' ? renderDeadlineCalendar() : '') +
      guide.steps
        .map(([h, p]) => '<h2>' + esc(h) + '</h2><p>' + esc(p) + '</p>')
        .join('') +
      '<a href="' +
      esc(guide.source) +
      '">' +
      esc(guide.label) +
      '</a>' + (guide.additionalSources || []).map(source => '<p><a href="' + esc(source.url) + '">' + esc(source.label) + '</a></p>').join('') + (guide.checked ? '<p>Source notes checked ' + esc(guide.checked) + '.</p>' : '') + '<h2>Related guides</h2><ul>' + (guide.links || []).map(link => '<li><a href="' + guidePath(link.slug) + '">' + esc(link.label) + '</a></li>').join('') + '</ul><p><a href="/opportunities?' + esc(guide.filter) + '">Browse relevant scholarships</a> · <a href="/opportunities">All opportunities</a> · <a href="/planner">Plan applications</a></p>'
    : path === '/guides'
      ? guideGroups
          .map(([heading, group]) =>
            '<h2>' + esc(heading) + '</h2>' + group
              .map((g) => '<p><a href="' + guidePath(g.slug) + '">' + esc(g.title) + '</a></p>')
              .join(''))
          .join('')
      : path === '/' ? '<p>' + esc(homeIntro) + '</p><p><a href="/opportunities?funding_type=Full">Browse fully funded opportunities</a></p><h2>How it works</h2><p>Discover opportunities, confirm eligibility and closing dates with the official provider, and plan your applications.</p><h2>Scholarship application guides</h2><ul>' + featuredGuides.map(g => '<li><a href="' + guidePath(g.slug) + '">' + esc(g.title) + '</a></li>').join('') + '</ul>' + renderHomeResources(homeSearchResources)
      : path === '/opportunities' ? '<h2>Explore the funding directory</h2><p>Search scholarships and internships by country, degree level and field of study. Compare tuition and living support, and check each provider’s requirements and closing time before applying.</p><p><a href="/guides">Explore scholarship guides</a> for help comparing funding and eligibility.</p>' + listings.opportunities
      : path === '/blog' ? '<p>Practical advice on scholarships, application essays, interviews, funding and visas.</p>' + listings.blog + '<p><a href="/guides">Explore scholarship guides</a></p>'
      : trustBody(path);
  const pageGraph = graph(
    webPage({ name: guide ? guide.title : title, path, description, dateModified: guide?.checked }),
    guide
      ? breadcrumbList([['Home', '/'], ['Field guides', '/guides'], [guide.title, path]])
      : null,
    path === '/guides'
      ? itemList(guides.map((g) => [g.title, guidePath(g.slug)]))
      : path === '/opportunities' && listings.opportunityItems.length
        ? itemList(listings.opportunityItems)
        : path === '/blog' && listings.blogItems.length
          ? itemList(listings.blogItems)
          : null,
  );
  emit(path === '/' ? 'index.html' : path.slice(1) + '/index.html', {
    path,
    title,
    description,
    body,
    graph: pageGraph,
    heading: HEADINGS[path] || (guide ? guide.title : title.replace(/ — FullyFundedHub$/, '')),
  });
}
emit('private.html', {
  title: 'Student workspace — FullyFundedHub',
  description: 'Account and planning tools.',
});
emit('404.html', {
  title: 'Page not found — FullyFundedHub',
  description: 'This page is unavailable.',
});

if (process.env.BUILD_REQUIRE_LISTING_LINKS === '1'
  && (!listings.status.ok || listings.status.opportunityLinks === 0)) {
  console.error('[build-pages] ERROR: BUILD_REQUIRE_LISTING_LINKS=1 but listing retrieval '
    + `did not emit opportunity links (opportunities=${listings.status.opportunityLinks} `
    + `blog=${listings.status.blogLinks}); see dist/build-status.json.`);
  process.exitCode = 1;
}
