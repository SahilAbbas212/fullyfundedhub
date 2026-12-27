import { opportunitySummary } from '../src/lib/description.js';
import { renderReadingNote, renderRelatedReading } from '../scripts/render-reading.js';
import { renderArticle } from '../scripts/render-article.js';
import { renderOpportunity } from '../scripts/render-opportunity.js';
import { readFile } from 'node:fs/promises';
import { reader } from '../scripts/reader.js';
import { documentHtml, escapeHtml as esc, seoTitle } from '../scripts/document.js';
import { isUuid, isValidSlug, isMissingSlugColumn, recordPath } from '../src/lib/slug.js';

// Detail documents for /opportunities/<id-or-slug> and /blog/<id-or-slug>.
// UUID URLs keep working forever: when the row has a slug, a UUID request
// gets a single-hop 301 to the slug URL; before the slug column exists (or
// for rows without a slug) the UUID URL serves 200 exactly as before.
// Draft/unpublished rows are never served (status/published filter).
export default async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  const { section, id } = req.query;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const send = (status, html) =>
    res.status(status).end(req.method === 'HEAD' ? undefined : html);
  const missing = async () => {
    res.setHeader('X-Robots-Tag', 'noindex');
    return send(404, await readFile('dist/404.html', 'utf8'));
  };
  try {
    if (
      !['blog', 'opportunities'].includes(section) ||
      typeof id !== 'string' ||
      !(isUuid(id) || isValidSlug(id))
    )
      return await missing();
    const article = section === 'blog';
    const table = article ? 'blog_posts' : 'opportunities';
    const columns = article
      ? 'id,title,excerpt,content,cover_image_url,created_at,updated_at'
      : 'id,title,country,organization,degree_level,field_of_study,funding_type,funding_amount,deadline,deadline_note,description,benefits,eligibility_criteria,application_steps,application_url';
    const client = reader(process.env);
    const query = (withSlug) =>
      client
        .from(table)
        .select(withSlug ? columns + ',slug' : columns)
        .eq(isUuid(id) ? 'id' : 'slug', id)
        .eq(article ? 'published' : 'status', article ? true : 'published')
        .maybeSingle();
    const [shell, first] = await Promise.all([
      readFile('dist/route-shell.html', 'utf8'),
      query(true),
    ]);
    let { data, error } = first;
    if (isMissingSlugColumn(error)) {
      // Slug migration not applied yet: UUID URLs serve as before; a slug
      // URL cannot exist yet, so it is a plain 404.
      if (!isUuid(id)) return await missing();
      ({ data, error } = await query(false));
    }
    if (error) throw error;
    if (!data) return await missing();
    const path = recordPath(section, data);
    if (isUuid(id) && path !== '/' + section + '/' + id) {
      res.setHeader('Location', path);
      return res.status(301).end();
    }
    const page = 'https://fullyfundedhub.com' + path;
    const description = article ? (data.excerpt || data.title)
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 160) : opportunitySummary(data);
    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            ['Home', '/'],
            [article ? 'Blog' : 'Opportunities', '/' + section],
            [data.title, path],
          ].map(([name, url], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name,
            item: 'https://fullyfundedhub.com' + url,
          })),
        },
      ],
    };
    if (article)
      graph['@graph'].push({
        '@type': 'Article',
        headline: data.title,
        mainEntityOfPage: page,
        datePublished: data.created_at,
        dateModified: data.updated_at || data.created_at,
        image: data.cover_image_url || undefined,
        publisher: { '@type': 'Organization', name: 'FullyFundedHub' },
      });
    const breadcrumb =
      '<nav aria-label="Breadcrumb"><ol>' +
      '<li><a href="/">Home</a></li>' +
      '<li><a href="/' + section + '">' + (article ? 'Blog' : 'Opportunities') + '</a></li>' +
      '<li aria-current="page">' + esc(data.title) + '</li></ol></nav>';
    return send(
      200,
      documentHtml(shell, {
        path,
        title: seoTitle(data.title, article ? ' — FullyFundedHub Blog' : ' — FullyFundedHub'),
        heading: data.title,
        description,
        image: data.cover_image_url,
        article,
        graph,
        body: breadcrumb + (article
          ? renderReadingNote(data.id) + (data.content ? renderArticle(data.content) : '<p>Article content is unavailable.</p>') + renderRelatedReading(data.id)
          : renderOpportunity(data)),
      }),
    );
  } catch {
    res.setHeader('Retry-After', '120');
    return send(503, 'Temporarily unavailable. Please try again shortly.');
  }
}
