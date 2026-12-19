const numeric = value => {
  const cleaned = String(value ?? '').trim().replace(/,/g, '').replace(/%$/, '');
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : 0;
};
export function parseSearchConsoleCsv(input) {
  const text = String(input || '').replace(/^\uFEFF/, '');
  if (text.length > 5_000_000) throw new Error('CSV exceeds 5 MB limit');
  const records = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted && char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(v => v.trim())) records.push(row);
      row = [];
    } else cell += char;
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field');
  row.push(cell);
  if (row.some(v => v.trim())) records.push(row);
  if (records.length < 2) throw new Error('CSV must include a header and at least one row');
  const headers = records.shift().map(h => h.trim().toLowerCase());
  const column = (...names) => headers.findIndex(h => names.includes(h));
  const clicksIndex = column('clicks'), impressionsIndex = column('impressions');
  const positionIndex = column('position'), ctrIndex = column('ctr');
  const nameIndex = column('top queries', 'query', 'queries', 'top pages', 'page', 'pages');
  if ([clicksIndex, impressionsIndex, positionIndex, nameIndex].some(i => i < 0))
    throw new Error('Export a Search Console Queries or Pages report with Clicks, Impressions and Position columns');
  const type = headers[nameIndex].includes('page') ? 'Pages' : 'Queries';
  const rows = records.slice(0, 10000).map((record, index) => {
    const name = String(record[nameIndex] || '').trim();
    const clicks = numeric(record[clicksIndex]), impressions = numeric(record[impressionsIndex]);
    const position = numeric(record[positionIndex]);
    const ctr = impressions > 0 ? clicks / impressions * 100 : numeric(record[ctrIndex]);
    return { name, clicks, impressions, position, ctr, index };
  }).filter(r => r.name && r.impressions >= 0 && r.clicks >= 0);
  return { type, rows };
}

export function analyzeSearchConsole(data) {
  const rows = data.rows || [];
  const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
  const impressions = rows.reduce((sum, row) => sum + row.impressions, 0);
  const opportunities = rows.filter(r => r.impressions >= 30 && r.position >= 4 && r.position <= 20)
    .map(r => ({
      ...r,
      priority: r.impressions * (1 - Math.min(r.ctr, 100) / 100),
      recommendation: data.type === 'Pages'
        ? 'Review search intent, title, snippet and page usefulness; do not change URL without review.'
        : 'Review whether an existing page answers this query clearly; avoid creating duplicate or thin pages.',
    }))
    .sort((a, b) => b.priority - a.priority).slice(0, 30);
  return { clicks, impressions, ctr: impressions ? clicks / impressions * 100 : 0, opportunities, rows: rows.length };
}
