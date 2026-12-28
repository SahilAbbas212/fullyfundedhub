import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seoTitle, metaDescription, canonicalPath } from '../src/lib/metadata.js';
import { breadcrumbList, graph, itemList, article, validateJsonLd, webPage } from '../src/lib/structured-data.js';
import { renderSitemap, validLastmod } from '../scripts/sitemap.js';
import { documentHtml } from '../scripts/document.js';
import { detailRedirect } from '../src/lib/slug.js';
import { pages } from '../scripts/pages.js';

test('titles/descriptions are unique and within length budget', () => {
  const titles = pages.map(([, t]) => t);
  const descriptions = pages.map(([, , d]) => metaDescription(d));
  assert.equal(new Set(titles).size, titles.length);
  assert.equal(new Set(descriptions).size, descriptions.length);
  for (const t of titles) assert.ok(t.length <= 65, `${t} (${t.length})`);
  for (const d of descriptions) assert.ok(d.length <= 155, d);
  assert.ok(seoTitle('x'.repeat(90)).length <= 65);
  assert.equal(metaDescription('word '.repeat(60)).endsWith('…'), true);
});

test('canonical path strips query and trailing slash', () => {
  assert.equal(canonicalPath('/opportunities?q=ai&funding_type=Full'), '/opportunities');
  assert.equal(canonicalPath('/guides/'), '/guides');
  assert.equal(canonicalPath('/'), '/');
  assert.equal(canonicalPath('blog'), '/blog');
});

test('sitemap lastmod is a real, non-future date or omitted; URLs deduped', () => {
  assert.equal(validLastmod('2026-02-30', '2026-12-28'), undefined);
  assert.equal(validLastmod('not-a-date', '2026-12-28'), undefined);
  assert.equal(validLastmod('2999-01-01', '2026-12-28'), undefined);
  assert.equal(validLastmod('2026-12-27T10:00:00Z', '2026-12-28'), '2026-12-27');
  const row = { id: '123e4567-e89b-12d3-a456-426614174000', slug: 'kaist-2027', updated_at: '2026-12-20' };
  const xml = renderSitemap([row, { ...row, updated_at: '2026-12-27' }, { title: 'no id' }], [], '2026-12-28');
  assert.equal(xml.match(/kaist-2027/g).length, 1);
  assert.ok(xml.includes('<lastmod>2026-12-27</lastmod>'));
  assert.ok(!xml.includes('undefined'));
  assert.ok(!xml.includes('<priority>'));
});

test('JSON-LD builders validate; invalid graphs are flagged', () => {
  const good = graph(
    webPage({ name: 'Guides', path: '/guides', description: 'x' }),
    breadcrumbList([['Home', '/'], ['Guides', '/guides']]),
    itemList([['Pakistan', '/guides/pakistan']]),
  );
  assert.deepEqual(validateJsonLd(good), []);
  assert.deepEqual(validateJsonLd(graph(article({ headline: 'Post', path: '/blog/post', author: 'A' }))), []);
  assert.ok(validateJsonLd({ '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [{ position: 2, name: 'x', item: '/relative' }] }] }).length >= 2);
  assert.ok(validateJsonLd(graph(webPage({ name: 'a', path: '/a' }), webPage({ name: 'b', path: '/b' }))).some((i) => i.includes('duplicate')));
});

test('static shell JSON-LD parses and validates (Organization + WebSite)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 2);
  for (const [, json] of blocks) assert.deepEqual(validateJsonLd(JSON.parse(json)), []);
});

test('detail redirect is single-hop and loop-free', () => {
  const id = '123e4567-e89b-12d3-a456-426614174000';
  assert.equal(detailRedirect('opportunities', id, { id, slug: 'kaist-2027' }), '/opportunities/kaist-2027');
  assert.equal(detailRedirect('opportunities', 'kaist-2027', { id, slug: 'kaist-2027' }), null);
  assert.equal(detailRedirect('opportunities', id, { id }), null);
  assert.equal(detailRedirect('blog', id, null), null);
  // Regression: a slug-less row missing its id must not redirect to /undefined.
  assert.equal(detailRedirect('blog', id, { title: 'Fixture' }), null);
  assert.equal(detailRedirect('blog', id, { slug: 'Not A Slug!' }), null);
});

test('private/404 documents are noindex with no canonical or og:url', () => {
  const shell = '<html><head><title>Default</title><meta property="og:url" content="https://fullyfundedhub.com/" /><meta name="description" content="d" /></head><body><div id="root"></div></body></html>';
  const html = documentHtml(shell, { title: 'Private', description: 'x'.repeat(300) });
  assert.ok(html.includes('noindex, nofollow'));
  assert.ok(!html.includes('rel="canonical"'));
  assert.ok(!html.includes('og:url'));
  const desc = html.match(/name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length <= 155);
});

test('private routes are robots-disallowed and X-Robots-Tag protected', () => {
  const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const path of ['/admin', '/dashboard', '/planner', '/login', '/register', '/forgot-password', '/reset-password']) {
    assert.ok(robots.includes(`Disallow: ${path}`), path);
    const header = vercel.headers.find((h) => h.source === path || h.source === path + '/:path*');
    assert.ok(header?.headers.some((h) => h.key === 'X-Robots-Tag' && h.value.includes('noindex')), path);
  }
  // Rewrite destinations must not themselves be rewrite sources (no loops).
  const sources = new Set(vercel.rewrites.map((r) => r.source));
  for (const r of vercel.rewrites) assert.ok(!sources.has(r.destination.split('?')[0]), r.destination);
});
