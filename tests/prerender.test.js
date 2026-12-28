import test from 'node:test';
import assert from 'node:assert/strict';
import { trustBody } from '../scripts/prerender-trust.js';
import { documentHtml, seoTitle } from '../scripts/document.js';
import { renderSitemap } from '../scripts/sitemap.js';

const words = (html) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

test('trust templates prerender substantive body text', () => {
  for (const path of ['/about', '/contact', '/faq', '/privacy', '/terms', '/disclaimer', '/cookie-policy', '/advertising', '/editorial-policy']) {
    assert.ok(words(trustBody(path)) >= 60, `${path}: ${words(trustBody(path))} words`);
  }
});

test('initial HTML carries footer policy links (orphan fix)', () => {
  const shell = '<html><head><title>Default</title></head><body><div id="root"></div></body></html>';
  const html = documentHtml(shell, { path: '/about', title: 'About', description: 'x', body: trustBody('/about') });
  for (const href of ['/privacy', '/terms', '/editorial-policy', '/cookie-policy', '/disclaimer', '/advertising', '/faq', '/contact']) {
    assert.ok(html.includes(`href="${href}"`), href);
  }
});

test('seoTitle shortens long titles, keeps short ones branded', () => {
  assert.equal(seoTitle('About FullyFundedHub'), 'About FullyFundedHub — FullyFundedHub');
  const long = seoTitle('Stipendium Hungaricum Scholarship 2027/28 for International Students in Hungary — Fully Funded');
  assert.ok(long.length <= 66, long);
  assert.ok(!long.includes('FullyFundedHub'), long);
});

test('sitemap uses slug URLs when present and drops priority', () => {
  const xml = renderSitemap(
    [{ id: '123e4567-e89b-12d3-a456-426614174000', slug: 'kaist-scholarship-2027', updated_at: '2026-12-27' },
     { id: '223e4567-e89b-12d3-a456-426614174000', updated_at: '2026-12-27' }],
    [{ id: '323e4567-e89b-12d3-a456-426614174000', slug: 'sop-guide', created_at: '2026-12-01' }],
  );
  assert.ok(xml.includes('/opportunities/kaist-scholarship-2027'));
  assert.ok(xml.includes('/opportunities/223e4567-e89b-12d3-a456-426614174000'));
  assert.ok(xml.includes('/blog/sop-guide'));
  assert.ok(!xml.includes('<priority>'));
});
