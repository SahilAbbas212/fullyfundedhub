import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const [file, canonical, phrase] of [
  ['dist/index.html', 'https://fullyfundedhub.com/', 'Find opportunities'],
  ['dist/opportunities/index.html', 'https://fullyfundedhub.com/opportunities', 'Explore the funding directory'],
  ['dist/guides/pakistan/index.html', 'https://fullyfundedhub.com/guides/pakistan', 'Start with the route'],
]) {
  const html = readFileSync(file, 'utf8');
  assert.ok(html.includes('<div id="root"><main>'), file + ': initial content is missing');
  assert.ok(html.includes('href="' + canonical + '"'), file + ': canonical is missing');
  assert.ok(html.includes(phrase), file + ': expected content is missing');
  assert.ok(html.includes('href="/guides"'), file + ': guide link is missing');
}
console.log('Static public routes and guide links verified.');
