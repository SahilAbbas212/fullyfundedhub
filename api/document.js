import { opportunitySummary } from '../src/lib/description.js';
import { renderReadingNote, renderRelatedReading } from '../scripts/render-reading.js';
import { renderArticle } from '../scripts/render-article.js';
import { renderOpportunity } from '../scripts/render-opportunity.js';
import { readFile } from 'node:fs/promises';
import { reader } from '../scripts/reader.js';
import { documentHtml, escapeHtml as esc, seoTitle } from '../scripts/document.js';
import { isUuid, isValidSlug, recordPath, detailRedirect } from '../src/lib/slug.js';
import { queryWithOptionalColumns } from '../src/lib/optional-columns.js';
import { article as articleSchema, breadcrumbList, graph as graphOf, webPage } from '../src/lib/structured-data.js';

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
      ? 'id,title,excerpt,content,cover_image_url,created_at,updated_at,author'
      : 'id,title,country,organization,degree_level,field_of_study,funding_type,funding_amount,deadline,deadline_note,description,eligibility_criteria,application_url';
    const client = reader(process.env);
    // Slug and the optional detail lists may each be unmigrated, in any
    // combination; strip whichever the schema actually lacks. Before the
    // slug column exists UUID URLs serve as before and a slug URL cannot
    // exist yet, so it is a plain 404 (data null below).
    const query = () => queryWithOptionalColumns({
      columns,
      optional: article ? ['slug'] : ['benefits', 'application_steps', 'slug'],
      attempt: (cols, present) => {
        if (!isUuid(id) && !present.includes('slug')) {
          return Promise.resolve({ data: null, error: null });
        }
        return client
          .from(table)
          .select(cols)
          .eq(isUuid(id) ? 'id' : 'slug', id)
          .eq(article ? 'published' : 'status', article ? true : 'published')
          .maybeSingle();
      },
    });
    const [shell, { data, error }] = await Promise.all([
      readFile('dist/route-shell.html', 'utf8'),
      query(),
    ]);
    if (error) throw error;
    if (!data) return await missing();
    const path = recordPath(section, data);
    const redirect = detailRedirect(section, id, data);
    if (redirect) {
      res.setHeader('Location', redirect);
      return res.status(301).end();
    }
    const description = article ? (data.excerpt || data.title)
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 160) : opportunitySummary(data);
    const graph = graphOf(
      webPage({ name: data.title, path, description }),
      breadcrumbList([
        ['Home', '/'],
        [article ? 'Blog' : 'Opportunities', '/' + section],
        [data.title, path],
      ]),
      article
        ? articleSchema({
            headline: data.title, path, description,
            image: data.cover_image_url, datePublished: data.created_at,
            dateModified: data.updated_at || data.created_at, author: data.author,
          })
        : null,
    );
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
          ? (data.author || data.created_at ? '<p>' + (data.author ? 'By ' + esc(data.author) : '') + (data.author && data.created_at ? ' · ' : '') + (data.created_at ? 'Published ' + esc(String(data.created_at).slice(0, 10)) : '') + '</p>' : '') + renderReadingNote(data.id) + (data.content ? renderArticle(data.content) : '<p>Article content is unavailable.</p>') + renderRelatedReading(data.id)
          : renderOpportunity(data)),
      }),
    );
  } catch {
    res.setHeader('Retry-After', '120');
    return send(503, 'Temporarily unavailable. Please try again shortly.');
  }
}
