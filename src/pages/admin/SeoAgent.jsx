import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { buildSeoReport } from '@/lib/seo/seo-audit';
import { auditTechnical } from '@/lib/seo/technical-audit';
import { crawlPublicPages } from '@/lib/seo/public-page-crawler';
import { buildSeoFixProposals, exportSeoFixProposalsCsv } from '@/lib/seo/fix-proposals';
import { readFixReviews, updateFixReview, approvedFixes } from '@/lib/seo/fix-reviews';
import { auditInternalLinks } from '@/lib/seo/link-audit';
import { parseSearchConsoleCsv, analyzeSearchConsole } from '@/lib/seo/search-console';
import { createSeoActionQueue, exportSeoReportCsv } from '@/lib/seo/action-queue';
import { buildGrowthRecommendations } from '@/lib/seo/growth-audit';
import { assessWebVitals } from '@/lib/seo/web-vitals-audit';
import { compareSearchPeriods, exportSearchTrendsCsv } from '@/lib/seo/search-trends';
import { buildSeoImprovementPlan, exportSeoPlanCsv } from '@/lib/seo/improvement-plan';
import { summarizeAudit, readAuditHistory, saveAuditSnapshot, compareAuditSnapshots } from '@/lib/seo/audit-history';

async function loadPublished(table, fields, filterField, filterValue) {
  const rows = [];
  for (let offset = 0; offset <= 10000; offset += 200) {
    // @ts-expect-error Supabase's generic table/column inference exceeds TS recursion limits here.
    const { data, error } = await supabase.from(table).select(fields)
      .eq(filterField, filterValue).range(offset, offset + 199);
    if (error || !Array.isArray(data)) throw new Error('Unable to load published content');
    rows.push(...data);
    if (data.length < 200) return rows;
  }
  throw new Error('SEO audit page limit exceeded');
}

async function loadSeoContent() {
  const [listings, posts] = await Promise.all([
    loadPublished('opportunities', 'id,title,organization,description,deadline,application_url,country,degree_level', 'status', 'published'),
    loadPublished('blog_posts', 'id,title,content,excerpt', 'published', true),
  ]);
  return { listings, posts };
}

async function loadTechnicalAudit() {
  const paths = ['/', '/sitemap.xml', '/robots.txt'];
  const responses = await Promise.all(paths.map(path => fetch(path, { cache: 'no-store' })));
  const [home, map, robots] = await Promise.all(responses.map(r => r.text()));
  const header = responses[0].headers.get('x-robots-tag');
  const result = auditTechnical({ homepage: home, sitemap: map, robots, status: responses[0].status, headers: { 'x-robots-tag': header || '' } });
  if (!responses[1].ok) result.findings.push({ code: 'sitemap_http', severity: 'high', message: 'Sitemap request failed', recommendation: 'Inspect the sitemap endpoint.', url: '/sitemap.xml', page: '/sitemap.xml', type: 'Technical' });
  if (!responses[2].ok) result.findings.push({ code: 'robots_http', severity: 'medium', message: 'robots.txt request failed', recommendation: 'Inspect robots.txt hosting.', url: '/robots.txt', page: '/robots.txt', type: 'Technical' });
  return result;
}

