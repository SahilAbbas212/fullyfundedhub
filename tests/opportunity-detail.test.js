import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detailSections, documentChecklist, fundingRows, overviewFacts, sourceReview,
} from '../src/lib/opportunity-detail.js';

const opp = {
  title: 'Example Scholarship 2027', organization: 'Example University', country: 'Germany',
  degree_level: 'Masters', field_of_study: 'Computer Science', opportunity_type: 'Scholarship',
  funding_type: 'Full', funding_amount: 'Full tuition and monthly stipend',
  deadline: '2027-03-01', application_url: 'https://example-university.edu/apply',
  description: 'Reviewed 2026-12-27\nBring your transcripts and passport.',
  benefits: ['Tuition', 'Stipend'], eligibility_criteria: ['CV and recommendation letters required'],
  application_steps: ['Upload degree certificate'],
};

test('sourceReview only with a genuine review date', () => {
  assert.deepEqual(sourceReview(opp), { reviewed: '2026-12-27', officialHost: 'example-university.edu' });
  assert.equal(sourceReview({ ...opp, description: 'No review line' }), null);
  assert.equal(sourceReview({}), null);
});

test('overviewFacts includes only present fields with honest funding label', () => {
  const facts = overviewFacts(opp);
  assert.ok(facts.some((f) => f.label === 'Funding' && f.value === 'Fully funded'));
  assert.ok(facts.some((f) => f.label === 'Country' && f.value === 'Germany'));
  const sparse = overviewFacts({ funding_type: 'Partial', funding_amount: 'Partial funding — contribution towards fees' });
  assert.deepEqual(sparse, [{ label: 'Funding', value: 'Partial funding' }]);
  // Conditional coverage is never upgraded to Fully funded in the overview.
  const conditional = overviewFacts({ funding_type: 'Full', funding_amount: 'Competitive contribution' });
  assert.equal(conditional[0].value, 'Partial funding');
});

test('fundingRows: label, coverage, benefits, deadline', () => {
  const rows = fundingRows(opp);
  assert.deepEqual(rows.map((r) => r.label), ['Funding level', 'Coverage', 'Benefits listed', 'Deadline']);
  assert.equal(rows[3].value, '2027-03-01');
  assert.deepEqual(fundingRows({ funding_type: 'Partial', deadline_note: 'Rolling' }).map((r) => r.label),
    ['Funding level', 'Deadline']);
});

test('documentChecklist extracts listing-mentioned documents', () => {
  const checklist = documentChecklist(opp);
  assert.equal(checklist.source, 'listing');
  assert.ok(checklist.items.includes('Academic transcripts'));
  assert.ok(checklist.items.includes('Passport / ID document'));
  assert.ok(checklist.items.includes('CV / résumé'));
  assert.ok(checklist.items.includes('Recommendation letter(s)'));
  assert.ok(checklist.items.includes('Degree certificate'));
});

test('documentChecklist falls back to clearly-marked typical list', () => {
  const checklist = documentChecklist({ description: 'A great programme.', eligibility_criteria: [], application_steps: [] });
  assert.equal(checklist.source, 'typical');
  assert.ok(checklist.items.length >= 3);
});

test('detailSections only lists sections that will render', () => {
  assert.deepEqual(detailSections(opp).map((s) => s.id),
    ['overview', 'about', 'benefits', 'eligibility', 'documents', 'how-to-apply', 'funding', 'guides']);
  assert.deepEqual(detailSections({}).map((s) => s.id),
    ['overview', 'documents', 'funding', 'guides']);
});
