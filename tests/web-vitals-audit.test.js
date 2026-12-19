import test from 'node:test';
import assert from 'node:assert/strict';
import { assessWebVitals } from '../src/lib/seo/web-vitals-audit.js';
test('classifies web vitals against Google good thresholds', () => {
  const result = assessWebVitals({ lcp: 2500, inp: 201, cls: 0.26 });
  assert.deepEqual(result.metrics.map(m => m.status), ['good', 'needs improvement', 'poor']);
  assert.equal(result.findings.length, 2);
});
test('ignores blank fields without inventing measurements', () => {
  assert.deepEqual(assessWebVitals({ lcp: '', inp: '', cls: '' }).metrics, []);
});
test('rejects invalid or negative values', () => {
  assert.throws(() => assessWebVitals({ lcp: -1 }), /non-negative/);
});
