import test from 'node:test';
import assert from 'node:assert/strict';
import { documentHtml } from '../scripts/document.js';

const shell = '<html><head><title>Default</title><meta name="description" content="Default" /></head><body><div id="root"></div></body></html>';

test('provides initial page content inside the React root', () => {
  const html = documentHtml(shell, {path: '/guides/pakistan', title: 'Study safely', description: 'Review your options.', body: '<h2>Check the source</h2><p>Read the official notice.</p>'});
  assert.match(html, /<div id="root"><main><h1>Study safely<\/h1>/);
  assert.match(html, /<h2>Check the source<\/h2>/);
  assert.doesNotMatch(html, /<noscript>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/fullyfundedhub.com\/guides\/pakistan"/);
});

test('escapes untrusted title and description in the initial content', () => {
  const html = documentHtml(shell, {path: '/blog/example', title: '<script>alert(1)</script>', description: 'Check "terms" & fees'});
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('Check &quot;terms&quot; &amp; fees'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
});
