export const shortcuts = {
  Scholarships: ['opportunity_type', 'Scholarship'],
  Internships: ['opportunity_type', 'Internship'],
  'Fully Funded': ['funding_type', 'Full'],
  Masters: ['degree_level', 'Masters'],
  PhD: ['degree_level', 'PhD'],
};

export const filterKeys = ['opportunity_type', 'degree_level', 'funding_type', 'country', 'field_of_study'];

export function daysUntil(deadline, now = new Date()) {
  if (!deadline) return null;
  // Date-only deadlines are calendar days. Avoid UTC parsing and DST rounding.
  const end = Date.parse(deadline.slice(0, 10) + 'T00:00:00Z');
  if (!Number.isFinite(end)) return null;
  return (end - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000;
}

const normalize = value => String(value ?? '').trim().toLowerCase();

// Funding-label QA guardrail: classify by the award's actual coverage
// components (tuition + living support), never by how competitive or
// selective the award is. "Competitive", "subject to selection", merit and
// similar selection language describe who gets the award, not what it pays,
// so they must not downgrade a fully-covering award to Partial — and a
// competitive tuition-only award is Partial because of its coverage, not
// its competitiveness. The coarse stored funding_type (Full/Partial) is a
// claim, not evidence: with no itemised coverage evidence the row is
// 'Unverified' (flagged needs-review), never silently Full or Partial.
const selectionSignals = /\b(competitive|competition|merit[- ]based|subject to selection|selected (?:applicants|candidates|students)|top applicants)\b/i;
const needBasedSignal = /\bneed[- ]based\b/i;
const explicitPartialSignal = /\bpartial(?:ly)?\b/i;
const tuitionOnlySignal = /\b(?:tuition|fees)[- ]only\b|\bonly (?:tuition|fees)\b/i;
const contributionSignal = /\bcontribution\b/i;
const cappedTuitionSignal = /\bup to\b[^.;]{0,30}\b(?:tuition|fees|%)|\b\d{1,2}\s*%\s*(?:of\s+)?(?:tuition|fees)\b/i;
const conditionalCoverageSignal = /\bsubject to (?:availability|funding)\b|\bconditional (?:funding|coverage|award amount)\b/i;
const fullTuitionSignal = /\bfull tuition\b|\b100\s*%\s*(?:of\s+)?tuition\b|\ball tuition\b|\btuition(?: fees)?\b[^.;]{0,30}\b(?:fully covered|covered in full|waived in full)\b/i;
const tuitionSignal = /\btuition\b/i;
const livingSignal = /\b(?:stipend|living (?:allowance|expenses|costs|support)|monthly allowance|maintenance allowance|accommodation|housing|boarding|rent allowance|salaried|salary)\b|(?:€|EUR|£|GBP|\$|USD|HUF|PKR)\s*[\d,]+(?:\.\d+)?\s*(?:\/|per\s+)(?:month|mo\b)|[\d,]+\s*(?:\/|per\s+)(?:month|mo\b)/i;
// A living component that is explicitly absent/none is not living support.
const livingAbsentSignal = /\b(?:no|without|not covered|excluded)\b[^.;]{0,20}\b(?:stipend|living|accommodation|housing)\b|\b(?:stipend|living|accommodation|housing)\b[^.;]{0,20}\b(?:not covered|excluded|none)\b/i;

/**
 * Evidence-based funding assessment for one row.
 * Returns { class, status, components, issues } where class is one of
 * 'Full' | 'Partial' | 'Full tuition' | 'Need-based financial aid' |
 * 'Unverified' | null (no funding claim at all), status is 'verified' |
 * 'needs-review', and components records what the coverage text itemises.
 */
export function fundingAssessment(row) {
  const amount = String(row?.funding_amount ?? '').trim();
  const benefits = Array.isArray(row?.benefits) ? row.benefits.join('; ') : '';
  const evidence = [amount, benefits].filter(Boolean).join('; ');
  const claimed = String(row?.funding_type ?? '').trim();
  // Living support that is only a contribution towards costs is partial
  // living coverage, not the living component of a full package.
  const livingContributionOnly = contributionSignal.test(evidence)
    && !/\b(?:stipend|monthly allowance|maintenance allowance|living allowance)\b/i.test(evidence);
  const components = {
    fullTuition: fullTuitionSignal.test(evidence),
    tuition: tuitionSignal.test(evidence),
    // Clause-level: vague "housing assistance, amount unspecified" is not
    // adequate living-support evidence; a concrete boarding/stipend clause is.
    living: evidence.split(/[;.]/).some(clause => livingSignal.test(clause)
      && !/unspecified|assistance/i.test(clause))
      && !livingAbsentSignal.test(evidence) && !livingContributionOnly,
    competitive: selectionSignals.test(evidence),
  };
  if (!evidence && !claimed) {
    return { class: null, status: 'needs-review', components, issues: [] };
  }
  // Reviewed label segment written by editors/importers, e.g.
  // "Full tuition — fees only" or "Fully funded — tuition and boarding".
  const segment = amount.split(' — ')[0].trim();
  let cls = null;
  if (needBasedSignal.test(segment) || segment === 'Need-based financial aid') {
    cls = 'Need-based financial aid';
  } else if (explicitPartialSignal.test(evidence) || conditionalCoverageSignal.test(evidence)) {
    cls = 'Partial';
  } else if (components.fullTuition && components.living && !tuitionOnlySignal.test(evidence)) {
    // Full coverage wins even when the award is competitive/selective or
    // an extra (travel etc.) is only a contribution / capped amount.
    cls = 'Full';
  } else if (segment === 'Fully funded' && components.tuition && components.living
    && !tuitionOnlySignal.test(evidence) && !contributionSignal.test(evidence)
    && !cappedTuitionSignal.test(evidence)) {
    // Reviewed explicit label backed by itemised tuition AND living
    // support. The label plus tuition info alone is not Full: without
    // adequate living-support evidence it falls through to Full tuition
    // (only when full tuition is evidenced), Partial (only when a
    // tuition-only/contribution/capped award is evidenced), or otherwise
    // Unverified/needs-review below.
    cls = 'Full';
  } else if (cappedTuitionSignal.test(evidence)) {
    cls = 'Partial';
  } else if (segment === 'Full tuition' || components.fullTuition) {
    cls = 'Full tuition';
  } else if (tuitionOnlySignal.test(evidence) || contributionSignal.test(evidence)) {
    cls = 'Partial';
  } else if (segment === 'Partial funding' || segment === 'Partial') {
    cls = 'Partial';
  }
  if (!cls) {
    return {
      class: 'Unverified',
      status: 'needs-review',
      components,
      issues: ['funding evidence missing or insufficient to classify coverage; flagged unverified/needs-review — itemise tuition and living support before publishing'],
    };
  }
  const issues = [];
  // Stored type is coarse (Full/Partial). Full-tuition and need-based
  // classes legitimately sit under a stored 'Partial'; every other
  // disagreement is an editorial conflict to fix, in either direction.
  const compatible = claimed === cls
    || (claimed === 'Partial' && (cls === 'Full tuition' || cls === 'Need-based financial aid'));
  if (claimed && !compatible) {
    issues.push(`funding_type=${claimed} conflicts with itemised coverage classified as ${cls}; label follows coverage pending editorial review`);
  }
  return { class: cls, status: issues.length ? 'needs-review' : 'verified', components, issues };
}

export function fundingIssues(row) {
  return fundingAssessment(row || {}).issues;
}

export function fundingClass(row) {
  return fundingAssessment(row || {}).class;
}

export function fundingLabel(row) {
  const type = fundingClass(row);
  return type === 'Full' ? 'Fully funded'
    : type === 'Partial' ? 'Partial funding'
    : type === 'Unverified' ? 'Funding unverified'
    : type || 'Funding unspecified';
}

// Search phrases are normalized equally in the query and searchable text.
const searchText = value => normalize(value).normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[’']/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

/** @type {[RegExp, string][]} */
const aliases = [
  [/\b(?:a i|ai)\b/g, 'artificial intelligence'],
  [/\b(?:c s|cs)\b/g, 'computer science'],
  [/\bcyber security\b/g, 'cybersecurity'],
  [/\b(?:usa|u s a|u s|united states of america)\b/g, 'united states'],
  [/\b(?:uk|u k)\b/g, 'united kingdom'],
  [/\b(?:uae|u a e)\b/g, 'united arab emirates'],
  [/\bcomputer sciences\b/g, 'computer science'],
  [/\b(?:turkiye|turkey)\b/g, 'turkey'],
  [/\b(?:hkust|hong kong university of science and technology)\b/g, 'hkust'],
  [/\b(?:mit|massachusetts institute of technology)\b/g, 'mit'],
  [/\b(?:scholarships|scholorships?|scholarhips?)\b/g, 'scholarship'],
  [/\binternships\b/g, 'internship'],
];

function expand(value, query = true) {
  // Lowercase "it" and "us" in descriptions are ordinary pronouns, not aliases.
  const source = query
    ? searchText(value).replace(/\b(?:i t|it)\b/g, 'information technology').replace(/\bus\b/g, 'united states')
    : searchText(String(value ?? '').replace(/\bIT\b/g, 'information technology').replace(/\bUS\b/g, 'united states'));
  return aliases.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), source);
}

