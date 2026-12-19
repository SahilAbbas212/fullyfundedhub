import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Static contract tests for the Vercel document route: no database or network required.
const handler = readFileSync(new URL('../api/document.js', import.meta.url), 'utf8');
const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

test('dynamic blog and opportunity routes reach the document handler', () => {
  for (const section of ['blog', 'opportunities']) {
    assert.ok(config.rewrites.some(rule => rule.source === '/' + section + '/:id' && rule.destination === '/api/document?section=' + section + '&id=:id'));
  }
});

test('missing or unpublished records produce HTTP 404 and noindex', () => {
  assert.match(handler, /res\.setHeader\('X-Robots-Tag', 'noindex'\)/);
  assert.match(handler, /send\(404, await readFile\('dist\/404\.html', 'utf8'\)\)/);
  assert.match(handler, /if \(!data\) return await missing\(\)/);
  assert.match(handler, /\.eq\(article \? 'published' : 'status', article \? true : 'published'\)/);
});

test('backend errors are temporary failures rather than fake success', () => {
  assert.match(handler, /return send\(503,/);
  assert.match(handler, /res\.setHeader\('Retry-After', '120'\)/);
});
