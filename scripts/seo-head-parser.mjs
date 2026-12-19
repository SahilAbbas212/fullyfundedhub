// Inspect metadata tags independent of attribute order; never modify pages.
function attributes(tag) {
  const found = {};
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) found[match[1].toLowerCase()] = match[2] ?? match[3];
  return found;
}
export function readSeoHead(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
  const title = head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(m => attributes(m[0]));
  const canonicalTags = links.filter(x => (x.rel || '').toLowerCase().split(/\s+/).includes('canonical'));
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0]));
  const description = metas.find(x => (x.name || '').toLowerCase() === 'description')?.content?.trim() || '';
  const robots = metas.filter(x => (x.name || '').toLowerCase() === 'robots').map(x => x.content || '').join(',');
  return { title, canonical: canonicalTags[0]?.href || '', canonicalCount: canonicalTags.length, robots, description };
}