export default function SeoAgent() {
  const [severity, setSeverity] = useState('all');
  const [weeklyQueue, setWeeklyQueue] = useState(null);
  const [weeklyQueueError, setWeeklyQueueError] = useState('');
  async function importWeeklyQueue(event) {
    setWeeklyQueueError('');
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw new Error('Report exceeds 2 MB');
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.items) || !parsed.counts || parsed.items.length > 5000 ||
        parsed.items.some(item => typeof item.url !== 'string' || typeof item.code !== 'string' ||
          typeof item.action !== 'string' || !['needs_approval', 'owner_action', 'safe_auto_fix'].includes(item.category))) {
        throw new Error('Invalid correction-queue.json report');
      }
      setWeeklyQueue(parsed);
    } catch (error) { setWeeklyQueueError(error.message || 'Could not import report'); }
    event.target.value = '';
  }
  const [auditHistory, setAuditHistory] = useState(() => {
    try { return readAuditHistory(window.localStorage); } catch { return []; }
  });
  const [historyError, setHistoryError] = useState('');
  const [fixReviews, setFixReviews] = useState(() => {
    try { return readFixReviews(window.localStorage); } catch { return {}; }
  });
  const [fixReviewError, setFixReviewError] = useState('');
  function setFixReview(id, status) {
    setFixReviewError('');
    try { setFixReviews(current => updateFixReview(window.localStorage, current, id, status)); }
    catch { setFixReviewError('Could not save review in this browser.'); }
  }
  const [crawlResult, setCrawlResult] = useState(null);
  const [crawlLoading, setCrawlLoading] = useState(false);
  const [crawlError, setCrawlError] = useState('');
  async function runPageCrawl() {
    setCrawlLoading(true); setCrawlError('');
    try {
      const response = await fetch('/sitemap.xml', { cache: 'no-store' });
      if (!response.ok) throw new Error('Sitemap unavailable');
      const sitemap = await response.text();
      const result = await crawlPublicPages({ sitemap, limit: 30, fetchPage: url => fetch(url, { cache: 'no-store' }) });
      setCrawlResult(result);
    } catch (error) { setCrawlError(error.message || 'Crawl unavailable'); }
    finally { setCrawlLoading(false); }
  }
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [searchReport, setSearchReport] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [previousSearch, setPreviousSearch] = useState(null);
  const [currentSearch, setCurrentSearch] = useState(null);
  const [trendError, setTrendError] = useState('');
  const [pagesCsv, setPagesCsv] = useState(null);
  const [planError, setPlanError] = useState('');
  const improvementPlan = useMemo(() => pagesCsv ? buildSeoImprovementPlan(pagesCsv) : null, [pagesCsv]);
  async function importPlanPages(event) {
    setPlanError('');
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5_000_000) { setPlanError('CSV exceeds 5 MB'); return; }
    try {
      const parsed = parseSearchConsoleCsv(await file.text());
      if (parsed.type !== 'Pages') throw new Error('Please upload Pages.csv, not Queries.csv');
      setPagesCsv(parsed);
    } catch (error) { setPlanError(error.message || 'Could not read Pages CSV'); }
    event.target.value = '';
  }
  function downloadPlan() {
    if (!improvementPlan) return;
    const blob = new Blob(['\uFEFF' + exportSeoPlanCsv(improvementPlan)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'fullyfundedhub-seo-improvement-plan.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }
  const trends = useMemo(() => previousSearch && currentSearch ? compareSearchPeriods(previousSearch, currentSearch) : null, [previousSearch, currentSearch]);
  function downloadTrends() {
    if (!trends) return;
    const blob = new Blob(['\uFEFF' + exportSearchTrendsCsv(trends)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'fullyfundedhub-search-trends.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }
  async function importPeriod(event, period) {
    setTrendError('');
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5_000_000) { setTrendError('CSV exceeds 5 MB'); return; }
    try {
      const parsed = parseSearchConsoleCsv(await file.text());
      const other = period === 'previous' ? currentSearch : previousSearch;
      if (other && other.type !== parsed.type) throw new Error('Both exports must be Queries or both Pages');
      if (period === 'previous') setPreviousSearch(parsed); else setCurrentSearch(parsed);
    } catch (error) { setTrendError(error.message || 'Could not read CSV'); }
    event.target.value = '';
  }
  const [vitalsInput, setVitalsInput] = useState({ lcp: '', inp: '', cls: '' });
  const vitals = useMemo(() => assessWebVitals(vitalsInput), [vitalsInput]);
  async function importSearchConsole(event) {
    setSearchError('');
    setSearchReport(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5_000_000) { setSearchError('File exceeds 5 MB'); return; }
    try { setSearchReport(analyzeSearchConsole(parseSearchConsoleCsv(await file.text()))); }
    catch (error) { setSearchError(error.message || 'Unable to read CSV'); }
    event.target.value = '';
  }
  const query = useQuery({ queryKey: ['seo-agent', 'published-content'], queryFn: loadSeoContent, retry: false });
  const isProductionHost = typeof window !== 'undefined' && window.location.hostname === 'fullyfundedhub.com';
  const technical = useQuery({ queryKey: ['seo-agent', 'technical'], queryFn: loadTechnicalAudit, enabled: isProductionHost, retry: false });
  const report = useMemo(() => query.data ? buildSeoReport(query.data.listings, query.data.posts) : null, [query.data]);
  const links = useMemo(() => query.data ? auditInternalLinks(query.data.posts, query.data.listings) : null, [query.data]);
  const growth = useMemo(() => query.data ? buildGrowthRecommendations(query.data.listings, query.data.posts) : null, [query.data]);
  const queue = useMemo(() => createSeoActionQueue({ findings: [...(report?.findings || []), ...(growth?.findings || []), ...(crawlResult?.findings || []), ...vitals.findings] }, technical.data, links, searchReport), [report, growth, crawlResult, vitals, technical.data, links, searchReport]);
  const fixProposals = useMemo(() => buildSeoFixProposals(queue.map(item => ({
    code: item.code || item.id,
    severity: item.severity,
    page: item.page,
    message: item.issue,
    recommendation: item.recommendation,
  }))), [queue]);
  const approved = useMemo(() => approvedFixes(fixProposals, fixReviews), [fixProposals, fixReviews]);
  function downloadApprovedFixes() {
    const blob = new Blob([exportSeoFixProposalsCsv(approved)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'fullyfundedhub-approved-seo-fixes-for-implementation.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }
  function downloadFixProposals() {
    const blob = new Blob(['\\uFEFF' + exportSeoFixProposalsCsv(fixProposals)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'fullyfundedhub-seo-fix-proposals.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }
  const snapshot = useMemo(() => summarizeAudit({
    queue,
    pagesScanned: (query.data?.listings?.length || 0) + (query.data?.posts?.length || 0),
    articles: query.data?.posts?.length || 0,
    technicalChecked: !!technical.data && isProductionHost,
  }), [queue, query.data, technical.data, isProductionHost]);
  const auditDelta = compareAuditSnapshots(snapshot, auditHistory[0]);
  function saveSnapshot() {
    setHistoryError('');
    try { setAuditHistory(saveAuditSnapshot(window.localStorage, snapshot)); }
    catch { setHistoryError('Unable to save audit history in this browser. Check browser storage settings.'); }
  }
  function downloadReport() {
    const blob = new Blob(['\uFEFF' + exportSeoReportCsv(queue)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'fullyfundedhub-seo-audit.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }
  const findings = (report?.findings || []).filter((f) =>
    (severity === 'all' || f.severity === severity) &&
    (f.page + ' ' + f.message + ' ' + f.recommendation).toLowerCase().includes(search.toLowerCase())
  );
  const shown = showAll ? findings : findings.slice(0, 30);
  return (
    <section className="space-y-5 min-w-0">
      <p className="eyebrow">SEO operations</p>
      <h1 className="text-3xl font-bold">SEO Agent</h1>
      <p className="text-sm text-muted-foreground">Read-only content audit of published scholarships and articles. Prioritized recommendations; no automatic publishing or destructive changes.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="rounded-xl bg-primary text-primary-foreground font-semibold px-4 py-2 text-sm" onClick={() => { query.refetch(); if (isProductionHost) technical.refetch(); }} disabled={query.isFetching || technical.isFetching}>
          {query.isFetching ? 'Scanning…' : 'Run content audit'}
        </button>
        <span className="text-xs text-muted-foreground">Live database content · no AI provider connected</span>
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Weekly SEO correction report</h2>
        <p className="text-sm text-muted-foreground">Upload correction-queue.json from the Saturday GitHub Actions artifact. Review-only: this does not apply changes or publish content.</p>
        <label className="text-sm font-semibold">Import weekly report <input type="file" accept=".json,application/json" onChange={importWeeklyQueue} className="block mt-2 text-sm" /></label>
        {weeklyQueueError && <p role="alert" className="text-sm text-destructive">{weeklyQueueError}</p>}
        {weeklyQueue && <div className="space-y-2">
          <p className="text-sm font-semibold">{weeklyQueue.items.length} findings · {weeklyQueue.items.filter(x => x.category === 'needs_approval').length} need approval · {weeklyQueue.items.filter(x => x.category === 'owner_action').length} need owner action</p>
          {weeklyQueue.items.slice(0, 30).map((item, index) => <div key={index} className="rounded-xl border p-3 text-sm">
            <p className="font-semibold">{item.priority} · {item.category} · {item.code}</p>
            <p className="break-all">{item.url}</p><p className="text-muted-foreground">{item.action}</p>
          </div>)}
          {weeklyQueue.items.length > 30 && <p className="text-xs text-muted-foreground">Showing first 30 issues. See the original report for the full queue.</p>}
        </div>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">SEO Fix Assistant (review mode)</h2>
        <p className="text-sm text-muted-foreground">Turns audit findings into proposed fixes. Mark reviewed proposals as approved or rejected, then export approved items for implementation. Approval does not edit the website, create a PR, or publish content. Review decisions are stored in this browser only.</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm">{fixProposals.length} proposed fixes · {approved.length} approved for implementation</span>
          <button type="button" disabled={!fixProposals.length} onClick={downloadFixProposals} className="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-40">Download fix plan CSV</button>
          <button type="button" disabled={!approved.length} onClick={downloadApprovedFixes} className="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-40">Export approved fixes</button>
        </div>
        {fixReviewError && <p role="alert" className="text-sm">{fixReviewError}</p>}
        <div className="space-y-2">{fixProposals.slice(0, 10).map(item => <div key={item.id} className="rounded-xl border p-3 text-sm">
          <p className="text-xs uppercase text-muted-foreground">{item.severity} · {item.mode} · approval required</p>
          <p className="font-semibold break-all">{item.page}</p>
          <p>{item.issue}</p>
          <p className="text-muted-foreground">Proposed fix: {item.proposedFix}</p>
          <label className="mt-2 flex flex-wrap items-center gap-2 text-xs">Review decision <select aria-label={`Review decision for ${item.issue}`} value={fixReviews[item.id] || 'pending'} onChange={event => setFixReview(item.id, event.target.value)} className="rounded-lg border bg-background p-2"><option value="pending">Pending</option><option value="approved">Approve for implementation</option><option value="rejected">Reject</option></select></label>
        </div>)}</div>
        {fixProposals.length > 10 && <p className="text-xs text-muted-foreground">Showing 10 proposals. Download the CSV for the complete review list.</p>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Public-page technical crawler (beta)</h2>
        <p className="text-sm text-muted-foreground">On demand, checks up to 30 sitemap URLs on the production domain for HTTP errors, initial HTML titles, descriptions, canonicals and noindex directives. Browser-rendered metadata may differ; findings require review. Read-only, no external domains or paid services.</p>
        <button type="button" disabled={!isProductionHost || crawlLoading} onClick={runPageCrawl} className="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-40">{crawlLoading ? 'Crawling pages…' : 'Run public-page crawl'}</button>
        {!isProductionHost && <p className="text-xs text-muted-foreground">Run the crawler on fullyfundedhub.com after deployment; preview indexing rules may differ.</p>}
        {crawlError && <p role="alert" className="text-sm">{crawlError}</p>}
        {crawlResult && <p role="status" className="text-sm">{crawlResult.total} URLs checked · {crawlResult.findings.length} findings. Findings are also included in the action queue and CSV export.</p>}
        {crawlResult?.findings?.slice(0, 10).map((finding, index) => <div key={finding.code + finding.url + index} className="rounded-lg border p-3 text-sm"><strong>{finding.message}</strong><p className="break-all text-xs text-muted-foreground">{finding.url}</p><p>{finding.recommendation}</p></div>)}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">SEO audit history</h2>
        <p className="text-sm text-muted-foreground">Save a snapshot after each audit to compare progress. Up to 20 snapshots are kept in this browser only, not in the database or shared across devices. Search Console CSVs are not stored.</p>
        <div className="flex flex-wrap gap-3 items-center">
          <button type="button" disabled={!query.data || query.isFetching || (isProductionHost && technical.isFetching)} onClick={saveSnapshot} className="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-40">Save audit snapshot</button>
          <span className="text-xs text-muted-foreground">{auditHistory.length} saved snapshots</span>
        </div>
        {historyError && <p role="alert" className="text-sm">{historyError}</p>}
        {auditHistory.length > 0 && <>
          <p className="text-sm">Current findings: {snapshot.total} · Last saved: {auditHistory[0].total} · Change: {auditDelta.total > 0 ? '+' : ''}{auditDelta.total}</p>
          <p className="text-xs text-muted-foreground">Changes in issue counts do not necessarily mean rankings improved. CSV imports and manually entered vitals affect the current findings.</p>
          <div className="space-y-1">{auditHistory.slice(0, 5).map((entry, index) => <p key={entry.date + index} className="text-xs text-muted-foreground">{new Date(entry.date).toLocaleString()} · {entry.total} findings · {entry.high} high · {entry.critical} critical · {entry.pagesScanned} pages</p>)}</div>
        </>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap justify-between gap-3 items-center">
          <div>
            <h2 className="text-lg font-bold">Prioritized SEO action queue</h2>
            <p className="text-sm text-muted-foreground">{queue.length} review items across available audits. No automatic changes or publishing.</p>
          </div>
          <button type="button" disabled={!queue.length} onClick={downloadReport} className="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-40">Download CSV report</button>
        </div>
        <div className="space-y-2">{queue.slice(0, 20).map(item => <div key={item.id} className="rounded-xl border p-3">
          <p className="text-xs uppercase text-muted-foreground">{item.severity} · {item.category}</p>
          <p className="font-semibold text-sm break-words">{item.page}</p>
          <p className="text-sm">{item.issue}</p>
          <p className="text-sm text-muted-foreground">{item.recommendation}</p>
        </div>)}</div>
        {queue.length > 20 && <p className="text-xs text-muted-foreground">Showing the 20 highest-priority items. Download the full report for all findings.</p>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Mobile Core Web Vitals review</h2>
        <p className="text-sm text-muted-foreground">Enter measured 75th-percentile field values from <a className="underline" href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Ffullyfundedhub.com%2F" target="_blank" rel="noopener noreferrer">PageSpeed Insights</a>. This tool does not invent performance scores or call paid APIs.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">{[
          ['lcp', 'LCP (milliseconds)'], ['inp', 'INP (milliseconds)'], ['cls', 'CLS (unitless)']
        ].map(([key, label]) => <label key={key} className="text-sm space-y-1"><span>{label}</span><input type="number" min="0" step={key === 'cls' ? '0.01' : '1'} value={vitalsInput[key]} onChange={e => setVitalsInput(previous => ({ ...previous, [key]: e.target.value }))} className="w-full rounded-xl border bg-background px-3 py-2" placeholder="Not measured" /></label>)}</div>
        <p className="text-xs text-muted-foreground">Only enter real field metrics, not Lighthouse lab values. Results are local to this session; performance recommendations appear in the action queue.</p>
        {vitals.metrics.map(metric => <p key={metric.key} className="text-sm">{metric.label}: <strong>{metric.value}</strong> — {metric.status}</p>)}
      </div>
      {growth && <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Organic traffic growth opportunities</h2>
        <p className="text-sm text-muted-foreground">{growth.reviewed} articles assessed · {growth.findings.length} content suggestions · {growth.duplicateTitleGroups} repeated-title groups across articles and listings.</p>
        <p className="text-xs text-muted-foreground">These are editorial prompts, not Google ranking guarantees. Verify sources and search intent before changing published content. Suggestions are included in the action queue and CSV export.</p>
      </div>}
      {query.isError && <p role="alert" className="glass-card rounded-xl p-4">Audit unavailable. Check content access and database schema. No changes were made.</p>}
      {query.isPending && <p role="status">Loading published pages…</p>}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Technical SEO health</h2>
        {!isProductionHost && <p role="status" className="text-sm text-muted-foreground">Technical indexing checks are paused on preview or custom domains because deployment-level noindex rules can produce false alarms. Run this audit on fullyfundedhub.com after release.</p>}
        <p className="text-xs text-muted-foreground">Read-only checks of homepage HTML, sitemap.xml, robots.txt, indexing directives, canonical and structured-data presence. Browser-rendered metadata may differ from initial HTML.</p>
        {isProductionHost && technical.isPending && <p role="status">Checking technical SEO…</p>}
        {technical.isError && <p role="alert">Technical audit unavailable. No changes were made.</p>}
        {technical.data && <>
          <p className="text-sm">{technical.data.urls} sitemap URLs · {technical.data.findings.length} technical findings</p>
          {!technical.data.findings.length && <p className="text-sm text-muted-foreground">No issues detected by these basic checks. Full crawling and Search Console verification are still needed.</p>}
          <div className="space-y-2">{technical.data.findings.map((f, i) => <div key={f.code + i} className="rounded-xl border p-3">
            <p className="text-xs uppercase text-muted-foreground">{f.severity} · {f.code.replaceAll('_', ' ')}</p>
            <p className="font-semibold text-sm">{f.message}</p>
            <p className="text-sm text-muted-foreground">{f.recommendation}</p>
          </div>)}</div>
        </>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Google Search Console insights</h2>
        <p className="text-sm text-muted-foreground">Import a CSV exported from Search Console → Performance → Search results → Queries or Pages. Analysis stays in this browser session and is not uploaded or saved.</p>
        <input type="file" accept=".csv,text/csv" aria-label="Import Search Console CSV" onChange={importSearchConsole} className="block text-sm max-w-full" />
        {searchError && <p role="alert" className="text-sm">{searchError}</p>}
        {searchReport && <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[['Rows', searchReport.rows], ['Clicks', searchReport.clicks], ['Impressions', searchReport.impressions], ['CTR', searchReport.ctr.toFixed(2) + '%']].map(([label, value]) => <div key={label} className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="font-semibold text-xl">{value}</p></div>)}
          </div>
          <h3 className="font-semibold">Search improvement candidates</h3>
          <p className="text-xs text-muted-foreground">Candidates are heuristics, not ranking guarantees. Export totals can differ from Search Console charts due to filters, privacy and row limits.</p>
          {searchReport.opportunities.length === 0 && <p className="text-sm">No candidates matched the current minimum impressions and position filters.</p>}
          <div className="space-y-2">{searchReport.opportunities.map((item, i) => <div key={item.name + i} className="rounded-xl border p-3">
            <p className="font-semibold text-sm break-all">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.impressions} impressions · {item.clicks} clicks · position {item.position} · CTR {item.ctr.toFixed(2)}%</p>
            <p className="text-sm">{item.recommendation}</p>
          </div>)}</div>
        </>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Google Search Console traffic trends</h2>
        <p className="text-sm text-muted-foreground">Export the same report type (Queries or Pages) for two equal-length, consecutive periods with identical Search Console filters. Upload both CSVs to compare actual visibility and clicks. Files remain in your browser session.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm space-y-2"><span>Previous period CSV {previousSearch ? '✓' : ''}</span><input type="file" accept=".csv,text/csv" aria-label="Previous Search Console period CSV" onChange={e => importPeriod(e, 'previous')} className="block max-w-full text-sm" /></label>
          <label className="text-sm space-y-2"><span>Current period CSV {currentSearch ? '✓' : ''}</span><input type="file" accept=".csv,text/csv" aria-label="Current Search Console period CSV" onChange={e => importPeriod(e, 'current')} className="block max-w-full text-sm" /></label>
        </div>
        {trendError && <p role="alert">{trendError}</p>}
        {trends && <>
          <button type="button" onClick={downloadTrends} className="rounded-xl border px-4 py-2 text-sm font-semibold">Download trends CSV</button>
          <p className="font-semibold text-sm">Clicks: {trends.previous.clicks} → {trends.current.clicks} ({trends.deltaClicks >= 0 ? '+' : ''}{trends.deltaClicks}) · Impressions: {trends.previous.impressions} → {trends.current.impressions} ({trends.deltaImpressions >= 0 ? '+' : ''}{trends.deltaImpressions})</p>
          <p className="text-xs text-muted-foreground">Changes are descriptive, not proof of SEO causation. CSV row limits, anonymized queries, filters and date selection can affect totals.</p>
          <div className="space-y-2">{trends.changes.slice(0, 20).map(item => <div key={item.name} className="rounded-xl border p-3">
            <p className="font-semibold text-sm break-words">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.category} · clicks {item.deltaClicks >= 0 ? '+' : ''}{item.deltaClicks} · impressions {item.deltaImpressions >= 0 ? '+' : ''}{item.deltaImpressions}</p>
            <p className="text-sm">{item.recommendation}</p>
          </div>)}</div>
        </>}
      </div>
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Search-driven SEO improvement plan</h2>
        <p className="text-sm text-muted-foreground">Upload the Pages.csv file from your Search Console export. This creates an evidence-based editorial review queue for existing FullyFundedHub pages. No content is changed or published.</p>
        <input type="file" accept=".csv,text/csv" aria-label="Import Search Console Pages CSV for SEO plan" onChange={importPlanPages} className="block max-w-full text-sm" />
        {planError && <p role="alert">{planError}</p>}
        {improvementPlan && <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">{improvementPlan.reviewed} site pages assessed · {improvementPlan.actions.length} review actions</p>
            <button type="button" onClick={downloadPlan} className="rounded-xl border px-4 py-2 text-sm font-semibold">Download improvement plan CSV</button>
          </div>
          {improvementPlan.actions.slice(0, 15).map(item => <div key={item.url} className="rounded-xl border p-3 space-y-1">
            <p className="text-sm font-semibold break-all">{item.url}</p>
            <p className="text-xs text-muted-foreground">{item.kind} · {item.impressions} impressions · {item.clicks} clicks · position {item.position}</p>
            <p className="text-sm">{item.recommendation}</p>
            <p className="text-xs text-muted-foreground">Needs editorial approval · No automatic edits</p>
          </div>)}
        </>}
      </div>
      {links && <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold">Internal linking intelligence</h2>
        <p className="text-sm text-muted-foreground">{links.posts} articles reviewed · {links.linksChecked} unique internal article links · {links.findings.length} recommendations</p>
        <p className="text-xs text-muted-foreground">Checks article links against published catalog IDs. Does not crawl every page or automatically add links.</p>
        <div className="space-y-2">{links.findings.slice(0, 30).map((f, i) => <div key={f.url + f.code + i} className="rounded-xl border p-3">
          <p className="text-xs uppercase text-muted-foreground">{f.severity} · {f.code.replaceAll('_', ' ')}</p>
          <p className="font-semibold text-sm">{f.page}</p>
          <p className="text-sm">{f.message}{f.target ? ': ' + f.target : ''}</p>
          <p className="text-sm text-muted-foreground">{f.recommendation}</p>
          <Link className="text-primary underline text-sm" to="/admin/blog">Review article</Link>
        </div>)}</div>
        {links.findings.length > 30 && <p className="text-xs text-muted-foreground">Showing first 30 recommendations. Refine the content before enabling bulk actions.</p>}
      </div>}
      {report && <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[['Pages scanned', report.pages], ['Issues found', report.issues], ['Affected pages', report.affected], ['Critical issues', report.findings.filter(f => f.severity === 'critical').length]].map(([name, value]) => (
            <div key={name} className="glass-card rounded-2xl p-4"><p className="text-xs text-muted-foreground">{name}</p><p className="font-heading text-3xl font-bold mt-2">{value}</p></div>
          ))}
        </div>
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-lg font-bold">Priority fixes</h2>
          <div className="flex flex-wrap gap-2">
            <input aria-label="Search SEO findings" className="rounded-xl border bg-background px-3 py-2 text-sm flex-1 min-w-40" placeholder="Search pages and issues" value={search} onChange={e => setSearch(e.target.value)} />
            <select aria-label="Issue severity" className="rounded-xl border bg-background px-3 py-2 text-sm" value={severity} onChange={e => setSeverity(e.target.value)}>
              <option value="all">All severities</option><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
            </select>
          </div>
          {!findings.length && <p className="text-sm text-muted-foreground">No matching findings. This does not guarantee search ranking or indexing.</p>}
          <div className="space-y-3">{shown.map((f, i) => <article key={f.url + f.code + i} className="rounded-xl border p-4 space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{f.severity} · {f.type} · {f.code.replaceAll('_', ' ')}</p>
            <h3 className="font-semibold">{f.page}</h3>
            <p className="text-sm">{f.message}</p>
            <p className="text-sm text-muted-foreground">{f.recommendation}</p>
            <Link className="text-sm text-primary underline" to={f.type === 'Scholarship' ? '/admin/opportunities' : '/admin/blog'}>Open content manager</Link>
          </article>)}</div>
          {findings.length > 30 && <button className="text-primary underline text-sm" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `Show all ${findings.length} findings`}</button>}
        </div>
      </>}
      <p className="text-xs text-muted-foreground">Scope: content completeness and deadlines. Technical crawling, Search Console, Core Web Vitals, keyword research and AI-generated edits require separate integrations.</p>
    </section>
  );
}
