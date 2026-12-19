const clean = (value) => String(value ?? '').trim();
const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(clean(value).slice(0, 10));
const issue = (code, severity, message, recommendation) => ({ code, severity, message, recommendation });
// Rolling status must be explicit, not inferred from a missing date alone.
const rollingDeadline = (row) => {
  const description = clean(row.description);
  const officialLink = clean(row.application_url);
  return !clean(row.deadline) && /^https:\/\/[^\s]+$/i.test(officialLink)
    && /\b(?:no fixed deadline|rolling applications?|applications? (?:are )?accepted (?:year[ -]?round|throughout the year|on a rolling basis)|apply (?:year[ -]?round|anytime))\b/i.test(description);
};

export function auditListing(row, today = new Date().toISOString().slice(0, 10)) {
  const findings = [];
  const title = clean(row.title);
  const description = clean(row.description);
  const organization = clean(row.organization);
  const deadline = clean(row.deadline).slice(0, 10);
  if (!title) findings.push(issue('missing_title', 'critical', 'Missing page title', 'Add a specific scholarship name.'));
  else if (title.length < 25) findings.push(issue('short_title', 'medium', 'Scholarship title is short', 'Use a descriptive, accurate title without keyword stuffing.'));
  if (!organization) findings.push(issue('missing_provider', 'high', 'Missing provider', 'Identify the university or funding organization.'));
  if (!description) findings.push(issue('missing_overview', 'high', 'Listing overview is missing', 'Add a factual, original overview; do not invent scholarship details.'));
  if (!validDate(deadline) && !rollingDeadline(row)) findings.push(issue('unknown_deadline', 'high', 'Deadline is not verified', 'Confirm the deadline from the official source.'));
  else if (validDate(deadline) && deadline < today) findings.push(issue('expired_deadline', 'high', 'Published opportunity is expired', 'Review status and update or archive after verification.'));
  if (!/^https:\/\/[^\s]+$/i.test(clean(row.application_url))) findings.push(issue('missing_official_link', 'high', 'Missing HTTPS application URL', 'Verify and add the official application link.'));
  if (!clean(row.country)) findings.push(issue('missing_country', 'medium', 'Missing country', 'Specify the host country.'));
  if (!clean(row.degree_level)) findings.push(issue('missing_degree', 'medium', 'Missing degree level', 'Specify eligible degree levels.'));
  return { id: row.id, type: 'Scholarship', title: title || '(Untitled listing)', url: `/opportunities/${encodeURIComponent(row.id)}`, findings };
}

export function auditBlog(row) {
  const findings = [];
  const title = clean(row.title);
  const body = clean(row.content ?? row.body ?? row.description);
  const excerpt = clean(row.excerpt);
  if (!title) findings.push(issue('missing_title', 'critical', 'Missing blog title', 'Write a clear and unique title.'));
  if (!body) findings.push(issue('missing_article_body', 'high', 'Article content is missing', 'Add useful original content before publishing.'));
  if (!excerpt) findings.push(issue('missing_excerpt', 'medium', 'Article excerpt is missing', 'Add a concise accurate summary used in the page description.'));
  return { id: row.id, type: 'Blog', title: title || '(Untitled article)', url: `/blog/${encodeURIComponent(row.id)}`, findings };
}

export function buildSeoReport(listings, posts, today) {
  const pages = [...listings.map((r) => auditListing(r, today)), ...posts.map(auditBlog)];
  const titleGroups = new Map();
  for (const page of pages) {
    const key = page.type + ':' + page.title.trim().toLowerCase();
    if (page.title.startsWith('(')) continue;
    titleGroups.set(key, [...(titleGroups.get(key) || []), page]);
  }
  for (const duplicates of titleGroups.values()) {
    if (duplicates.length < 2) continue;
    for (const page of duplicates) page.findings.push(issue('duplicate_title', 'high', 'Title is repeated across published pages', 'Review page intent and differentiate titles without changing URLs automatically.'));
  }
  const findings = pages.flatMap((p) => p.findings.map((f) => ({ ...f, page: p.title, type: p.type, url: p.url })));
  const rank = { critical: 0, high: 1, medium: 2, low: 3 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || a.page.localeCompare(b.page));
  return { pages: pages.length, issues: findings.length, affected: pages.filter((p) => p.findings.length).length, findings };
}
