const byName = rows => new Map((rows || []).map(row => [String(row.name || '').trim().toLowerCase(), row]));
export function compareSearchPeriods(previous, current) {
  if (!previous || !current || previous.type !== current.type) throw new Error('Upload matching Queries or Pages exports for both periods');
  const before = byName(previous.rows), after = byName(current.rows);
  const keys = new Set([...before.keys(), ...after.keys()]);
  const changes = [...keys].filter(Boolean).map(key => {
    const old = before.get(key) || { clicks: 0, impressions: 0, position: 0, ctr: 0 };
    const now = after.get(key) || { clicks: 0, impressions: 0, position: 0, ctr: 0 };
    const deltaClicks = now.clicks - old.clicks;
    const deltaImpressions = now.impressions - old.impressions;
    const category = old.impressions === 0 ? 'new visibility' : now.impressions === 0 ? 'lost visibility' : deltaClicks < 0 && deltaImpressions >= 0 ? 'CTR review' : deltaClicks < 0 ? 'declining traffic' : deltaClicks > 0 ? 'growing traffic' : 'stable';
    const recommendation = category === 'lost visibility' ? 'Verify indexing and page availability; compare equal date ranges before drawing conclusions.'
      : category === 'CTR review' ? 'Check query intent, title and snippet; position changes and search features may explain CTR changes.'
      : category === 'declining traffic' ? 'Investigate seasonality, deadline changes, indexing and competitor content before editing.'
      : category === 'new visibility' ? 'Check whether this query or page is useful and accurately answers applicant questions.'
      : category === 'growing traffic' ? 'Keep content accurate and strengthen relevant internal links where useful.'
      : 'Monitor before taking action.';
    return { name: (after.get(key) || before.get(key)).name, clicks: now.clicks, impressions: now.impressions, position: now.position, deltaClicks, deltaImpressions, category, recommendation };
  });
  const totals = rows => (rows || []).reduce((acc, row) => ({ clicks: acc.clicks + row.clicks, impressions: acc.impressions + row.impressions }), { clicks: 0, impressions: 0 });
  const oldTotals = totals(previous.rows), newTotals = totals(current.rows);
  return {
    type: current.type,
    previous: oldTotals,
    current: newTotals,
    deltaClicks: newTotals.clicks - oldTotals.clicks,
    deltaImpressions: newTotals.impressions - oldTotals.impressions,
    changes: changes.sort((a,b) => (a.deltaClicks - b.deltaClicks) || (b.impressions - a.impressions)).slice(0,50),
  };
}

export function exportSearchTrendsCsv(report) {
  if (!report || !Array.isArray(report.changes)) throw new Error('A comparison report is required');
  const quote = value => '"' + String(value ?? '').replace(/"/g, '""') + '"';
  const headers = ['Name', 'Category', 'Current Clicks', 'Click Change', 'Current Impressions', 'Impression Change', 'Current Position', 'Recommendation'];
  const lines = report.changes.map(item => [item.name, item.category, item.clicks, item.deltaClicks, item.impressions, item.deltaImpressions, item.position, item.recommendation].map(quote).join(','));
  return [headers.map(quote).join(','), ...lines].join('\r\n');
}
