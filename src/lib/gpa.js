// GPA arithmetic only. Institutional grading conventions and credential evaluation are not inferred.
const number = value => value == null || String(value).trim() === '' ? NaN : Number(value);
const validScale = scale => Number.isFinite(scale) && scale > 0 && scale <= 100;

/** @param {Array<{credits: string|number, points: string|number}>} rows @param {string|number} maximum */
export function weightedGpa(rows, maximum) {
  const scale = number(maximum);
  if (!validScale(scale) || !rows.length || rows.length > 50) return null;
  let credits = 0, quality = 0;
  for (const row of rows) {
    const c = number(row.credits), p = number(row.points);
    if (!Number.isFinite(c) || c <= 0 || c > 10000 || !Number.isFinite(p) || p < 0 || p > scale) return null;
    credits += c;
    quality += c * p;
  }
  return { gpa: quality / credits, credits, quality };
}

/** A proportional scale comparison, NOT a transcript equivalency. */
export function proportionalGpa(value, from, to) {
  const v = number(value), a = number(from), b = number(to);
  if (!validScale(a) || !validScale(b) || !Number.isFinite(v) || v < 0 || v > a) return null;
  return (v / a) * b;
}
