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

function urlEntry(loc, { priority, lastmod } = {}) {
  let entry = `  <url>\n    <loc>${xmlEscape(loc)}</loc>\n`;
  if (lastmod) entry += `    <lastmod>${lastmod}</lastmod>\n`;
  if (priority) entry += `    <priority>${priority}</priority>\n`;
  entry += `  </url>\n`;
  return entry;
}

export function renderSitemap(opportunities, posts) {
  if (!opportunities.length) throw new Error('Empty catalog');
  const staticUrls = pages.map(([path]) => ({loc:SITE_URL+path}));
  const dynamicUrls = [
    ...(opportunities || []).map((o) => ({
      loc: SITE_URL + recordPath('opportunities', o),
      lastmod: (o.updated_at || o.created_at || '').slice(0, 10) || undefined,
    })),
    ...(posts || []).map((p) => ({
      loc: SITE_URL + recordPath('blog', p),
      lastmod: (p.updated_at || p.created_at || '').slice(0, 10) || undefined,
    })),
  ];

  const allUrls = [...staticUrls, ...dynamicUrls];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls.map((u) => urlEntry(u.loc, u)).join('')}</urlset>\n`;

  return xml;
}
