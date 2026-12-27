import { renderSitemap } from './sitemap.js';
// scripts/generate-sitemap.js
//
// Generates public/sitemap.xml at build time so it includes every published
// opportunity and blog post, not just the static pages. Previously the
// sitemap only listed 10 static URLs (home, /opportunities, /about, etc.)
// and never included the individual /opportunities/:id or /blog/:id pages —
// which are exactly the pages people search for by name (e.g. "Chevening
// Scholarship 2026"), so they were effectively invisible to search engines.
//
// Run automatically via the "prebuild" npm script (see package.json), so it
// runs before every `npm run build` and the fresh file gets copied into
// dist/ by Vite's static `public/` copy step.

import { publicClient } from './public-client.js';
import { publishedPagesMaybeSlug } from './reader.js';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
async function main() {
  const client = publicClient();

  let xml;
  try {
    const [opportunities, posts] = await Promise.all([
      publishedPagesMaybeSlug(client, 'opportunities', 'id,updated_at,created_at'),
      publishedPagesMaybeSlug(client, 'blog_posts', 'id,updated_at,created_at'),
    ]);
    if (!opportunities.length) throw new Error('No visible opportunities');
    xml = renderSitemap(opportunities, posts);
    console.log(
      `[generate-sitemap] Included ${opportunities?.length ?? 0} opportunities and ${posts?.length ?? 0} blog posts.`,
    );
  } catch {
    console.warn('[generate-sitemap] Fetch failed. Keeping existing sitemap.');
    return;
  }

  const outPath = path.resolve(__dirname, '..', 'public', 'sitemap.xml');
  writeFileSync(outPath, xml, 'utf-8');
  console.log(
    `[generate-sitemap] Wrote ${xml.match(/<loc>/g).length} URLs to ${outPath}`,
  );
}

main().catch((err) => {
  console.error('[generate-sitemap]', err.message);
  process.exitCode = 1;
});
