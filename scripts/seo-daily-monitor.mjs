import { writeFile, mkdir } from 'node:fs/promises';
import { buildSeoTriage, formatSeoTriageMarkdown } from './seo-fix-triage.mjs';
import { proposeSeoFixes } from './seo-safe-fix-proposals.mjs';
import { readSeoHead } from './seo-head-parser.mjs';
import { auditSeoMetadata } from './seo-metadata-audit.mjs';

const ORIGIN = 'https://fullyfundedhub.com';
const LIMIT = 120;
const TIMEOUT_MS = 12000;
const xml = await fetch(ORIGIN + '/sitemap.xml', { signal: AbortSignal.timeout(TIMEOUT_MS) }).then(async response => {
  if (!response.ok) throw new Error('Sitemap HTTP ' + response.status);
  return response.text();
});
const urls = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(match => match[1].trim())
  .filter(url => { try { return new URL(url).origin === ORIGIN; } catch { return false; } })
  .slice(0, LIMIT);
if (!urls.length) throw new Error('Sitemap contained no same-origin URLs');
const results = [];
for (const url of urls) {
  try {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const html = (await response.text()).slice(0, 250000);
    const { title, canonical, canonicalCount, robots, description } = readSeoHead(html);
    const findings = [];
    if (!response.ok) findings.push('http_' + response.status);
    if (!title) findings.push('missing_title');
    if (!canonical) findings.push('missing_canonical');
    if (canonicalCount > 1) findings.push('duplicate_canonical');
    if (/noindex/i.test(robots)) findings.push('noindex');
    results.push({ url, status: response.status, title, canonical, description, findings });
  } catch (error) { results.push({ url, status: null, findings: ['fetch_failed'], error: String(error.message).slice(0, 160) }); }
}
auditSeoMetadata(results);
const report = { generatedAt: new Date().toISOString(), origin: ORIGIN, scanned: results.length, sitemapUrlsFound: urls.length, issues: results.reduce((n, item) => n + item.findings.length, 0), results };
await mkdir('seo-reports', { recursive: true });
await writeFile('seo-reports/latest.json', JSON.stringify(report, null, 2) + '\n');
const summary = ['# Weekly SEO monitoring', '', 'Generated: ' + report.generatedAt, 'Scanned: ' + report.scanned, 'Findings: ' + report.issues, '', '| URL | Status | Findings |', '| --- | --- | --- |', ...results.filter(r => r.findings.length).map(r => '| ' + r.url + ' | ' + (r.status ?? 'error') + ' | ' + r.findings.join(', ') + ' |')].join('\n');
await writeFile('seo-reports/summary.md', summary + '\n');
const triage = buildSeoTriage(results);
await writeFile('seo-reports/correction-queue.json', JSON.stringify(triage, null, 2) + '\n');
await writeFile('seo-reports/correction-queue.md', formatSeoTriageMarkdown(triage));
await writeFile('seo-reports/fix-proposals.json', JSON.stringify(proposeSeoFixes(results), null, 2) + '\n');
console.log(summary);
if (results.some(r => r.status === null || (r.status >= 500))) process.exitCode = 1;
