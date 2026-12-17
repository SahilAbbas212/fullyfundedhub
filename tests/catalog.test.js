import test from 'node:test';
import assert from 'node:assert/strict';
import { daysUntil, readPages, shortcuts, matches, filterKeys, summarize } from '../src/lib/catalog.js';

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
    assert(matches({ [key]: value }, {}, label));
    assert(matches({ [key]: value }, { [key]: value.toLowerCase() }, ' '));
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
