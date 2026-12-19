import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSeoTriage, formatSeoTriageMarkdown } from '../scripts/seo-fix-triage.mjs';
test('triage is read-only and classifies ambiguous findings for review', () => {
  const report = buildSeoTriage([{ url: 'https://fullyfundedhub.com/a', findings: ['missing_title', 'noindex', 'http_503', 'fetch_failed'] }]);
  assert.equal(report.items.length, 4);
  assert.equal(report.counts.needs_approval, 2);
  assert.equal(report.counts.owner_action, 2);
  assert.equal(report.counts.safe_auto_fix, 0);
  assert.match(formatSeoTriageMarkdown(report), /No automatic content or code changes/);
});
