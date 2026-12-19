import test from 'node:test';
import assert from 'node:assert/strict';
import { auditListing, auditBlog, buildSeoReport } from '../src/lib/seo/seo-audit.js';

test('flags missing content and source evidence', () => {
  const item = auditListing({ id: '1', title: 'Award', description: '' }, '2026-12-19');
  assert.ok(item.findings.some(f => f.code === 'missing_overview'));
  assert.ok(item.findings.some(f => f.code === 'missing_official_link'));
});
test('flags expired published opportunities', () => {
  const item = auditListing({ id: '1', deadline: '2025-01-01' }, '2026-12-19');
  assert.ok(item.findings.some(f => f.code === 'expired_deadline'));
});
test('does not flag complete listing for missing fields', () => {
  const item = auditListing({ id: '1', title: 'International Undergraduate Scholarship Program',
    organization: 'Example University', description: 'Details '.repeat(50),
    deadline: '2027-05-01', application_url: 'https://example.edu/apply',
    country: 'Indonesia', degree_level: 'Undergraduate' }, '2026-12-19');
  assert.equal(item.findings.length, 0);
});
test('prioritizes critical findings and does not mutate input', () => {
  const row = { id: '1', title: '' };
  const report = buildSeoReport([row], [{ id: '2', title: 'Article', content: '' }], '2026-12-19');
  assert.equal(report.pages, 2);
  assert.equal(report.findings[0].severity, 'critical');
  assert.equal(row.title, '');
});
test('detects missing blog excerpt without penalizing word count', () => {
  const result = auditBlog({ id: '2', title: 'Article', content: 'Brief' });
  assert.ok(result.findings.some(f => f.code === 'missing_excerpt'));
  assert.ok(!result.findings.some(f => f.code === 'missing_article_body'));
});
test('detects repeated titles across published pages', () => {
  const report = buildSeoReport([{ id: '1', title: 'Award' }, { id: '2', title: 'award' }], [], '2026-12-19');
  assert.equal(report.findings.filter(f => f.code === 'duplicate_title').length, 2);
});