/** @type {[RegExp, string][]} */
const fundingIntents = [
  [/\b(?:fully funded|full funded|full funding|fully financed|full founded|fully founded)\b/g, 'Full'],
  [/\b(?:full tuition|100 tuition|100 percent tuition)\b/g, 'Full tuition'],
  [/\b(?:partial funding|partially funded|partial scholarship)\b/g, 'Partial'],
  [/\b(?:need based financial aid|need based aid|need based)\b/g, 'Need-based financial aid'],
];
/** @type {[RegExp, string][]} */
const degreeIntents = [
  [/\b(?:undergraduates?|undergrad|bachelors?|bsc|b sc|bs|b s)(?: degree(?:s)?)?\b/g, 'Undergraduate'],
  [/\b(?:masters?|msc|m sc|ms|m s)(?: degree(?:s)?)?\b/g, 'Masters'],
  [/\b(?:phd|ph d|doctorate|doctoral)(?: degree(?:s)?)?\b/g, 'PhD'],
];
const stopWords = new Set(['a', 'an', 'the', 'in', 'for', 'of', 'and', 'to', 'at', 'with', 'find', 'search']);

export const directorySearchMetadata = {
  title: 'Find Fully Funded Scholarships & Internships | FullyFundedHub',
  description: 'Explore international scholarships for undergraduate, master’s and PhD students. Compare fully funded, full-tuition and partial awards by country, subject and deadline.',
};

