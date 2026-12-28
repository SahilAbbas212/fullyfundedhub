import test from 'node:test';
import assert from 'node:assert/strict';
import { duplicatesAgainstExisting } from '../src/lib/data-quality.js';

const existing = [
  { id: 'a', title: 'Stipendium Hungaricum 2027/2028', organization: 'Tempus Public Foundation', application_url: 'https://stipendiumhungaricum.hu/apply/', slug: 'stipendium-hungaricum' },
  { id: 'b', title: 'KAIST International Undergraduate Scholarship', organization: 'KAIST', application_url: 'https://admission.kaist.ac.kr/' },
];

test('exact title+organization re-import is a blocking duplicate', () => {
  const issues = duplicatesAgainstExisting(
    [{ title: 'Stipendium Hungaricum 2027/2028!', organization: 'Tempus Public Foundation' }], existing);
  assert.equal(issues.get(0)[0].code, 'duplicate_existing');
  assert.equal(issues.get(0)[0].severity, 'error');
});

test('same official URL alone is a review warning, not a block', () => {
  const issues = duplicatesAgainstExisting(
    [{ title: 'Hungary Diaspora Scholarship', organization: 'Tempus Public Foundation', application_url: 'https://stipendiumhungaricum.hu/apply?utm_source=x' }], existing);
  assert.deepEqual(issues.get(0).map((i) => [i.code, i.severity]),
    [['duplicate_existing_url', 'warning']]);
});

test('near-identical title from same organization warns; distinct award passes', () => {
  const near = duplicatesAgainstExisting(
    [{ title: 'KAIST International Undergraduate Scholarship 2027', organization: 'KAIST', application_url: 'https://example.org/kaist' }], existing);
  assert.equal(near.get(0)[0].code, 'duplicate_existing_similar');
  const fresh = duplicatesAgainstExisting(
    [{ title: 'Brunei Government Scholarship', organization: 'MFA Brunei', application_url: 'https://www.mfa.gov.bn/scholarships/government' }], existing);
  assert.deepEqual(fresh.get(0), []);
});

test('a stored row never duplicates itself', () => {
  const issues = duplicatesAgainstExisting([existing[0]], existing);
  assert.deepEqual(issues.get(0), []);
});
