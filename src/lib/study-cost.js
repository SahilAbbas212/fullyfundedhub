// First-year estimates in one user-selected currency; no exchange-rate assumptions.
const bounds = {
  tuition: 1e9, waiver: 100, monthly: 1e9, livingMonths: 12,
  stipend: 1e9, stipendMonths: 12, oneTime: 1e9, otherGrant: 1e9,
};

/** @param {Record<string, string | number>} input */
export function estimateStudyCost(input) {
  /** @type {Record<string, number>} */
  const v = {};
  for (const [key, max] of Object.entries(bounds)) {
    const raw = input[key];
    if (raw == null || String(raw).trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > max) return null;
    if (key.endsWith('Months') && !Number.isInteger(n)) return null;
    v[key] = n;
  }
  const tuitionDue = v.tuition * (1 - v.waiver / 100);
  const living = v.monthly * v.livingMonths;
  const gross = v.tuition + living + v.oneTime;
  const tuitionSupport = v.tuition - tuitionDue;
  const cashSupport = v.stipend * v.stipendMonths + v.otherGrant;
  const costsAfterWaiver = tuitionDue + living + v.oneTime;
  return { gross, tuitionDue, living, tuitionSupport, cashSupport,
    remaining: Math.max(0, costsAfterWaiver - cashSupport),
    surplus: Math.max(0, cashSupport - costsAfterWaiver) };
}
