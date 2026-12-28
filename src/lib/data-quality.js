// Publisher data-quality validation for opportunity rows. Pure and offline:
// it never fetches official URLs (liveness is a separate, scheduled check);
// it flags structural problems an editor must fix before publishing.
// severity 'error' blocks publish in the admin form; 'warning' is review-only.
import { daysUntil, fundingAssessment, fundingClass, fundingIssues, reviewedDate } from './catalog.js';
export { reviewedDate };
import { applicationLink } from './deadlines.js';
import { isValidSlug } from './slug.js';

const issue = (code, severity, message) => ({ code, severity, message });
const text = (v) => String(v ?? '').trim();

/** @type {[RegExp, string][]} */
const ARTIFACTS = [
  [/�/, 'replacement character (mojibake)'],
  [/&(?:amp|lt|gt|quot|#39|nbsp);/, 'HTML entity in plain text'],
  [/\*\*[^*]+\*\*/, 'markdown bold markers'],
  [/\[(?:VERIFY|TODO|TBD)[^\]]*\]/i, 'editorial placeholder'],
  [/\blorem ipsum\b/i, 'lorem ipsum placeholder'],
];
const artifactPatterns = ARTIFACTS;

function realDate(value) {
  const day = text(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const parsed = new Date(day + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day ? day : null;
}

export function validateOpportunity(row, now = new Date()) {
  const issues = [];
  if (!text(row?.title)) issues.push(issue('missing_title', 'error', 'Title is required.'));
  if (!text(row?.organization)) issues.push(issue('missing_organization', 'warning', 'Organization is missing.'));
  if (!text(row?.country)) issues.push(issue('missing_country', 'warning', 'Country is missing.'));

  const url = text(row?.application_url);
  if (!url) {
    issues.push(issue('missing_official_url', 'error', 'Official application URL is required.'));
  } else if (!applicationLink(url)) {
    issues.push(issue('invalid_official_url', 'error', 'Official URL is not a valid http(s) URL without credentials.'));
  } else if (!/^https:\/\//i.test(url)) {
    issues.push(issue('insecure_official_url', 'warning', 'Official URL is http, not https.'));
  }

  if (text(row?.deadline)) {
    if (!realDate(row.deadline)) {
      issues.push(issue('invalid_deadline', 'error', `Deadline "${row.deadline}" is not a real calendar date.`));
    } else if (daysUntil(row.deadline, now) < 0) {
      issues.push(issue('expired_deadline', 'warning', 'Deadline has passed; confirm the next intake before publishing.'));
    }
  } else if (!text(row?.deadline_note)) {
    issues.push(issue('missing_deadline', 'warning', 'No deadline or deadline note (rolling/unspecified must be explicit).'));
  }

  // Funding classification conflicts and unverified funding evidence block
  // publishing on every pathway (see publishGate): a row may sit in draft
  // flagged needs-review, but must not go live mislabelled or unitemised.
  for (const message of fundingIssues(row || {})) {
    issues.push(issue('funding_label', 'error', message));
  }
  // A "fully funded" claim in the title must agree with the derived label,
  // which follows itemised coverage components (competitiveness alone
  // neither earns nor loses the Fully funded label).
  if (/\bfully funded\b/i.test(text(row?.title)) && fundingClass(row || {}) !== 'Full') {
    issues.push(issue('funding_claim_mismatch', 'error', 'Title claims "fully funded" but coverage is not itemised full funding.'));
  }
  // Absolute fee/IELTS claims need an official-source review note on the row.
  const claims = `${text(row?.title)} ${text(row?.description)}`;
  const reviewed = /^Reviewed \d{4}-\d{2}-\d{2}$/m.test(text(row?.description));
  if (!reviewed && /\b(no|without|zero)[- ](application )?fee\b/i.test(claims)) {
    issues.push(issue('unverified_fee_claim', 'warning', '"No fee" claim has no Reviewed date; verify against the official call.'));
  }
  if (!reviewed && /\b(no|without) IELTS\b/i.test(claims)) {
    issues.push(issue('unverified_ielts_claim', 'warning', '"No IELTS" claim has no Reviewed date; programme language rules may still apply.'));
  }

  for (const field of ['title', 'organization', 'description', 'funding_amount']) {
    const value = text(row?.[field]);
    for (const [pattern, label] of artifactPatterns) {
      if (pattern.test(value)) issues.push(issue('formatting_artifact', 'warning', `${field} contains ${label}.`));
    }
  }
  if (row?.slug && !isValidSlug(row.slug)) {
    issues.push(issue('invalid_slug', 'error', `Slug "${row.slug}" is reserved or malformed.`));
  }
  issues.push(...contradictions(row, now));
  return issues;
}

const MONTHS = { january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11 };

/** Internal contradictions between fields of the same row. All warnings:
 *  a human editor decides which side is right; nothing auto-corrects or
 *  auto-publishes. Narrow patterns only, to avoid false positives. */
export function contradictions(row, now = new Date()) {
  const issues = [];
  const title = text(row?.title);
  const description = text(row?.description);
  const deadline = realDate(row?.deadline);
  const note = text(row?.deadline_note);

  if (deadline && daysUntil(deadline, now) < 0 && /\b(rolling|open now|now open|applications open)\b/i.test(note)) {
    issues.push(issue('contradiction_deadline_note', 'warning', 'Deadline has passed but the deadline note says applications are open/rolling.'));
  }
  // Intake year in the title vs deadline year. A 2027 intake legitimately
  // closes in late 2026, so only flag gaps of 2+ years either way.
  const titleYear = title.match(/\b(20\d{2})\b/)?.[1];
  if (titleYear && deadline && Math.abs(Number(deadline.slice(0, 4)) - Number(titleYear)) >= 2) {
    issues.push(issue('contradiction_title_year', 'warning', `Title year ${titleYear} is 2+ years from the ${deadline.slice(0, 4)} deadline; check for a stale cycle.`));
  }
  // A different explicit deadline date stated in the description.
  const stated = description.match(/\bdeadline[^.\n]{0,40}?(\d{4}-\d{2}-\d{2})\b/i)?.[1]
    || (() => {
      const m = description.match(/\bdeadline[^.\n]{0,40}?(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\b/i);
      return m ? new Date(Date.UTC(Number(m[3]), MONTHS[m[2].toLowerCase()], Number(m[1]))).toISOString().slice(0, 10) : null;
    })();
  if (deadline && stated && realDate(stated) && stated !== deadline) {
    issues.push(issue('contradiction_description_deadline', 'warning', `Description states deadline ${stated} but the deadline field is ${deadline}.`));
  }
  if (/\b(no|without|zero)[- ](application )?fee\b/i.test(title)
    && /\bapplication fee of\b|\bfee:\s*[$€£]?\s*\d/i.test(description)) {
    issues.push(issue('contradiction_fee_claim', 'warning', 'Title claims no fee but the description states an application fee.'));
  }
  if (/\b(no|without) IELTS\b/i.test(title) && /\bIELTS[^.\n]{0,30}\b(required|minimum|band)\b/i.test(description)) {
    issues.push(issue('contradiction_ielts_claim', 'warning', 'Title claims no IELTS but the description states an IELTS requirement.'));
  }
  if (row?.funding_type && row.funding_type !== 'Full'
    && /^\s*(fully funded|full funding)\b/i.test(text(row?.funding_amount))) {
    issues.push(issue('contradiction_funding_text', 'warning', `funding_type is ${row.funding_type} but coverage text starts with a full-funding claim.`));
  }
  const reviewed = reviewedDate(row);
  if (reviewed && daysUntil(reviewed, now) > 0) {
    issues.push(issue('future_review_date', 'warning', `Reviewed date ${reviewed} is in the future.`));
  } else if (reviewed && daysUntil(reviewed, now) < -180) {
    issues.push(issue('stale_review', 'warning', `Last reviewed ${reviewed} (over 180 days ago); re-verify against the official call.`));
  }
  return issues;
}

const normalizeKey = (v) =>
  text(v).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function normalizeOfficialUrl(raw) {
  const link = applicationLink(text(raw));
  if (!link) return '';
  link.hash = '';
  const utmKeys = [];
  link.searchParams.forEach((_, key) => { if (/^utm_/i.test(key)) utmKeys.push(key); });
  utmKeys.forEach((key) => link.searchParams.delete(key));
  return (link.origin + link.pathname.replace(/\/+$/, '') + (link.search || '')).toLowerCase();
}

/** Duplicate detection across a batch/catalog: same official URL, same
 *  normalised title+organization, or same slug. Returns Map index -> issues. */
export function validateCatalog(rows, now = new Date()) {
  const byIndex = new Map(rows.map((row, i) => [i, validateOpportunity(row, now)]));
  // A shared official URL alone is review-only: distinct awards from one
  // institution legitimately share an application portal. Same
  // title+organization or same slug is a blocking duplicate.
  /** @type {[string, (r: any) => string, string, string][]} */
  const groups = [
    ['duplicate_official_url', (r) => normalizeOfficialUrl(r?.application_url), 'Same official URL as another row; confirm distinct awards sharing a portal.', 'warning'],
    ['duplicate_title', (r) => (normalizeKey(r?.title) ? normalizeKey(r.title) + '|' + normalizeKey(r.organization) : ''), 'Same title and organization as another row.', 'error'],
    ['duplicate_slug', (r) => (isValidSlug(r?.slug) ? r.slug : ''), 'Same slug as another row.', 'error'],
  ];
  for (const [code, keyOf, message, severity] of groups) {
    const seen = new Map();
    rows.forEach((row, i) => {
      const key = keyOf(row);
      if (!key) return;
      if (seen.has(key)) {
        byIndex.get(i).push(issue(code, severity, message));
        byIndex.get(seen.get(key)).push(issue(code, severity, message));
      } else seen.set(key, i);
    });
  }
  return byIndex;
}

const titleTokens = (v) => new Set(normalizeKey(v).split(' ').filter((t) => t.length > 2));
const jaccard = (a, b) => {
  if (!a.size || !b.size) return 0;
  const inter = [...a].filter((t) => b.has(t)).length;
  return inter / (a.size + b.size - inter);
};

/**
 * Duplicate detection of import candidates against the EXISTING catalog
 * (validateCatalog only compares rows within a batch — re-importing an
 * already-listed award previously passed cleanly). Exact normalised
 * title+organization or slug match is a blocking error; same official
 * URL or a near-identical title from the same organization is a
 * review warning (distinct awards can share a portal or similar names
 * across intakes). A candidate matching its own id is ignored, so
 * re-validating stored rows does not self-flag.
 * Returns Map candidateIndex -> issues.
 */
export function duplicatesAgainstExisting(candidates, existing) {
  const byIndex = new Map(candidates.map((_, i) => [i, []]));
  const stored = (existing || []).map((row) => ({
    row,
    titleOrg: normalizeKey(row?.title) ? normalizeKey(row.title) + '|' + normalizeKey(row.organization) : '',
    url: normalizeOfficialUrl(row?.application_url),
    slug: isValidSlug(row?.slug) ? row.slug : '',
    org: normalizeKey(row?.organization),
    tokens: titleTokens(row?.title),
  }));
  candidates.forEach((candidate, i) => {
    const titleOrg = normalizeKey(candidate?.title)
      ? normalizeKey(candidate.title) + '|' + normalizeKey(candidate.organization) : '';
    const url = normalizeOfficialUrl(candidate?.application_url);
    const slug = isValidSlug(candidate?.slug) ? candidate.slug : '';
    const org = normalizeKey(candidate?.organization);
    const tokens = titleTokens(candidate?.title);
    for (const entry of stored) {
      if (candidate?.id && entry.row?.id === candidate.id) continue;
      const label = entry.row?.title ? ` "${entry.row.title}"` : '';
      if ((titleOrg && titleOrg === entry.titleOrg) || (slug && slug === entry.slug)) {
        byIndex.get(i).push(issue('duplicate_existing', 'error',
          `Already in the catalog as${label}; update that row instead of importing a copy.`));
        break;
      }
      if (url && url === entry.url) {
        byIndex.get(i).push(issue('duplicate_existing_url', 'warning',
          `Same official URL as existing row${label}; confirm this is a distinct award sharing a portal.`));
      } else if (org && org === entry.org && jaccard(tokens, entry.tokens) >= 0.8) {
        byIndex.get(i).push(issue('duplicate_existing_similar', 'warning',
          `Near-identical title to existing row${label} from the same organization; confirm it is a distinct intake/award.`));
      }
    }
  });
  return byIndex;
}

export const publishBlockers = (row, now) =>
  validateOpportunity(row, now).filter((i) => i.severity === 'error');

/**
 * The single quality gate every publishing pathway must pass before a row
 * can go live: admin create/edit publish, submission approval, bulk
 * import, automated publisher and editorial ingest. `allowed` is false
 * while any error-severity issue (including funding classification
 * conflicts / unverified funding evidence) remains.
 */
export function publishGate(row, now = new Date()) {
  const issues = validateOpportunity(row, now);
  const blockers = issues.filter((i) => i.severity === 'error');
  return {
    allowed: blockers.length === 0,
    blockers,
    warnings: issues.filter((i) => i.severity === 'warning'),
    issues,
    funding: fundingAssessment(row || {}),
  };
}

/**
 * Gate for draft-creating pathways (bulk import, submission approval,
 * editorial draft generation): status is forced to 'draft' whatever the
 * input claims, issues are surfaced for the editor, and `publishable`
 * reports whether the row could pass publishGate as-is. Draft creation
 * itself is not blocked — drafts are where flagged rows get fixed — but
 * nothing reaches 'published' through a draft pathway.
 */
export function draftGate(row, now = new Date()) {
  const gate = publishGate(row, now);
  return {
    row: { ...row, status: 'draft' },
    issues: gate.issues,
    blockers: gate.blockers,
    publishable: gate.allowed,
    funding: gate.funding,
  };
}

/** draftGate for a batch, with cross-row duplicate detection. */
export function batchDraftGate(rows, now = new Date()) {
  const byIndex = validateCatalog(rows, now);
  return rows.map((row, i) => {
    const issues = byIndex.get(i) || [];
    const blockers = issues.filter((item) => item.severity === 'error');
    return {
      row: { ...row, status: 'draft' },
      issues,
      blockers,
      publishable: blockers.length === 0,
      funding: fundingAssessment(row || {}),
    };
  });
}

/** Deterministic 0–100 editorial quality score. Errors cost most, then
 *  warnings, then missing completeness signals. Advisory only: the publish
 *  gate stays publishBlockers(); a high score never overrides an error and
 *  nothing here publishes, approves, or lifts any existing limit. */
export function qualityScore(row, now = new Date()) {
  const issues = validateOpportunity(row, now);
  const deductions = [];
  let score = 100;
  for (const item of issues) {
    const cost = item.severity === 'error' ? 25 : 8;
    score -= cost;
    deductions.push({ code: item.code, cost });
  }
  /** @type {[boolean, string, number][]} */
  const completeness = [
    [text(row?.description).length >= 200, 'short_description', 8],
    [Array.isArray(row?.benefits) && row.benefits.length > 0, 'missing_benefits', 6],
    [Array.isArray(row?.eligibility_criteria) && row.eligibility_criteria.length > 0, 'missing_eligibility', 6],
    [Array.isArray(row?.application_steps) && row.application_steps.length > 0, 'missing_application_steps', 5],
    [Boolean(reviewedDate(row)), 'missing_review_date', 10],
    [Boolean(text(row?.degree_level)), 'missing_degree_level', 3],
    [Boolean(text(row?.field_of_study)), 'missing_field_of_study', 3],
  ];
  for (const [present, code, cost] of completeness) {
    if (!present) { score -= cost; deductions.push({ code, cost }); }
  }
  score = Math.max(0, Math.min(100, score));
  const grade = score >= 90 ? 'excellent' : score >= 75 ? 'good' : score >= 50 ? 'needs-work' : 'poor';
  return { score, grade, deductions, issues };
}

/** Manual-review flags for one row, highest priority first. Pure: flags
 *  route work to a human; they never change status or approvals. */
export function reviewFlags(row, now = new Date()) {
  const flags = [];
  const add = (code, priority, reason) => flags.push({ code, priority, reason });
  const { score, issues } = qualityScore(row, now);
  for (const item of issues) {
    if (item.severity === 'error') add(item.code, 'blocking', item.message);
    else if (item.code.startsWith('contradiction_')) add(item.code, 'high', item.message);
  }
  const days = daysUntil(row?.deadline, now);
  if (days !== null && days < 0) add('expired_deadline', 'high', 'Deadline passed; confirm next intake or archive.');
  else if (days !== null && days <= 14) add('deadline_soon', 'high', `Deadline in ${days} day(s); re-verify before it closes.`);
  const reviewed = reviewedDate(row);
  if (!reviewed) add('never_reviewed', 'medium', 'No genuine review date on the row.');
  else if (daysUntil(reviewed, now) < -90) add('review_overdue', 'medium', `Reviewed ${reviewed}, over 90 days ago.`);
  if (score < 50) add('low_quality', 'medium', `Quality score ${score}/100.`);
  const rank = { blocking: 0, high: 1, medium: 2 };
  return flags.sort((a, b) => rank[a.priority] - rank[b.priority]);
}

/** Re-verification queue across rows: most urgent first. Urgency combines
 *  blocking errors, contradictions, expired/near deadlines, review age and
 *  low quality. `limit` is clamped to 1–50 (existing batch discipline);
 *  rows with no urgency signal are excluded. Read-only planning output —
 *  acting on it still needs the normal editorial approval path. */
export function reverificationQueue(rows, now = new Date(), { limit = 25 } = {}) {
  const cap = Math.max(1, Math.min(50, Math.floor(limit) || 25));
  const entries = [];
  (rows || []).forEach((row, index) => {
    const flags = reviewFlags(row, now);
    if (!flags.length) return;
    const { score } = qualityScore(row, now);
    const reviewed = reviewedDate(row);
    const reviewAgeDays = reviewed ? -daysUntil(reviewed, now) : null;
    let urgency = 100 - score;
    urgency += flags.filter((f) => f.priority === 'blocking').length * 40;
    urgency += flags.filter((f) => f.priority === 'high').length * 20;
    if (reviewAgeDays === null) urgency += 15;
    else urgency += Math.min(30, Math.floor(reviewAgeDays / 30) * 5);
    entries.push({
      index, id: row?.id ?? null, title: text(row?.title) || null,
      urgency, quality: score, reviewed, reviewAgeDays,
      reasons: flags.map((f) => f.code), flags,
    });
  });
  return entries
    .sort((a, b) => b.urgency - a.urgency || a.index - b.index)
    .slice(0, cap);
}
