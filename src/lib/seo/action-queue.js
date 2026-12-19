const weight = { critical: 4, high: 3, medium: 2, low: 1 };
const safe = value => String(value ?? '').replace(/[\t\r\n]+/g, ' ').trim();
export function createSeoActionQueue(content, technical, links, search) {
  const items = [
    ...(content?.findings || []),
    ...(technical?.findings || []),
    ...(links?.findings || []),
  ].map((f, index) => ({
    id: [f.type || 'SEO', f.code, f.url || '', f.target || ''].join(':'),
    severity: f.severity || 'medium',
    category: f.type || 'Technical',
    page: f.page || f.url || '/',
    code: f.code,
    issue: f.message,
    recommendation: f.recommendation,
    url: f.url || '',
    index,
  }));
  for (const row of search?.opportunities || []) {
    items.push({
      id: 'Search Console:' + row.name, severity: 'medium', category: 'Search Console',
      page: row.name, code: 'search_opportunity',
      issue: 'Search performance improvement candidate',
      recommendation: row.recommendation, url: '', index: items.length,
    });
  }
  const seen = new Set();
  return items.filter(item => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  }).sort((a, b) => (weight[b.severity] || 0) - (weight[a.severity] || 0) || a.index - b.index);
}
export function exportSeoReportCsv(queue) {
  const columns = ['Severity', 'Category', 'Page', 'Code', 'Issue', 'Recommendation', 'URL'];
  const escapeCell = value => {
    const string = safe(value);
    // Prevent spreadsheet formula injection when opening exports in Excel or Sheets.
    const protectedValue = /^[=+\-@\t\r]/.test(string) ? "'" + string : string;
    return '"' + protectedValue.replace(/"/g, '""') + '"';
  };
  return [columns, ...queue.map(row => [row.severity, row.category, row.page, row.code, row.issue, row.recommendation, row.url])]
    .map(row => row.map(escapeCell).join(',')).join('\r\n');
}
