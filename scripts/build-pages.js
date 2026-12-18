import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { documentHtml, escapeHtml as esc } from './document.js';
import { pages } from './pages.js';
import { guides, guidePath } from '../src/content/guides.js';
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
for (const [path, title, description] of pages) {
  const guide = guides.find((g) => guidePath(g.slug) === path);
  const body = guide
    ? guide.steps
        .map(([h, p]) => '<h2>' + esc(h) + '</h2><p>' + esc(p) + '</p>')
        .join('') +
      '<a href="' +
      esc(guide.source) +
      '">' +
      esc(guide.label) +
      '</a>'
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
      : '';
  emit(path === '/' ? 'index.html' : path.slice(1) + '/index.html', {
    path,
    title,
    description,
    body,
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
