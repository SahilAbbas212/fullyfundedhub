import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogRecordToCandidate, prepareReviewQueue, readReviewQueue } from '../src/lib/agents/catalog-adapter.js';

const base = { id: 'new', title: 'AI Scholarship', organization: 'Example University',
  application_url: 'https://example.edu/award', deadline: '2027-05-01', status: 'draft' };

test('maps existing opportunities schema without mutation', () => {
  const row = { ...base };
  const mapped = catalogRecordToCandidate(row);
  assert.equal(mapped.provider, 'Example University');
  assert.equal(mapped.official_url, 'https://example.edu/award');
  assert.equal(row.provider, undefined);
});

test('queues drafts for manual review, never publication', () => {
  const [result] = prepareReviewQueue([base], [], new Date('2026-12-19'));
  assert.equal(result.status, 'needs_review');
  assert.equal(result.publishable, false);
  assert.equal(result.existing_status, 'draft');
});

test('detects duplicates against existing catalog', () => {
  const [result] = prepareReviewQueue([base], [{ ...base, id: 'old', status: 'published' }], new Date('2026-12-19'));
  assert.equal(result.status, 'rejected');
});

test('reads paginated catalog without writing', async () => {
  const queue = await readReviewQueue(async (from) => ({ data: from === 0 ? [{ ...base, id: 'old' }] : [] }), [base], new Date('2026-12-19'));
  assert.equal(queue[0].status, 'rejected');
});

test('rejects failed catalog reads', async () => {
  await assert.rejects(() => readReviewQueue(async () => ({ error: new Error('offline') }), [base]), /Catalog unavailable/);
});
