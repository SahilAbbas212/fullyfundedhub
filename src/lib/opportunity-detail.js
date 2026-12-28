// Pure view-model helpers for the opportunity detail page. Everything here
// is derived from fields the public query actually returns; nothing is
// invented. In particular there is no `verified` boolean on public rows,
// so the source indicator only appears when a genuine editorial
// "Reviewed YYYY-MM-DD" line (or reviewed-date field) exists.
import { fundingLabel, reviewedDate } from './catalog.js';
import { applicationLink } from './deadlines.js';

const text = (v) => String(v ?? '').trim();
const list = (v) => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);

/** Source-review indicator data, or null when no genuine review date
 *  exists. `officialHost` is shown alongside so readers can check the
 *  provider directly; this never claims more than "reviewed on <date>". */
export function sourceReview(opp) {
  const reviewed = reviewedDate(opp);
  if (!reviewed) return null;
  const official = applicationLink(opp?.application_url);
  return { reviewed, officialHost: official?.hostname || null };
}

/** Key-fact rows for the overview card. Only present fields are included. */
export function overviewFacts(opp) {
  const facts = [
    ['Type', opp?.opportunity_type],
    ['Funding', fundingLabel(opp || {})],
    ['Organization', opp?.organization],
    ['Country', opp?.country],
    ['Level', opp?.degree_level],
    ['Field', opp?.field_of_study],
  ];
  return facts.filter(([, value]) => text(value)).map(([label, value]) => ({ label, value: text(value) }));
}

/** Funding table rows: the derived label (never an inflated claim), the
 *  itemised coverage text exactly as reviewed, and listed benefits. */
export function fundingRows(opp) {
  const rows = [{ label: 'Funding level', value: fundingLabel(opp || {}) }];
  if (text(opp?.funding_amount)) rows.push({ label: 'Coverage', value: text(opp.funding_amount) });
  const benefits = list(opp?.benefits);
  if (benefits.length) rows.push({ label: 'Benefits listed', value: benefits.join(' · ') });
  if (text(opp?.deadline)) rows.push({ label: 'Deadline', value: text(opp.deadline).slice(0, 10) });
  else if (text(opp?.deadline_note)) rows.push({ label: 'Deadline', value: text(opp.deadline_note) });
  return rows;
}

/** @type {[RegExp, string][]} */
const DOCUMENT_SIGNALS = [
  [/\btranscripts?\b/i, 'Academic transcripts'],
  [/\b(passport|national id|identity document)\b/i, 'Passport / ID document'],
  [/\b(cv|résumé|resume|curriculum vitae)\b/i, 'CV / résumé'],
  [/\b(recommendation|reference) letters?\b/i, 'Recommendation letter(s)'],
  [/\b(statement of purpose|motivation letter|personal statement|essay)\b/i, 'Statement of purpose / motivation letter'],
  [/\b(ielts|toefl|english (proficiency|language) (certificate|test|proof))\b/i, 'English proficiency evidence'],
  [/\b(degree certificate|diploma|graduation certificate)\b/i, 'Degree certificate'],
  [/\b(study plan|research proposal|research plan)\b/i, 'Study / research plan'],
  [/\b(medical (certificate|report|examination))\b/i, 'Medical certificate'],
  [/\b(bank statement|proof of (funds|finances)|financial statement)\b/i, 'Proof of funds'],
];

/** Document checklist. Items are extracted only when the listing's own
 *  eligibility/steps/description mention them (`source: 'listing'`);
 *  otherwise a short generic preparation list is returned clearly marked
 *  `source: 'typical'` so the UI can label it as not provider-specific. */
export function documentChecklist(opp) {
  const haystack = [
    ...list(opp?.eligibility_criteria),
    ...list(opp?.application_steps),
    text(opp?.description),
  ].join('\n');
  const found = DOCUMENT_SIGNALS.filter(([pattern]) => pattern.test(haystack)).map(([, label]) => label);
  if (found.length) return { source: 'listing', items: found };
  return {
    source: 'typical',
    items: [
      'Academic transcripts and certificates',
      'Passport / ID document',
      'CV / résumé',
      'Statement of purpose / motivation letter',
    ],
  };
}

/** Table-of-contents entries for sections that will actually render. */
export function detailSections(opp) {
  const sections = [{ id: 'overview', label: 'Overview' }];
  if (text(opp?.description)) sections.push({ id: 'about', label: 'About this opportunity' });
  if (list(opp?.benefits).length) sections.push({ id: 'benefits', label: 'Benefits' });
  if (list(opp?.eligibility_criteria).length) sections.push({ id: 'eligibility', label: 'Eligibility' });
  sections.push({ id: 'documents', label: 'Document checklist' });
  if (list(opp?.application_steps).length) sections.push({ id: 'how-to-apply', label: 'How to apply' });
  sections.push({ id: 'funding', label: 'Funding details' });
  sections.push({ id: 'guides', label: 'Guides' });
  return sections;
}
