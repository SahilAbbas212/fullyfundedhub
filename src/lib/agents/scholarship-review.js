/**
 * Deterministic, read-only scholarship screening.
 * External research and publication are intentionally separate approval steps.
 */
const normalize = (value) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const normalizeUrl = (value) => {
  try {
    const url = new URL(String(value));
    if (!["https:", "http:"].includes(url.protocol)) return "";
    return url.hostname.toLowerCase().replace(/^www\./, "") + url.pathname.replace(/\/$/, "");
  } catch {
    return "";
  }
};

export function scholarshipKey(item) {
  const official = normalizeUrl(item.official_url ?? item.application_url ?? item.source_url);
  const provider = normalize(item.provider ?? item.university);
  const title = normalize(item.title ?? item.name);
  return official ? `url:${official}` : `name:${provider}|${title}`;
}

export function reviewScholarship(candidate, existing = [], today = new Date()) {
  const reasons = [];
  const warnings = [];
  const title = String(candidate.title ?? candidate.name ?? "").trim();
  const provider = String(candidate.provider ?? candidate.university ?? "").trim();
  const source = String(candidate.official_url ?? candidate.source_url ?? "").trim();
  const deadline = String(candidate.deadline ?? "").trim();
  const key = scholarshipKey(candidate);
  if (!title || !provider) reasons.push("Missing scholarship title or provider");
  if (!source || !/^https:\/\//i.test(source)) reasons.push("Missing HTTPS official source");
  if (!deadline) warnings.push("Deadline not verified");
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(Date.parse(deadline + "T00:00:00Z"))) {
    reasons.push("Invalid deadline; expected YYYY-MM-DD");
  } else {
    const day = new Date(today).toISOString().slice(0, 10);
    if (deadline < day) reasons.push("Deadline has passed");
  }
  const same = existing.some((item) => scholarshipKey(item) === key ||
    (normalize(item.provider ?? item.university) === normalize(provider) &&
     normalize(item.title ?? item.name) === normalize(title)));
  if (same) reasons.push("Possible duplicate in existing catalog");
  if (candidate.verified !== true) warnings.push("Human verification required");
  if (!candidate.funding_details) warnings.push("Funding coverage not verified");
  if (candidate.application_fee === undefined || candidate.application_fee === null) warnings.push("Application fee not verified");
  return {
    key,
    status: reasons.length ? "rejected" : "needs_review",
    reasons,
    warnings,
    publishable: false,
    candidate: { ...candidate, title, provider },
  };
}

export function screenScholarships(candidates, existing = [], today = new Date()) {
  if (!Array.isArray(candidates) || !Array.isArray(existing)) throw new TypeError("Expected candidate and catalog arrays");
  const seen = [...existing];
  return candidates.map((candidate) => {
    const result = reviewScholarship(candidate, seen, today);
    if (result.status !== "rejected") seen.push(result.candidate);
    return result;
  });
}
