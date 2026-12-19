import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGrowthRecommendations } from '../src/lib/seo/growth-audit.js';
test('provides review-only suggestions for long titles', () => {
  const title = 'A'.repeat(70);
  const report = buildGrowthRecommendations([], [{ id: 'one', title, excerpt: '', content: 'Eligibility and funding information https://example.edu' }]);
  assert.ok(report.findings.some(f => f.code === 'title_review'));
});
test('does not fabricate SEO defects for empty article sets', () => {
  assert.deepEqual(buildGrowthRecommendations([], []).findings, []);
});
test('detects repeated titles without modifying content', () => {
  const posts = [{ id: 'one', title: 'Scholarships', content: 'Apply' }];
  const result = buildGrowthRecommendations([{ id: 'two', title: 'Scholarships' }], posts);
  assert.equal(result.duplicateTitleGroups, 1);
  assert.equal(posts[0].title, 'Scholarships');
});
