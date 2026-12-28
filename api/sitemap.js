import { reader, publishedPagesMaybeSlug } from '../scripts/reader.js';
import { renderSitemap } from '../scripts/sitemap.js';

export default async function sitemap(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  try {
    const client = reader(process.env);
    const [rows, posts] = await Promise.all(
      ['opportunities', 'blog_posts'].map((table) =>
        publishedPagesMaybeSlug(client, table, 'id,updated_at,created_at'),
      ),
    );
    const xml = renderSitemap(rows, posts);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader(
      'Vercel-CDN-Cache-Control',
      'max-age=900, stale-while-revalidate=300',
    );
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.status(200).end(req.method === 'HEAD' ? undefined : xml);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '300');
    return res.status(503).end();
  }
}
