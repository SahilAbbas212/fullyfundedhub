// Generate the UUID -> slug redirect map for the bulk migration
// (docs/slug-migration.md). Pure/read-only: reads a JSON export of
// [{id, title, slug?}] and prints CSV `from,to,status` to stdout.
// Collisions/reserved slugs go to stderr and exit code 2 — editorial queue,
// never a silent "-2" suffix. Nothing is written to any database.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { planSlugs, isValidSlug } from '../src/lib/slug.js';

export function buildRedirectMap(rows, section) {
  const { assignments, conflicts } = planSlugs(rows);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const redirects = [];
  for (const row of rows) {
    if (isValidSlug(row.slug)) {
      redirects.push({ from: `/${section}/${row.id}`, to: `/${section}/${row.slug}`, status: 301 });
    }
  }
  for (const { id, slug } of assignments) {
    if (byId.has(id)) redirects.push({ from: `/${section}/${id}`, to: `/${section}/${slug}`, status: 301 });
  }
  return { redirects, conflicts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, section = 'opportunities'] = process.argv.slice(2);
  if (!file || !['opportunities', 'blog'].includes(section)) {
    console.error('Usage: node scripts/slug-redirect-map.js <rows.json> [opportunities|blog]');
    process.exit(64);
  }
  const rows = JSON.parse(readFileSync(file, 'utf8'));
  const { redirects, conflicts } = buildRedirectMap(rows, section);
  console.log('from,to,status');
  for (const r of redirects) console.log(`${r.from},${r.to},${r.status}`);
  for (const c of conflicts) console.error(`CONFLICT ${c.reason}: ${c.id} "${c.title}" -> ${c.slug}`);
  if (conflicts.length) process.exitCode = 2;
}
