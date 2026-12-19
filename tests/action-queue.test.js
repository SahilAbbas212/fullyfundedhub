import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeoActionQueue, exportSeoReportCsv } from '../src/lib/seo/action-queue.js';
test('combines and prioritizes audits without mutations', () => {
  const content = { findings: [{ type: 'Blog', code: 'excerpt', severity: 'low', url: '/blog/1', message: 'Missing', recommendation: 'Review' }] };
  const technical = { findings: [{ type: 'Technical', code: 'noindex', severity: 'critical', url: '/', message: 'Blocked', recommendation: 'Verify' }] };
  const queue = createSeoActionQueue(content, technical, null, null);
  assert.equal(queue[0].code, 'noindex');
  assert.equal(content.findings[0].severity, 'low');
});
test('deduplicates identical findings', () => {
  const finding = { type: 'Technical', code: 'same', url: '/', message: 'Same' };
  assert.equal(createSeoActionQueue({ findings: [finding, finding] }).length, 1);
});
test('includes Search Console candidates as review items', () => {
  const queue = createSeoActionQueue(null, null, null, { opportunities: [{ name: 'scholarship', recommendation: 'Improve page' }] });
  assert.equal(queue[0].category, 'Search Console');
});
test('exports quoted CSV and blocks formula injection', () => {
  const csv = exportSeoReportCsv([{ severity: 'high', category: 'Blog', page: '=SUM(1,2)', code: 'x', issue: 'Missing "title"', recommendation: 'Review', url: '/blog/1' }]);
  assert.ok(csv.includes('"\'=SUM(1,2)"'));
  assert.ok(csv.includes('"Missing ""title"""'));
});
