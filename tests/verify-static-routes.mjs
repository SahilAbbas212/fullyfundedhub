import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const [file, canonical, phrase] of [
  ['dist/index.html', 'https://fullyfundedhub.com/', '<h1>Fully funded scholarships.</h1>'],
  ['dist/opportunities/index.html', 'https://fullyfundedhub.com/opportunities', 'Explore the funding directory'],
  ['dist/guides/pakistan/index.html', 'https://fullyfundedhub.com/guides/pakistan', 'Start with the route'],
]) {
  const html = readFileSync(file, 'utf8');
  assert.ok(html.includes('<div id="root"><main>'), file + ': initial content is missing');
  assert.ok(html.includes('href="' + canonical + '"'), file + ': canonical is missing');
  assert.ok(html.includes(phrase), file + ': expected content is missing');
  assert.ok(html.includes('href="/guides"'), file + ': guide link is missing');
}
const home = readFileSync('dist/index.html', 'utf8');
for (const href of [
  '/guides/full-funding',
  '/blog/36db9fe6-ee4f-4229-8fc1-b09d672307f8',
  '/blog/ea1fa550-8a46-43c0-8493-862ca7e35f41',
  '/blog/16e07006-d978-4504-a038-69bf2e12eed9',
  '/blog/1ca2e499-1df7-4006-bfe1-0902372bee85',
]) {
  assert.ok(home.includes('href="' + href + '"'), 'Homepage resource link missing: ' + href);
}
console.log('Static public routes and guide links verified.');
