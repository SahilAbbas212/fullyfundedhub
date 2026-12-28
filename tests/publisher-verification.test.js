import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contradictions, qualityScore, reviewFlags, reverificationQueue, reviewedDate, validateOpportunity,
} from '../src/lib/data-quality.js';

const NOW = new Date('2026-12-28T00:00:00Z');
const good = {
  id: 'a', title: 'Example Scholarship 2027', organization: 'Example University', country: 'Germany',
  degree_level: 'Masters', field_of_study: 'Computer Science',
  funding_type: 'Full', funding_amount: 'Full tuition, monthly stipend, accommodation and insurance',
  deadline: '2027-03-01', application_url: 'https://example-university.edu/apply',
  description: 'Reviewed 2026-12-27\n' + 'Programme details for applicants. '.repeat(10),
  benefits: ['Tuition'], eligibility_criteria: ['Degree'], application_steps: ['Apply online'],
};
const codes = (row) => validateOpportunity(row, NOW).map((i) => i.code);

test('reviewedDate reads genuine fields only, never invents one', () => {
  assert.equal(reviewedDate(good), '2026-12-27');
  assert.equal(reviewedDate({ ...good, reviewed_at: '2026-12-20T00:00:00Z' }), '2026-12-20');
  assert.equal(reviewedDate({ ...good, description: 'No review line' }), null);
  assert.equal(reviewedDate({ description: 'Reviewed 2026-02-30' }), null);
});

test('contradictions: deadline note, title year, description deadline', () => {
  assert.ok(codes({ ...good, deadline: '2026-01-01', deadline_note: 'Rolling — applications open' })
    .includes('contradiction_deadline_note'));
  assert.ok(codes({ ...good, title: 'Example Scholarship 2024' }).includes('contradiction_title_year'));
  // 2027 intake closing in late 2026 is legitimate, not a contradiction.
  assert.ok(!codes({ ...good, deadline: '2026-12-31' }).includes('contradiction_title_year'));
  assert.ok(codes({ ...good, description: good.description + '\nDeadline: 2027-04-15' })
    .includes('contradiction_description_deadline'));
  assert.ok(codes({ ...good, description: good.description + '\nDeadline is 15 April 2027.' })
    .includes('contradiction_description_deadline'));
  assert.ok(!codes({ ...good, description: good.description + '\nDeadline: 2027-03-01' })
    .includes('contradiction_description_deadline'));
});

test('contradictions: fee, IELTS and funding-text claims', () => {
  assert.ok(codes({ ...good, title: 'No Fee Example Scholarship 2027', description: good.description + '\nApplication fee of 50 EUR.' })
    .includes('contradiction_fee_claim'));
  assert.ok(codes({ ...good, title: 'No IELTS Example Scholarship 2027', description: good.description + '\nIELTS band 6.5 required.' })
    .includes('contradiction_ielts_claim'));
  assert.ok(codes({ ...good, funding_type: 'Partial', funding_amount: 'Fully funded package for all' })
    .includes('contradiction_funding_text'));
  // Contradictions are warnings: they route to a human, never auto-block.
  for (const issue of contradictions({ ...good, deadline: '2026-01-01', deadline_note: 'Rolling' }, NOW)) {
    assert.equal(issue.severity, 'warning');
  }
});

test('stale and future review dates are flagged', () => {
  assert.ok(codes({ ...good, description: good.description.replace('2026-12-27', '2026-01-01') }).includes('stale_review'));
  assert.ok(codes({ ...good, description: good.description.replace('2026-12-27', '2027-06-01') }).includes('future_review_date'));
  assert.ok(!codes(good).includes('stale_review'));
});

test('qualityScore: clean row scores 100, errors and gaps deduct', () => {
  assert.equal(qualityScore(good, NOW).score, 100);
  assert.equal(qualityScore(good, NOW).grade, 'excellent');
  const bad = qualityScore({ title: '' }, NOW);
  assert.ok(bad.score < 50);
  assert.equal(bad.grade, 'poor');
  assert.ok(bad.deductions.some((d) => d.code === 'missing_review_date'));
  const partial = qualityScore({ ...good, benefits: [], application_steps: [] }, NOW);
  assert.equal(partial.score, 89);
});

test('reviewFlags prioritise blocking, then high, then medium', () => {
  assert.deepEqual(reviewFlags(good, NOW), []);
  const flags = reviewFlags({ ...good, application_url: '', deadline: '2027-01-05', description: 'Short' }, NOW);
  assert.equal(flags[0].priority, 'blocking');
  assert.ok(flags.some((f) => f.code === 'deadline_soon' && f.priority === 'high'));
  assert.ok(flags.some((f) => f.code === 'never_reviewed' && f.priority === 'medium'));
});

test('reverificationQueue orders by urgency, excludes clean rows, clamps limit', () => {
  const expired = { ...good, id: 'expired', deadline: '2026-01-01', description: 'Reviewed 2025-01-01\n' + 'x'.repeat(220) };
  const soon = { ...good, id: 'soon', deadline: '2027-01-03' };
  const queue = reverificationQueue([good, soon, expired], NOW);
  assert.deepEqual(queue.map((e) => e.id), ['expired', 'soon']);
  assert.ok(queue[0].reasons.includes('expired_deadline'));
  assert.equal(queue[0].reviewed, '2025-01-01');
  assert.ok(queue[0].reviewAgeDays > 700);
  assert.equal(reverificationQueue([expired, soon], NOW, { limit: 1 }).length, 1);
  const many = Array.from({ length: 80 }, (_, i) => ({ ...expired, id: String(i) }));
  assert.equal(reverificationQueue(many, NOW, { limit: 500 }).length, 50);
  assert.deepEqual(reverificationQueue([], NOW), []);
  assert.deepEqual(reverificationQueue(null, NOW), []);
});
