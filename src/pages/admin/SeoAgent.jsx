import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { buildSeoReport } from '@/lib/seo/seo-audit';

async function loadPublished(table, fields, filterField, filterValue) {
  const rows = [];
  for (let offset = 0; offset <= 10000; offset += 200) {
    // @ts-expect-error Supabase's generic table/column inference exceeds TS recursion limits here.
    const { data, error } = await supabase.from(table).select(fields)
      .eq(filterField, filterValue).range(offset, offset + 199);
    if (error || !Array.isArray(data)) throw new Error('Unable to load published content');
    rows.push(...data);
    if (data.length < 200) return rows;
  }
  throw new Error('SEO audit page limit exceeded');
}

async function loadSeoContent() {
  const [listings, posts] = await Promise.all([
    loadPublished('opportunities', 'id,title,organization,description,deadline,application_url,country,degree_level', 'status', 'published'),
    loadPublished('blog_posts', 'id,title,content,excerpt', 'published', true),
  ]);
  return { listings, posts };
}

export default function SeoAgent() {
  const [severity, setSeverity] = useState('all');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const query = useQuery({ queryKey: ['seo-agent', 'published-content'], queryFn: loadSeoContent, retry: false });
  const report = useMemo(() => query.data ? buildSeoReport(query.data.listings, query.data.posts) : null, [query.data]);
  const findings = (report?.findings || []).filter((f) =>
    (severity === 'all' || f.severity === severity) &&
    (f.page + ' ' + f.message + ' ' + f.recommendation).toLowerCase().includes(search.toLowerCase())
  );
  const shown = showAll ? findings : findings.slice(0, 30);
  return (
    <section className="space-y-5 min-w-0">
      <p className="eyebrow">SEO operations</p>
      <h1 className="text-3xl font-bold">SEO Agent</h1>
      <p className="text-sm text-muted-foreground">Read-only content audit of published scholarships and articles. Prioritized recommendations; no automatic publishing or destructive changes.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="rounded-xl bg-primary text-primary-foreground font-semibold px-4 py-2 text-sm" onClick={() => query.refetch()} disabled={query.isFetching}>
          {query.isFetching ? 'Scanning…' : 'Run content audit'}
        </button>
        <span className="text-xs text-muted-foreground">Live database content · no AI provider connected</span>
      </div>
      {query.isError && <p role="alert" className="glass-card rounded-xl p-4">Audit unavailable. Check content access and database schema. No changes were made.</p>}
      {query.isPending && <p role="status">Loading published pages…</p>}
      {report && <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[['Pages scanned', report.pages], ['Issues found', report.issues], ['Affected pages', report.affected], ['Critical issues', report.findings.filter(f => f.severity === 'critical').length]].map(([name, value]) => (
            <div key={name} className="glass-card rounded-2xl p-4"><p className="text-xs text-muted-foreground">{name}</p><p className="font-heading text-3xl font-bold mt-2">{value}</p></div>
          ))}
        </div>
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-lg font-bold">Priority fixes</h2>
          <div className="flex flex-wrap gap-2">
            <input aria-label="Search SEO findings" className="rounded-xl border bg-background px-3 py-2 text-sm flex-1 min-w-40" placeholder="Search pages and issues" value={search} onChange={e => setSearch(e.target.value)} />
            <select aria-label="Issue severity" className="rounded-xl border bg-background px-3 py-2 text-sm" value={severity} onChange={e => setSeverity(e.target.value)}>
              <option value="all">All severities</option><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
            </select>
          </div>
          {!findings.length && <p className="text-sm text-muted-foreground">No matching findings. This does not guarantee search ranking or indexing.</p>}
          <div className="space-y-3">{shown.map((f, i) => <article key={f.url + f.code + i} className="rounded-xl border p-4 space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{f.severity} · {f.type} · {f.code.replaceAll('_', ' ')}</p>
            <h3 className="font-semibold">{f.page}</h3>
            <p className="text-sm">{f.message}</p>
            <p className="text-sm text-muted-foreground">{f.recommendation}</p>
            <Link className="text-sm text-primary underline" to={f.type === 'Scholarship' ? '/admin/opportunities' : '/admin/blog'}>Open content manager</Link>
          </article>)}</div>
          {findings.length > 30 && <button className="text-primary underline text-sm" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `Show all ${findings.length} findings`}</button>}
        </div>
      </>}
      <p className="text-xs text-muted-foreground">Scope: content completeness and deadlines. Technical crawling, Search Console, Core Web Vitals, keyword research and AI-generated edits require separate integrations.</p>
    </section>
  );
}
