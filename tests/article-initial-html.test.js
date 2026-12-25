import test from 'node:test';
import assert from 'node:assert/strict';
import { renderArticle } from '../scripts/render-article.js';

test('renders article headings, text and links in the initial HTML', () => {
  const html = renderArticle('# Original title\n\n## Eligibility\nCheck the [official source](https://example.org).');
  assert.match(html, /<h2>Eligibility<\/h2>/);
  assert.match(html, /href="https:\/\/example.org"/);
  assert.doesNotMatch(html, /Original title/);
});

test('does not render raw scripts or javascript links', () => {
  const html = renderArticle('<script>alert(1)</script>\n\n[bad](javascript:alert%281%29)');
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /href="javascript:/i);
});

test('handles empty article content', () => {
  assert.equal(renderArticle(null), '');
});
