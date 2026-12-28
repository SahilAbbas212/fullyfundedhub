// Publishing-pathway helpers: every route that creates or promotes an
// opportunity row goes through the data-quality/funding gate here or in
// data-quality.js directly. Draft pathways force status 'draft'; the only
// route to 'published' is publishGate() passing in the admin form (or the
// automated publisher's equivalent checks in verification/).
import { batchDraftGate, draftGate } from './data-quality.js';

/** Community submission approval: always a draft, gate issues surfaced.
 *  A missing funding claim is stored as the conservative coarse type but
 *  derived classification stays Unverified/needs-review until coverage is
 *  itemised — approval never silently mints a Fully funded row. */
export function submissionDraft(sub, now = new Date()) {
  const draft = {
    title: sub.title,
    organization: sub.organization,
    country: sub.country,
    opportunity_type: sub.opportunity_type || 'Scholarship',
    degree_level: sub.degree_level || 'Masters',
    field_of_study: sub.field_of_study,
    funding_type: sub.funding_type || 'Partial',
    funding_amount: sub.funding_amount,
    deadline: sub.deadline,
    application_url: sub.application_url,
    eligibility_criteria: sub.eligibility_criteria
      ? String(sub.eligibility_criteria).split('\n').map((s) => s.trim()).filter(Boolean)
      : [],
    description: sub.description,
    status: 'draft',
  };
  return draftGate(draft, now);
}

/** Bulk import: batch gate with duplicate detection. Selected rows with
 *  error-severity issues are reported in `blocked` and must be fixed or
 *  deselected before import; importable rows are forced drafts. */
export function bulkImportGate(rows, now = new Date()) {
  const gated = batchDraftGate(rows, now);
  return {
    gated,
    blocked: gated.filter((g) => g.blockers.length > 0),
    importable: gated.filter((g) => g.blockers.length === 0).map((g) => g.row),
  };
}
