import {pages} from './pages.js';
import {recordPath} from '../src/lib/slug.js';
const SITE_URL = 'https://fullyfundedhub.com';

function xmlEscape(str) {
  return String(str).replace(
    /[<>&'"]/g,
    (c) =>
      ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        "'": '&apos;',
        '"': '&quot;',
      })[c],
  );
}

function urlEntry(loc, { lastmod } = {}) {
  let entry = `  <url>\n    <loc>${xmlEscape(loc)}</loc>\n`;
  if (lastmod) entry += `    <lastmod>${lastmod}</lastmod>\n`;
  entry += `  </url>\n`;
  return entry;
}

/** Accurate lastmod only: a real calendar date, not in the future.
 *  Anything else is omitted rather than guessed (static pages carry no
 *  lastmod for the same reason — we do not fabricate change dates). */
export function validLastmod(value, today = new Date().toISOString().slice(0, 10)) {
  const day = String(value ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return undefined;
  const parsed = new Date(day + 'T00:00:00Z');
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) return undefined;
  return day > today ? undefined : day;
}

export function renderSitemap(opportunities, posts, today) {
  if (!opportunities.length) throw new Error('Empty catalog');
  const dynamic = (section, rows) => (rows || [])
    .filter((row) => row && (row.id || row.slug))
    .map((row) => ({
      loc: SITE_URL + recordPath(section, row),
      lastmod: validLastmod(row.updated_at || row.created_at, today),
    }));
  const all = [
    ...pages.map(([path]) => ({ loc: SITE_URL + path })),
    ...dynamic('opportunities', opportunities),
    ...dynamic('blog', posts),
  ];
  // Dedupe by URL (e.g. a slug row and its UUID twin), keeping latest lastmod.
  const byLoc = new Map();
  for (const entry of all) {
    const prev = byLoc.get(entry.loc);
    if (!prev || (entry.lastmod || '') > (prev.lastmod || '')) byLoc.set(entry.loc, entry);
  }
  const urls = [...byLoc.values()];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => urlEntry(u.loc, u)).join('')}</urlset>\n`;
}
