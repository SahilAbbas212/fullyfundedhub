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
  const staticUrls = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    { loc: `${SITE_URL}/opportunities`, priority: '0.9' },
    { loc: `${SITE_URL}/blog`, priority: '0.8' },
    { loc: `${SITE_URL}/about`, priority: '0.7' },
    { loc: `${SITE_URL}/contact`, priority: '0.6' },
    { loc: `${SITE_URL}/faq`, priority: '0.6' },
    { loc: `${SITE_URL}/privacy`, priority: '0.3' },
    { loc: `${SITE_URL}/terms`, priority: '0.3' },
    { loc: `${SITE_URL}/disclaimer`, priority: '0.3' },
    { loc: `${SITE_URL}/cookie-policy`, priority: '0.3' },
  ];

  const dynamicUrls = [
    ...(opportunities || []).map((o) => ({
      loc: `${SITE_URL}/opportunities/${o.id}`,
      priority: '0.85',
      lastmod: (o.updated_at || o.created_at || '').slice(0, 10) || undefined,
    })),
    ...(posts || []).map((p) => ({
      loc: `${SITE_URL}/blog/${p.id}`,
      priority: '0.6',
      lastmod: (p.updated_at || p.created_at || '').slice(0, 10) || undefined,
    })),
  ];

  const allUrls = [...staticUrls, ...dynamicUrls];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls.map((u) => urlEntry(u.loc, u)).join('')}</urlset>\n`;

  return xml;
}
