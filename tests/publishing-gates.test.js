import test from 'node:test';
import assert from 'node:assert/strict';
import { publishGate, draftGate } from '../src/lib/data-quality.js';
import { submissionDraft, bulkImportGate } from '../src/lib/publishing.js';
import { parseBulkText } from '../src/lib/bulkImportParser.js';
import { report } from '../scripts/editorial.js';
import { drafts } from '../scripts/funding-review.js';

const NOW = new Date('2026-12-28T00:00:00Z');
const good = {
  title: 'Example Scholarship 2027', organization: 'Example University', country: 'Germany',
  funding_type: 'Full', funding_amount: 'Full tuition, monthly stipend, accommodation and insurance',
  deadline: '2027-02-01', application_url: 'https://example-university.edu/apply',
  description: 'Reviewed 2026-12-27\nProgramme details.',
};

test('admin publish gate: clean and competitive-full rows may publish', () => {
  assert.equal(publishGate(good, NOW).allowed, true);
  const competitive = { ...good, funding_amount: 'Competitive award: full tuition and monthly stipend for selected applicants' };
  assert.equal(publishGate(competitive, NOW).allowed, true);
  assert.equal(publishGate(competitive, NOW).funding.class, 'Full');
});

test('admin publish gate: unverified/conflicting funding blocks publishing', () => {
  for (const row of [
    { ...good, funding_amount: '' },
    { ...good, funding_type: 'Partial', funding_amount: '' },
    { ...good, funding_amount: 'Competitive tuition-only waiver' },
    { ...good, title: 'Fully Funded Example Scholarship 2027', funding_amount: 'Housing contribution only' },
    { ...good, application_url: '' },
  ]) {
    const gate = publishGate(row, NOW);
    assert.equal(gate.allowed, false, JSON.stringify(row));
    assert.ok(gate.blockers.length >= 1);
  }
  assert.ok(publishGate({ ...good, funding_amount: '' }, NOW)
    .blockers.some((b) => b.code === 'funding_label'));
});

test('draft gate forces draft status and reports publishability', () => {
  const gated = draftGate({ ...good, status: 'published' }, NOW);
  assert.equal(gated.row.status, 'draft');
  assert.equal(gated.publishable, true);
  const flagged = draftGate({ ...good, status: 'published', funding_amount: '' }, NOW);
  assert.equal(flagged.row.status, 'draft');
  assert.equal(flagged.publishable, false);
});

test('submission approval: draft only, never silently Fully funded', () => {
  const sub = {
    title: 'Community Scholarship 2027', organization: 'Example', country: 'Germany',
    deadline: '2027-02-01', application_url: 'https://example.edu/apply',
    description: 'Submitted by a reader.', status: 'published',
  };
  const { row, blockers, funding } = submissionDraft(sub, NOW);
  assert.equal(row.status, 'draft');
  assert.notEqual(row.funding_type, 'Full');
  assert.equal(funding.class, 'Unverified');
  assert.ok(blockers.some((b) => b.code === 'funding_label'));
  const complete = submissionDraft({
    ...sub, funding_type: 'Full',
    funding_amount: 'Competitive: full tuition, monthly stipend and accommodation',
  }, NOW);
  assert.equal(complete.row.status, 'draft');
  assert.equal(complete.publishable, true);
});

const bulkText = (funding) => `1. Example Scholarship 2027
Organization: Example University
Country: Germany
Degree Level: Masters
Funding Type: ${funding}
Deadline: 1 February 2027
Official Application Link: https://example-university.edu/apply
SEO-Friendly Summary: Reviewed 2026-12-27. Programme details for applicants.`;

test('bulk parser classifies by coverage components and preserves evidence', () => {
  const [full] = parseBulkText(bulkText('Competitive fully funded — full tuition and monthly stipend'));
  assert.equal(full.funding_type, 'Full');
  assert.match(full.funding_amount, /full tuition and monthly stipend/i);
  assert.equal(full.status, 'draft');

  const [tuitionOnly] = parseBulkText(bulkText('Competitive tuition-only waiver'));
  assert.equal(tuitionOnly.funding_type, 'Partial');

  const [bareClaim] = parseBulkText(bulkText('Fully funded'));
  assert.equal(bareClaim.funding_type, 'Partial');
  const { blocked } = bulkImportGate([bareClaim], NOW);
  assert.equal(blocked.length, 1);
  assert.ok(blocked[0].blockers.some((b) => b.code === 'funding_label'));
});

test('bulk import gate: duplicates block, shared portal only warns, drafts forced', () => {
  const rows = [
    { ...good, status: 'published' },
    { ...good, title: 'Other Award 2027', status: 'published' },
  ];
  const sharedPortal = bulkImportGate(rows, NOW);
  assert.equal(sharedPortal.blocked.length, 0);
  assert.ok(sharedPortal.gated[0].issues.some((i) => i.code === 'duplicate_official_url' && i.severity === 'warning'));
  assert.ok(sharedPortal.importable.every((r) => r.status === 'draft'));

  const duplicate = bulkImportGate([good, { ...good }], NOW);
  assert.equal(duplicate.blocked.length, 2);
  assert.ok(duplicate.blocked[0].blockers.some((b) => b.code === 'duplicate_title'));
});

test('editorial ingest report flags published rows failing the gate', () => {
  const today = '2027-02-01';
  const scan = { checked: today, sources: [{ url: good.application_url, status: 'unchanged' }], leads: [] };
  const clean = report([{ ...good, id: 'a', deadline: today }], scan, [], today);
  assert.equal(clean.stats.dataQuality, 0);
  const unverified = report(
    [{ ...good, id: 'b', deadline: today, funding_amount: '' }], scan, [], today,
  );
  assert.ok(unverified.stats.dataQuality >= 1);
  assert.ok(unverified.items.some((i) => i.kind === 'Data quality' && /funding_label/.test(i.detail)));
});

test('editorial draft generation passes the gate and stays drafts-only', () => {
  const rows = drafts('2026-12-17');
  assert.ok(rows.length > 0);
  assert.ok(rows.every((r) => r.status === 'draft'));
  assert.ok(rows.every((r) => publishGate(r, new Date('2026-12-17T00:00:00Z')).allowed));
});
