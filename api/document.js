import { opportunitySummary } from '../src/lib/description.js';
import { renderReadingNote, renderRelatedReading } from '../scripts/render-reading.js';
import { renderArticle } from '../scripts/render-article.js';
import { renderOpportunity } from '../scripts/render-opportunity.js';
import { readFile } from 'node:fs/promises';
import { reader } from '../scripts/reader.js';
import { documentHtml } from '../scripts/document.js';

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
      !/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(id)
    )
      return await missing();
    const article = section === 'blog';
    const [shell, { data, error }] = await Promise.all([
      readFile('dist/route-shell.html', 'utf8'),
      reader(process.env)
        .from(article ? 'blog_posts' : 'opportunities')
        .select(
          article
            ? 'title,excerpt,content,cover_image_url,created_at,updated_at'
            : 'title,country,organization,degree_level,field_of_study,funding_type,funding_amount,deadline,deadline_note,description,benefits,eligibility_criteria,application_steps,application_url',
        )
        .eq('id', id)
        .eq(article ? 'published' : 'status', article ? true : 'published')
        .maybeSingle(),
    ]);
    if (error) throw error;
    if (!data) return await missing();
    const path = '/' + section + '/' + id;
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
    return send(
      200,
      documentHtml(shell, {
        path,
        title:
          data.title +
          (article ? ' — FullyFundedHub Blog' : ' — FullyFundedHub'),
        description,
        image: data.cover_image_url,
        article,
        graph,
        body: article
          ? renderReadingNote(id) + (data.content ? renderArticle(data.content) : '<p>Article content is unavailable.</p>') + renderRelatedReading(id)
          : renderOpportunity(data),
      }),
    );
  } catch {
    res.setHeader('Retry-After', '120');
    return send(503, 'Temporarily unavailable. Please try again shortly.');
  }
}
