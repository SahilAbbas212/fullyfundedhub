import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const [file, canonical, phrase] of [
  ['dist/index.html', 'https://fullyfundedhub.com/', '<h1>Fully funded scholarships.</h1>'],
  ['dist/opportunities/index.html', 'https://fullyfundedhub.com/opportunities', 'Explore the funding directory'],
  ['dist/guides/no-application-fee/index.html', 'https://fullyfundedhub.com/guides/no-application-fee', 'Which scholarships have no application fee?'],
  ['dist/guides/hungary/index.html', 'https://fullyfundedhub.com/guides/hungary', 'When is the Stipendium Hungaricum 2027 deadline?'],
  ['dist/guides/turkiye/index.html', 'https://fullyfundedhub.com/guides/turkiye', 'When can I apply in 2027?'],
  ['dist/guides/germany/index.html', 'https://fullyfundedhub.com/guides/germany', 'Is studying in Germany tuition-free?'],
  ['dist/guides/japan/index.html', 'https://fullyfundedhub.com/guides/japan', 'Is the 2027 MEXT undergraduate scholarship open?'],
  ['dist/guides/south-korea/index.html', 'https://fullyfundedhub.com/guides/south-korea', 'KAIST regular Fall 2027 admissions'],
  ['dist/guides/scholarship-cost-calculator/index.html', 'https://fullyfundedhub.com/guides/scholarship-cost-calculator', 'Budget for the entire first year'],
  ['dist/guides/gpa-calculator/index.html', 'https://fullyfundedhub.com/guides/gpa-calculator', 'Weight grades by credit hours'],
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
  '/guides/scholarship-cost-calculator',
  '/guides/gpa-calculator',
  '/guides/no-application-fee',
  '/guides/hungary',
  '/guides/turkiye',
  '/guides/germany',
  '/guides/japan',
  '/guides/south-korea',
  '/blog/3e763917-b717-40b2-8983-a68d21f7e0be',
  '/blog/36db9fe6-ee4f-4229-8fc1-b09d672307f8',
  '/blog/ea1fa550-8a46-43c0-8493-862ca7e35f41',
  '/blog/16e07006-d978-4504-a038-69bf2e12eed9',
  '/blog/1ca2e499-1df7-4006-bfe1-0902372bee85',
]) {
  assert.ok(home.includes('href="' + href + '"'), 'Homepage resource link missing: ' + href);
}
const feeGuide = readFileSync('dist/guides/no-application-fee/index.html', 'utf8');
for (const href of ['https://stipendiumhungaricum.hu/apply/', 'https://www.turkiyeburslari.gov.tr/', 'https://college.harvard.edu/admissions/apply/international-applicants']) {
  assert.ok(feeGuide.includes('href="' + href + '"'), 'Fee guide source missing: ' + href);
}
console.log('Static public routes and guide links verified.');
