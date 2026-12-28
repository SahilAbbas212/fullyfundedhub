import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { staticPageMetadata } from '../src/content/static-pages.js';
import { pages } from '../scripts/pages.js';
import { webPage } from '../src/lib/structured-data.js';

test('prerender static metadata matches the shared React metadata exactly', () => {
  for (const [path, meta] of Object.entries(staticPageMetadata)) {
    const page = pages.find(([p]) => p === path);
    assert.deepEqual(page.slice(1), [meta.title, meta.description], path);
    assert.ok(meta.title.length <= 65 && meta.description.length <= 155, path);
  }
});

test('index.html has no deprecated SearchAction to a noindex search URL', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(!html.includes('SearchAction'));
  assert.ok(html.includes('og:locale'));
});

test('webPage schema carries dateModified only when a real checked date exists', () => {
  assert.equal(webPage({ name: 'x', path: '/guides/hungary', dateModified: '2026-12-28' }).dateModified, '2026-12-28');
  assert.ok(!('dateModified' in webPage({ name: 'x', path: '/guides/pakistan' })));
});

test('manifest icons are square at their declared sizes', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  for (const icon of manifest.icons) {
    const buf = readFileSync(new URL('../public' + icon.src, import.meta.url));
    if (icon.type === 'image/svg+xml') {
      const viewBox = buf.toString('utf8').match(/viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/);
      assert.ok(viewBox, icon.src + ' missing viewBox');
      assert.equal(viewBox[3], viewBox[4], icon.src + ' not square');
      assert.equal(icon.sizes, 'any', icon.src + ' SVG sizes must be any');
    } else {
      assert.equal(buf.readUInt32BE(16), buf.readUInt32BE(20), icon.src + ' not square');
      assert.equal(`${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`, icon.sizes);
    }
  }
});
