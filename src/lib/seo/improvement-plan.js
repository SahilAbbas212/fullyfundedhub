export function buildSeoImprovementPlan(pagesReport) {
  if (!pagesReport || pagesReport.type !== 'Pages') throw new Error('Import a Search Console Pages CSV');
  const rows = [...(pagesReport.rows || [])].filter(row => {
    try { const url = new URL(row.name); return url.protocol === 'https:' && (url.hostname === 'fullyfundedhub.com' || url.hostname === 'www.fullyfundedhub.com'); } catch { return false; }
  });
  const actions = rows.map(row => {
    const path = new URL(row.name).pathname;
    const kind = path === '/' ? 'homepage' : path === '/opportunities' ? 'scholarship directory' : path.startsWith('/blog/') ? 'article' : path.startsWith('/opportunities/') ? 'scholarship listing' : 'other page';
    if (!['homepage','scholarship directory','article','scholarship listing'].includes(kind)) return null;
    if (row.impressions < 10) return null;
    const issue = row.clicks === 0 ? 'Visible in search with no clicks' : 'Receiving impressions; evaluate search intent and user experience';
    const recommendation = kind === 'homepage' ? 'Review homepage title, value proposition, scholarship discovery links and visible search intent. Avoid unsupported funding promises.'
      : kind === 'scholarship directory' ? 'Review directory title, meta description, indexability, mobile presentation, filters and links to verified current opportunities.'
      : kind === 'article' ? 'Review article title and summary against relevant queries; verify scholarship facts, improve helpful sections and link to appropriate current listings.'
      : 'Check funding details, official sources, deadlines, structured data and related articles before updating.';
    return { url: row.name, kind, clicks: row.clicks, impressions: row.impressions, position: row.position, issue, recommendation, priority: row.impressions * (row.clicks === 0 ? 2 : 1) };
  }).filter(Boolean).sort((a,b)=>b.priority-a.priority);
  return { actions, reviewed: rows.length };
}
export function exportSeoPlanCsv(plan) {
  const quote = v => '"' + String(v ?? '').replace(/"/g,'""') + '"';
  return [['Page','Type','Clicks','Impressions','Position','Issue','Proposed review','Status'],...plan.actions.map(a=>[a.url,a.kind,a.clicks,a.impressions,a.position,a.issue,a.recommendation,'Needs editorial approval'])].map(row=>row.map(quote).join(',')).join('\r\n');
}
