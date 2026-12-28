import test from 'node:test';
import assert from 'node:assert/strict';
import { pages } from '../scripts/pages.js';
import { directorySearchMetadata, daysUntil, readPages, shortcuts, matches, filterKeys, summarize } from '../src/lib/catalog.js';

test('a failed query cannot become an empty catalog', async () => {
  await assert.rejects(readPages(async () => ({ error: { code: '42501' }, data: null })));
  await assert.rejects(readPages(async () => { throw new Error('offline'); }));
  await assert.rejects(readPages(async () => ({ data: [], count: null })));
  await assert.rejects(readPages(async () => ({ data: [], count: 1 })));
  assert.deepEqual(await readPages(async () => ({ data: [], count: 0 })), []);
  assert.deepEqual(summarize([]), { count: 0, countries: 0, featured: [] });
});

test('date-only deadlines use local calendar days, including daylight saving changes', () => {
  const now = new Date(2026, 10, 1, 18);
  assert.equal(daysUntil('2026-11-01', now), 0);
  assert.equal(daysUntil('2026-11-02', now), 1);
  assert.equal(daysUntil('2026-10-31', now), -1);
  assert.equal(daysUntil(null, now), null);
});

test('shortcut labels match filter values without requiring a title or description', () => {
  for (const [label, [key, value]] of Object.entries(shortcuts)) {
    assert(filterKeys.includes(key));
    assert(matches({ [key]: value, funding_amount: 'Full tuition and monthly stipend' }, {}, label));
    assert(matches({ [key]: value, funding_amount: 'Full tuition and monthly stipend' }, { [key]: value.toLowerCase() }, ' '));
    assert(!matches({}, { [key]: value }, ''));
  }
});

test('filters combine with keyword search and reject missing fields', () => {
  const fields = { country: 'Canada', field_of_study: 'Computer Science' };
  assert(matches(fields, fields, '  science CANADA '));
  assert(!matches(fields, { ...fields, degree_level: 'Masters' }, ''));
  assert(!matches(fields, { country: 'Italy' }, ''));
  assert(!matches(fields, { field_of_study: 'Law' }, ''));
});

test('natural scholarship queries recognize aliases and enforce actual funding and degree', () => {
  const award = {
    title: 'International Scholarship 2027',
    organization: 'Hong Kong University of Science and Technology',
    country: 'Hong Kong',
    field_of_study: 'Computer Science, Artificial Intelligence',
    opportunity_type: 'Scholarship',
    degree_level: 'Undergraduate',
    funding_type: 'Full', funding_amount: 'Full tuition, monthly stipend and accommodation',
  };
  assert(matches(award, {}, 'fully-funded bachelor’s scholarships in Hong Kong'));
  assert(matches(award, {}, 'HKUST CS scholorship 2027'));
  assert(matches(award, {}, 'AI scholarship'));
  assert(matches(award, {}, 'fully financed scholarship'));
  assert(!matches(award, {}, 'masters scholarship'));
  assert(!matches({...award, funding_amount: 'Full tuition — tuition only'}, {}, 'fully funded'));
  assert(matches({...award, funding_amount: 'Full tuition — tuition only'}, {}, '100% tuition'));
  assert(!matches({...award, funding_type: 'Partial', funding_amount: 'Partial funding — contribution towards fees', description: 'Not fully funded'}, {}, 'full funded'));
  assert(!matches(award, {country: 'Canada'}, 'HKUST'));
});
test('search normalizes country names and does not match short acronyms inside unrelated words', () => {
  assert(matches({country: 'Türkiye'}, {}, 'Turkey'));
  assert(matches({country: 'United States'}, {}, 'USA'));
  assert(matches({country: 'United Kingdom'}, {}, 'UK'));
  assert(matches({field_of_study: 'Cybersecurity'}, {}, 'cyber security'));
  assert(!matches({title: 'Humanities scholarship', description: 'It is offered by us.'}, {}, 'IT'));
  assert(!matches({title: 'Humanities scholarship', description: 'It is offered by us.'}, {}, 'USA'));
  assert(matches({field_of_study: 'IT'}, {}, 'information technology'));
  assert(!matches({title: 'Financial aid'}, {}, 'AI'));
  assert(!matches({title: 'Physics scholarship'}, {}, 'CS'));
  assert(matches({country: 'Canada'}, {}, 'Canad'));
});

test('directory metadata is shared with initial HTML', () => {
  assert.deepEqual(pages.find(([path]) => path === '/opportunities').slice(1), [directorySearchMetadata.title, directorySearchMetadata.description]);
});

test('search accepts common scholarship degree wording and UAE alias without weakening classification', () => {
  const award = {title:'International scholarship', country:'United Arab Emirates', field_of_study:'Computer Science', degree_level:'Undergraduate', funding_type:'Full', funding_amount:'Full tuition and monthly stipend', opportunity_type:'Scholarship'};
  assert(matches(award, {}, 'fully funded bachelor degree scholarships in UAE'));
  assert(matches(award, {}, 'computer sciences undergraduate degree'));
  assert(!matches({...award,degree_level:'Masters'}, {}, 'bachelor degree scholarship'));
  assert(!matches({...award,funding_type:'Partial',funding_amount:'Partial funding — contribution towards fees'}, {}, 'fully funded bachelor degree scholarships in UAE'));
  assert(matches({degree_level:'Masters'}, {}, 'master degree'));
  assert(matches({degree_level:'PhD'}, {}, 'doctoral degree'));
});
