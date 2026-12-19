import { readFileSync, writeFileSync } from 'node:fs';

const ORIGIN = 'https://fullyfundedhub.com';
export function indexedUrls(csv) {
  const lines = csv.replace(/^\\uFEFF/, '').split(/\\r?\\n/).filter(Boolean);
  if (!/^URL(?:,|$)/i.test(lines[0] || '')) throw new Error('Expected Search Console Table.csv with URL header');
  const urls = new Set();
  for (const line of lines.slice(1)) {
    const raw = line.split(',')[0].replace(/^"|"$/g, '').trim();
    if (!raw) continue;
    const url = new URL(raw);
    if (url.origin !== ORIGIN) throw new Error('Foreign origin in export');
    urls.add(url.href);
  }
  return urls;
}
export function sitemapUrls(xml) {
  const urls = new Set();
  for (const match of xml.matchAll(/<loc>\\s*([^<]+)\\s*<\\/loc>/g)) {
    const url = new URL(match[1].trim().replace(/&amp;/g, '&'));
    if (url.origin !== ORIGIN) throw new Error('Foreign origin in sitemap');
    urls.add(url.href);
  }
  if (!urls.size) throw new Error('No sitemap URLs found');
  return urls;
}
export function compareCoverage(indexed, current) {
  const missingFromIndex = [...current].filter(url => !indexed.has(url)).sort();
  const indexedNotInSitemap = [...indexed].filter(url => !current.has(url)).sort();
  return {
    indexedCount: indexed.size, currentSitemapCount: current.size,
    missingFromIndex, indexedNotInSitemap,
    note: 'GSC exports are delayed snapshots. Missing from the export does not prove a current indexing error; indexed-not-in-sitemap does not prove a broken URL. Verify live HTTP and canonical before changes.'
  };
}
if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const [csvPath, xmlPath, outputPath] = process.argv.slice(2);
  if (!csvPath || !xmlPath) {
    console.error('Usage: node scripts/seo-index-coverage-compare.mjs Table.csv sitemap.xml [report.json]');
    process.exitCode = 2;
  } else {
    const report = compareCoverage(indexedUrls(readFileSync(csvPath, 'utf8')), sitemapUrls(readFileSync(xmlPath, 'utf8')));
    const json = JSON.stringify(report, null, 2) + '\\n';
    if (outputPath) writeFileSync(outputPath, json);
    else process.stdout.write(json);
  }
}
