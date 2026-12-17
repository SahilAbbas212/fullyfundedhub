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

// Preserve legacy database values and recognise explicit reviewed coverage only.
export function fundingClass(row) {
  const label = row.funding_amount?.split(' — ')[0];
  return ['Full tuition','Need-based financial aid'].includes(label) ? label : row.funding_type;
}

export function fundingLabel(row) {
  const type = fundingClass(row);
  return type === 'Full' ? 'Fully funded' : type === 'Partial' ? 'Partial funding' : type || 'Funding unspecified';
}

export function matches(row, filters, search) {
  row = {...row, funding_type: fundingClass(row)};
  if (filterKeys.some(key => filters[key] && normalize(row[key]) !== normalize(filters[key]))) return false;
  if (!normalize(search)) return true;
  const words = [fundingLabel(row),row.title, row.organization, row.description, ...filterKeys.map(key => row[key])];
  for (const [label, [key, value]] of Object.entries(shortcuts)) {
    if (normalize(row[key]) === normalize(value)) words.push(label);
  }
  const text = normalize(words.join(' '));
  return normalize(search).split(/\s+/).every(word => text.includes(word));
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
    if (error || !Array.isArray(data) || !Number.isInteger(count)) throw new Error('Catalog unavailable');
    for (const row of data) {
      if (seen.has(row.id)) throw new Error('Catalog changed during loading');
      seen.add(row.id);
      rows.push(row);
    }
    if (rows.length === count) return rows;
    if (!data.length || rows.length > count) throw new Error('Incomplete catalog');
  }
}