export const searchExamples = ['Fully funded bachelors', 'Computer science', 'Indonesia', 'Masters scholarships'];

export function matches(row, filters, search) {
  row = {...row, funding_type: fundingClass(row)};
  if (filterKeys.some(key => filters[key] && normalize(row[key]) !== normalize(filters[key]))) return false;
  if (!normalize(search)) return true;
  let query = expand(search);
  const requiredFunding = new Set();
  const requiredDegrees = new Set();
  for (const [pattern, value] of fundingIntents) {
    query = query.replace(pattern, () => { requiredFunding.add(value); return ' '; });
  }
  for (const [pattern, value] of degreeIntents) {
    query = query.replace(pattern, () => { requiredDegrees.add(value); return ' '; });
  }
  if ([...requiredFunding].some(value => normalize(row.funding_type) !== normalize(value))) return false;
  if ([...requiredDegrees].some(value => normalize(row.degree_level) !== normalize(value))) return false;
  // Never infer a funding or degree classification from descriptive prose.
  const words = [fundingLabel(row), row.title, row.organization, row.description, ...filterKeys.map(key => row[key])];
  const tokens = new Set(expand(words.join(' '), false).split(' '));
  const terms = query.split(/\s+/).filter(word => word && !stopWords.has(word));
  return terms.every(word => tokens.has(word) || (word.length >= 3 && [...tokens].some(token => token.startsWith(word))));
}

export function byDeadline(a, b) {
  return (a.deadline || '9999').localeCompare(b.deadline || '9999');
}

export function summarize(rows) {
  const active = rows.filter(row => !(daysUntil(row.deadline) < 0));
  const featured = active.sort((a, b) =>
    Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) || byDeadline(a, b)
  ).slice(0, 4);
  return {
    featured,
    count: active.length,
    countries: new Set(active.map(row => normalize(row.country)).filter(Boolean)).size,
  };
}

export async function readPages(fetchPage) {
  const rows = [];
  const seen = new Set();
  while (true) {
    const { data, error, count } = await fetchPage(rows.length, rows.length + 199);
    if (error || !Array.isArray(data) || !Number.isInteger(count)) {
      // Preserve the provider error code/message (e.g. missing slug column)
      // so callers can fall back; message stays generic for UI display.
      const err = /** @type {any} */ (new Error('Catalog unavailable'));
      err.code = error?.code; err.cause = error;
      throw err;
    }
    for (const row of data) {
      if (seen.has(row.id)) throw new Error('Catalog changed during loading');
      seen.add(row.id);
      rows.push(row);
    }
    if (rows.length === count) return rows;
    if (!data.length || rows.length > count) throw new Error('Incomplete catalog');
  }
}

/** Genuine editorial review date for a row: an explicit reviewed-date
 *  field when present, else the "Reviewed YYYY-MM-DD" line editors put in
 *  the description. Null when neither exists — never invent one. */
export function reviewedDate(row) {
  const real = (value) => {
    const day = String(value ?? '').trim().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const parsed = new Date(day + 'T00:00:00Z');
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day ? day : null;
  };
  for (const value of [row?.reviewed_at, row?.last_reviewed_at, row?.verified_on]) {
    const day = real(value);
    if (day) return day;
  }
  const match = String(row?.description ?? '').match(/^Reviewed (\d{4}-\d{2}-\d{2})$/m);
  return match ? real(match[1]) : null;
}
