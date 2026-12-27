import { renderTutorial } from './render-tutorial.js';
import { hungaryTutorial } from '../src/content/tutorials.js';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { documentHtml, escapeHtml as esc } from './document.js';
import { pages } from './pages.js';
import { pakistanLinks, guideBreadcrumbs, guides, guidePath, featuredGuides } from '../src/content/guides.js';
import { homeHeading, homeIntro, homeSearchResources } from '../src/content/home-search.js';
import { renderHomeResources } from './render-home-resources.js';
import { adSetup } from '../src/lib/commerce.js';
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
const directories = existsSync('directory-links.local')
  ? JSON.parse(readFileSync('directory-links.local', 'utf8')) : {};
for (const [path, title, description] of pages) {
  const links = (directories[path] || [])
    .filter(row => row.title?.trim() && /^[a-z0-9-]+$/i.test(row.id))
    .map(row => '<li><a href="' + path + '/' + row.id + '">' + esc(row.title) + '</a></li>')
    .join('');
  const guide = guides.find((g) => guidePath(g.slug) === path);
  const body = guide
    ? (guide.slug === 'pakistan' ? '<h2>Find your scholarship route</h2><p>Degree searches include international listings. Confirm Pakistani eligibility with each provider.</p><ul>' +
        pakistanLinks.map(([label, href]) => '<li><a href="' + esc(href) + '">' + esc(label) + '</a></li>').join('') + '</ul>' : '') +
      (guide.slug === 'hungary' ? renderTutorial(hungaryTutorial) : '') +
      guide.steps
        .map(([h, p]) => '<h2>' + esc(h) + '</h2><p>' + esc(p) + '</p>')
        .join('') +
      '<a href="' +
      esc(guide.source) +
      '">' +
      esc(guide.label) +
      '</a>' + (guide.additionalSources || []).map(source => '<p><a href="' + esc(source.url) + '">' + esc(source.label) + '</a></p>').join('') + (guide.checked ? '<p>Source notes checked ' + esc(guide.checked) + '.</p>' : '') + '<p><a href="/opportunities?' + esc(guide.filter) + '">Browse relevant scholarships</a> · <a href="' + guidePath(guide.related) + '">Read ' + esc(guides.find(g => g.slug === guide.related).title) + '</a></p>'
    : path === '/guides'
      ? guides
          .map(
            (g) =>
              '<p><a href="' +
              guidePath(g.slug) +
              '">' +
              esc(g.title) +
              '</a></p>',
          )
          .join('')
      : path === '/' ? '<p>' + esc(homeIntro) + '</p><p><a href="/opportunities?funding_type=Full">Browse fully funded opportunities</a></p><h2>How it works</h2><p>Discover opportunities, confirm eligibility and closing dates with the official provider, and plan your applications.</p><h2>Scholarship application guides</h2><ul>' + featuredGuides.map(g => '<li><a href="' + guidePath(g.slug) + '">' + esc(g.title) + '</a></li>').join('') + '</ul>' + renderHomeResources(homeSearchResources)
      : path === '/opportunities' ? '<h2>Explore the funding directory</h2><p>Search scholarships and internships by country, degree level and field of study. Compare tuition and living support, and check each provider’s requirements and closing time before applying.</p><p><a href="/guides">Explore scholarship guides</a> for help comparing funding and eligibility.</p>'
      : '';
  emit(path === '/' ? 'index.html' : path.slice(1) + '/index.html', {
    path,
    title,
    description,
    body: links ? body + '<ul>' + links + '</ul>' : body,
    graph: guide ? guideBreadcrumbs(guide) : null,
    heading: path === '/' ? homeHeading.join(' ') : title,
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
