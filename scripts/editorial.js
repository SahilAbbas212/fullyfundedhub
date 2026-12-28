import { createHash } from 'node:crypto';
import { renderSitemap } from './sitemap.js';
import { publishGate } from '../src/lib/data-quality.js';

const norm = (s) =>
  String(s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
function link(s) {
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' || u.username || u.password) return '';
    u.hash = '';
    for (const k of [...u.searchParams.keys()])
      if (/^utm_/i.test(k)) u.searchParams.delete(k);
    return u.href.replace(/\/$/, '');
  } catch {
    return '';
  }
}
export function seoChecks(rows, posts, { xml = '', robots = '', home = '' }) {
  const locations = (s) =>
    Array.from(s.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
  const expected = new Set(locations(renderSitemap(rows, posts)));
  const actual = locations(xml),
    seen = new Set(actual);
  const missing = [...expected].filter((x) => !seen.has(x)).length;
  const extra = actual.filter((x) => !expected.has(x)).length;
  return [
    missing && missing + ' missing sitemap entries',
    extra && extra + ' unexpected sitemap entries',
    actual.length !== seen.size && 'Duplicate sitemap entries',
    !/<urlset\b/.test(xml) && 'Missing sitemap XML',
    (!robots.includes('Sitemap: https://fullyfundedhub.com/sitemap.xml') ||
      /^Disallow:\s*\/\s*$/im.test(robots)) &&
      'Check robots.txt',
    !/<title>[^<]+<\/title>/i.test(home) && 'Missing homepage title',
    !/name=["']description["']/i.test(home) && 'Missing homepage description',
    /noindex/i.test(home) && 'Homepage may be excluded from search',
  ].filter(Boolean);
}
export function report(
  rows,
  scan,
  seo = [],
  today = new Date().toISOString().slice(0, 10),
) {
  if (!rows.length || !scan.sources.length || scan.checked !== today)
    throw Error('Empty or stale input');
  const findings = new Map(),
    checks = new Map(scan.sources.map((s) => [link(s.url), s]));
  const add = (kind, title, evidence = {}, id = null) => {
    const item = { kind, title, ...evidence, id };
    const key = createHash('sha256').update(JSON.stringify(item)).digest('hex');
    findings.set(key, { ...item, key });
  };
  const links = new Set(rows.map((r) => link(r.application_url)));
  for (const r of rows) {
    const date = r.deadline?.slice(0, 10),
      days = (Date.parse(date) - Date.parse(today)) / 86400000;
    const kind = !Number.isFinite(days)
      ? 'Unknown deadline'
      : days < 0
        ? 'Expired'
        : days <= 14
          ? 'Closing soon'
          : null;
    if (kind) add(kind, r.title, { deadline: date || null }, r.id);
    if (days >= 0 || kind === 'Unknown deadline')
      add(
        'Monthly verification',
        r.title,
        {
          deadline: date || null,
          detail: today.slice(0, 7),
          url: link(r.application_url),
        },
        r.id,
      );
    if (!checks.has(link(r.application_url)))
      add('Unmonitored link', r.title, {}, r.id);
    // Data-quality/funding gate over already-published rows: anything that
    // would block publishing today (including unverified or conflicting
    // funding classification) enters the editorial queue for review.
    const gate = publishGate(r, new Date(today + 'T00:00:00Z'));
    for (const blocker of gate.blockers) {
      add('Data quality', r.title, { detail: blocker.code + ': ' + blocker.message }, r.id);
    }
  }
  for (const [i, a] of rows.entries())
    for (const b of rows.slice(i + 1)) {
      const title = norm(a.title),
        url = link(a.application_url);
      const same =
        title &&
        title === norm(b.title) &&
        norm(a.organization) === norm(b.organization);
      if (same || (url && url === link(b.application_url)))
        add(
          same ? 'Possible duplicate' : 'Shared application',
          a.title,
          { other: b.id, detail: b.title },
          a.id,
        );
    }
  for (const s of scan.sources) {
    if (s.status !== 'unchanged') {
      const matches = rows.filter(
        (r) => link(r.application_url) === link(s.url),
      );
      const evidence = {
        url: s.url,
        digest: s.digest,
        detail: s.dates?.join(' · ') || String(s.error || ''),
      };
      for (const r of matches.length ? matches : [null])
        add(
          'Source ' + s.status,
          r?.title || new URL(s.url).hostname,
          evidence,
          r?.id,
        );
    }
  }
  for (const url of new Set(scan.leads))
    if (link(url) && !links.has(link(url)))
      add('Discovery', new URL(url).hostname, { url });
  for (const title of seo) add('SEO', title);
  const items = [...findings.values()];
  const count = (kind) => items.filter((i) => i.kind === kind).length;
  return {
    today,
    stats: {
      published: rows.length,
      checked: checks.size,
      unchanged: scan.sources.filter((s) => s.status === 'unchanged').length,
      expired: count('Expired'),
      closing: count('Closing soon'),
      discoveries: count('Discovery'),
      duplicates: count('Possible duplicate'),
      seo: seo.length,
      dataQuality: count('Data quality'),
    },
    items,
    history: scan.sources.map(({ url, digest, status, error, dates }) => ({
      url,
      digest,
      status,
      error,
      dates,
    })),
  };
}
