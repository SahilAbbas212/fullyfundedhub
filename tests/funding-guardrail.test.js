import test from 'node:test';
import assert from 'node:assert/strict';
import { fundingLabel, fundingClass, fundingIssues, matches } from '../src/lib/catalog.js';

test('conditional/competitive/contribution funding is never Fully funded', () => {
  for (const amount of [
    'Conditional — subject to selection',
    'Competitive award — tuition and stipend for top applicants',
    'Housing contribution of HUF 40,000/month',
    'Tuition-only waiver',
    'Up to 100% tuition',
  ]) {
    const row = { funding_type: 'Full', funding_amount: amount };
    assert.notEqual(fundingLabel(row), 'Fully funded', amount);
    assert.equal(matches(row, { funding_type: 'Full' }, ''), false, amount);
    assert.ok(fundingIssues(row).length >= 1, amount);
  }
});

test('reviewed full coverage keeps the Fully funded label', () => {
  const row = { funding_type: 'Full', funding_amount: 'Full tuition, monthly stipend, accommodation, insurance and return airfare' };
  assert.equal(fundingLabel(row), 'Fully funded');
  assert.deepEqual(fundingIssues(row), []);
});

test('full tuition and need-based labels still win over coarse type', () => {
  assert.equal(fundingClass({ funding_type: 'Full', funding_amount: 'Full tuition — fees only' }), 'Full tuition');
  assert.equal(fundingLabel({ funding_type: 'Full', funding_amount: 'Need-based financial aid — assessed per family' }), 'Need-based financial aid');
});

test('unitemised Full rows are flagged for editorial review', () => {
  assert.ok(fundingIssues({ funding_type: 'Full', funding_amount: '' }).length >= 1);
});
