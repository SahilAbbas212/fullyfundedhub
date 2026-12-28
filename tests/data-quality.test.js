import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOpportunity, validateCatalog, publishBlockers, normalizeOfficialUrl } from '../src/lib/data-quality.js';

const NOW = new Date('2026-12-28T00:00:00Z');
const good = {
  title: 'Example Scholarship 2027', organization: 'Example University', country: 'Germany',
  funding_type: 'Full', funding_amount: 'Full tuition, monthly stipend, accommodation and insurance',
  deadline: '2027-02-01', application_url: 'https://example-university.edu/apply',
  description: 'Reviewed 2026-12-27\nNo application fee. No IELTS required for this programme.',
};
const codes = (row) => validateOpportunity(row, NOW).map((i) => i.code);

test('clean reviewed row has no issues', () => {
  assert.deepEqual(validateOpportunity(good, NOW), []);
});

test('missing/invalid official URL and invalid deadline block publish', () => {
  assert.ok(codes({ ...good, application_url: '' }).includes('missing_official_url'));
  assert.ok(codes({ ...good, application_url: 'not a url' }).includes('invalid_official_url'));
  assert.ok(codes({ ...good, application_url: 'https://user:pass@uni.edu/apply' }).includes('invalid_official_url'));
  assert.ok(codes({ ...good, deadline: '2027-02-30' }).includes('invalid_deadline'));
  assert.ok(publishBlockers({ ...good, title: '' }, NOW).length >= 1);
});

test('expired deadline and missing deadline are warnings, not blockers', () => {
  const expired = validateOpportunity({ ...good, deadline: '2026-01-01' }, NOW);
  assert.ok(expired.some((i) => i.code === 'expired_deadline' && i.severity === 'warning'));
  assert.ok(codes({ ...good, deadline: '', deadline_note: '' }).includes('missing_deadline'));
  assert.ok(!codes({ ...good, deadline: '', deadline_note: 'Rolling' }).includes('missing_deadline'));
});

test('conditional funding claimed as fully funded in title is an error', () => {
  const row = { ...good, title: 'Fully Funded Example Scholarship', funding_amount: 'Competitive contribution, subject to selection' };
  assert.ok(codes(row).includes('funding_claim_mismatch'));
  assert.ok(codes(row).includes('funding_label'));
});

test('unreviewed no-fee / no-IELTS claims are flagged; reviewed ones are not', () => {
  const unreviewed = { ...good, description: 'No application fee and no IELTS needed!' };
  assert.ok(codes(unreviewed).includes('unverified_fee_claim'));
  assert.ok(codes(unreviewed).includes('unverified_ielts_claim'));
  assert.ok(!codes(good).includes('unverified_fee_claim'));
});

test('formatting artifacts are flagged', () => {
  assert.ok(codes({ ...good, title: 'Scholarship &amp; Grant **2027**' }).includes('formatting_artifact'));
  assert.ok(codes({ ...good, description: '[VERIFY] deadline' }).includes('formatting_artifact'));
});

test('duplicates by official URL, title+org and slug are detected', () => {
  const rows = [
    good,
    { ...good, title: 'Other', application_url: 'https://example-university.edu/apply/?utm_source=x' },
    { ...good, application_url: 'https://other.edu/apply' },
    { ...good, title: 'Third', slug: 'same-slug', application_url: 'https://a.edu/1' },
    { ...good, title: 'Fourth', slug: 'same-slug', application_url: 'https://b.edu/2' },
  ];
  const result = validateCatalog(rows, NOW);
  assert.ok(result.get(0).some((i) => i.code === 'duplicate_official_url'));
  assert.ok(result.get(1).some((i) => i.code === 'duplicate_official_url'));
  assert.ok(result.get(2).some((i) => i.code === 'duplicate_title'));
  assert.ok(result.get(3).some((i) => i.code === 'duplicate_slug'));
  assert.equal(normalizeOfficialUrl('https://Uni.edu/Apply/?utm_medium=x#top'), 'https://uni.edu/apply');
});
