import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fundingLabel, fundingClass, fundingIssues, fundingAssessment, matches,
} from '../src/lib/catalog.js';

test('competition/selection alone never downgrades full coverage', () => {
  for (const amount of [
    'Competitive award: full tuition, monthly stipend and accommodation for selected applicants',
    'Highly competitive — full tuition and living allowance, subject to selection',
    'Merit-based competition covering 100% tuition plus monthly stipend',
  ]) {
    const row = { funding_type: 'Full', funding_amount: amount };
    assert.equal(fundingClass(row), 'Full', amount);
    assert.equal(fundingLabel(row), 'Fully funded', amount);
    assert.deepEqual(fundingIssues(row), [], amount);
    assert.equal(matches(row, { funding_type: 'Full' }, ''), true, amount);
    assert.equal(fundingAssessment(row).components.competitive, true, amount);
  }
});

test('competitive tuition-only / contribution / capped coverage is Partial by coverage', () => {
  for (const amount of [
    'Competitive tuition-only waiver',
    'Competitive contribution towards living costs, subject to selection',
    'Housing contribution of HUF 40,000/month',
    'Tuition-only waiver',
    'Up to 100% tuition',
    '50% tuition discount for top applicants',
  ]) {
    const row = { funding_type: 'Full', funding_amount: amount };
    assert.equal(fundingClass(row), 'Partial', amount);
    assert.notEqual(fundingLabel(row), 'Fully funded', amount);
    assert.equal(matches(row, { funding_type: 'Full' }, ''), false, amount);
    assert.ok(fundingIssues(row).length >= 1, amount);
  }
});

test('missing or insufficient funding evidence is unverified/needs-review, never silent Full/Partial', () => {
  for (const row of [
    { funding_type: 'Full', funding_amount: '' },
    { funding_type: 'Partial', funding_amount: '' },
    { funding_type: 'Full' },
    { funding_type: 'Partial', funding_amount: 'Competitive award, subject to selection' },
    // Tuition + stipend named but neither stated as fully covered.
    { funding_type: 'Full', funding_amount: 'Competitive award — tuition and stipend for top applicants' },
    { funding_type: 'Full', funding_amount: 'Conditional — subject to selection' },
  ]) {
    const assessment = fundingAssessment(row);
    assert.equal(assessment.class, 'Unverified', JSON.stringify(row));
    assert.equal(assessment.status, 'needs-review', JSON.stringify(row));
    assert.equal(fundingLabel(row), 'Funding unverified', JSON.stringify(row));
    assert.ok(fundingIssues(row).some((i) => /unverified\/needs-review/.test(i)), JSON.stringify(row));
    assert.equal(matches(row, { funding_type: 'Full' }, ''), false, JSON.stringify(row));
    assert.equal(matches(row, { funding_type: 'Partial' }, ''), false, JSON.stringify(row));
  }
  // No funding claim at all stays unspecified rather than invented.
  assert.equal(fundingClass({}), null);
  assert.equal(fundingLabel({}), 'Funding unspecified');
  assert.deepEqual(fundingIssues({}), []);
});

test('reviewed full coverage keeps the Fully funded label', () => {
  const row = { funding_type: 'Full', funding_amount: 'Full tuition, monthly stipend, accommodation, insurance and return airfare' };
  assert.equal(fundingLabel(row), 'Fully funded');
  assert.deepEqual(fundingIssues(row), []);
});

test('full tuition and need-based labels still win over coarse type', () => {
  assert.equal(fundingClass({ funding_type: 'Full', funding_amount: 'Full tuition — fees only' }), 'Full tuition');
  assert.equal(fundingClass({ funding_type: 'Partial', funding_amount: 'Full tuition — fees only' }), 'Full tuition');
  assert.deepEqual(fundingIssues({ funding_type: 'Partial', funding_amount: 'Full tuition — fees only' }), []);
  assert.equal(fundingLabel({ funding_type: 'Full', funding_amount: 'Need-based financial aid — assessed per family' }), 'Need-based financial aid');
});

test('stored type conflicting with itemised coverage is flagged in both directions', () => {
  assert.ok(fundingIssues({ funding_type: 'Partial', funding_amount: 'Full tuition and monthly stipend' }).length >= 1);
  assert.ok(fundingIssues({ funding_type: 'Full', funding_amount: 'Partial funding — contribution towards fees' }).length >= 1);
});

test('explicit Fully funded label plus tuition alone is not Full without living support', () => {
  // Label + tuition info only -> Unverified/needs-review.
  for (const amount of [
    'Fully funded — tuition fees covered',
    'Fully funded — tuition waiver for admitted students',
    'Fully funded',
  ]) {
    const a = fundingAssessment({ funding_type: 'Full', funding_amount: amount });
    assert.equal(a.class, 'Unverified', amount);
    assert.equal(a.status, 'needs-review', amount);
    assert.equal(matches({ funding_type: 'Full', funding_amount: amount }, { funding_type: 'Full' }, ''), false, amount);
  }
  // Label + tuition + living support -> Full.
  for (const amount of [
    'Fully funded — tuition and boarding',
    'Fully funded — tuition, monthly stipend and accommodation',
    'Fully funded — tuition plus EUR 1,400/month',
  ]) {
    assert.equal(fundingClass({ funding_type: 'Full', funding_amount: amount }), 'Full', amount);
  }
  // Tuition + living, no explicit label, full tuition evidenced -> Full.
  assert.equal(fundingClass({ funding_type: 'Full', funding_amount: 'Full tuition and living allowance' }), 'Full');
  // Tuition-only award evidenced -> Partial / Full tuition, never Full.
  assert.equal(fundingClass({ funding_type: 'Full', funding_amount: 'Fully funded — tuition only' }), 'Partial');
  assert.equal(fundingClass({ funding_type: 'Full', funding_amount: 'Fully funded — 100% tuition' }), 'Full tuition');
  // Competitive + full coverage stays Full.
  assert.equal(fundingClass({ funding_type: 'Full', funding_amount: 'Competitive, subject to selection: full tuition, stipend and housing' }), 'Full');
});
