import { screenScholarships } from './scholarship-review.js';

/**
 * Translate the live opportunities schema into the agent's read-only review model.
 * No database writes are performed.
 */
export function catalogRecordToCandidate(row) {
  return {
    id: row.id,
    title: row.title,
    provider: row.organization,
    official_url: row.application_url,
    deadline: row.deadline,
    funding_details: row.funding_amount || null,
    application_fee: row.application_fee ?? null,
    verified: false,
  };
}

export function prepareReviewQueue(incoming, catalog, today = new Date()) {
  if (!Array.isArray(incoming) || !Array.isArray(catalog)) {
    throw new TypeError('Expected incoming and catalog arrays');
  }
  return screenScholarships(
    incoming.map(catalogRecordToCandidate),
    catalog.map(catalogRecordToCandidate),
    today
  ).map((result) => ({
    ...result,
    source_id: result.candidate.id ?? null,
    existing_status: incoming.find((row) => row.id === result.candidate.id)?.status ?? null,
  }));
}

export async function readReviewQueue(fetchPage, incoming, today = new Date()) {
  if (typeof fetchPage !== 'function') throw new TypeError('Expected catalog page loader');
  const catalog = [];
  const seen = new Set();
  let offset = 0;
  for (;;) {
    const { data, error } = await fetchPage(offset, offset + 199);
    if (error || !Array.isArray(data)) throw new Error('Catalog unavailable');
    for (const row of data) {
      if (seen.has(row.id)) throw new Error('Catalog changed during loading');
      seen.add(row.id);
      catalog.push(row);
    }
    if (data.length < 200) break;
    offset += data.length;
    if (offset > 10000) throw new Error('Catalog exceeds review limit');
  }
  return prepareReviewQueue(incoming, catalog, today);
}
