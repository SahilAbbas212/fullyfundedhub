import Verification from './Verification';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';

async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
const field = 'rounded-xl border bg-background px-3 py-2 text-sm';
const button =
  'rounded-xl bg-primary text-primary-foreground font-semibold px-4 py-2 text-sm disabled:opacity-50';
function Source({ url }) {
  if (!/^https:\/\//i.test(url || '')) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline break-all"
    >
      {url}
    </a>
  );
}
function Decision({ row, run, reload }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const outcome = form.get('decision');
    if (
      !window.confirm(
        outcome === 'approved'
          ? 'Confirm official evidence was checked? This records approval only.'
          : 'Dismiss this finding?',
      )
    )
      return;
    setBusy(true);
    setError(false);
    try {
      const { error } = await supabase.rpc('editorial_decide', {
        target: row.finding,
        observed: run,
        outcome,
        note: form.get('note'),
      });
      if (error) throw error;
      await reload();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="mt-4 flex flex-wrap gap-2">
      <input
        className={field + ' min-w-0 grow'}
        name="note"
        aria-label="Decision evidence"
        placeholder="Source, date and reason"
        required
        minLength={4}
        maxLength={500}
      />
      <select
        className={field}
        name="decision"
        aria-label="Decision"
        required
        defaultValue=""
      >
        <option value="" disabled>
          Decision
        </option>
        <option value="approved">Approve for editing</option>
        <option value="dismissed">Dismiss</option>
      </select>
      <button className={button} disabled={busy}>
        Record decision
      </button>
      {error && (
        <span role="alert">
          Unable to save. Refresh and check for newer evidence.
        </span>
      )}
    </form>
  );
}
export default function Editorial() {
  const [selected, setSelected] = useState(''),
    [tab, setTab] = useState('Pending'),
    [kind, setKind] = useState(''),
    [search, setSearch] = useState(''),
    [limit, setLimit] = useState(15);
  const runs = useQuery({
    queryKey: ['editorial', 'runs'],
    queryFn: () =>
      read(
        supabase
          .from('editorial_runs')
          .select('run_id,scanned_at,stats')
          .order('run_id', { ascending: false })
          .limit(30),
      ),
    retry: false,
    gcTime: 0,
  });
  const latest = runs.data?.[0];
  const run = runs.data?.find((r) => String(r.run_id) === selected) || latest;
  const data = useQuery({
    queryKey: ['editorial', 'review', run?.run_id, tab],
    enabled: !!run,
    retry: false,
    gcTime: 0,
    queryFn: async () => {
      if (tab === 'Sources')
        return (
          await read(
            supabase
              .from('editorial_runs')
              .select('history')
              .eq('run_id', run.run_id)
              .single(),
          )
        ).history.map((e) => ({
          finding: e.url,
          evidence: {
            ...e,
            title: e.url,
            kind: e.status,
            detail: e.dates?.join(' · ') || e.error,
          },
        }));
      if (tab === 'Audit')
        return (
          await read(
            supabase
              .from('editorial_decisions')
              .select('*,editorial_queue(evidence,opened,latest)')
              .order('decided_at', { ascending: false })
              .limit(200),
          )
        ).map((d) => ({
          ...d.editorial_queue,
          finding: d.finding,
          editorial_decisions: d,
        }));
      return read(
        supabase
          .from('editorial_queue')
          .select('*,editorial_decisions(*)')
          .lte('opened', run.run_id)
          .gte('latest', run.run_id)
          .order('finding'),
      );
    },
  });
  const all = (data.data || []).filter(
    (r) => tab !== 'Pending' || !r.editorial_decisions,
  );
  const rows = all.filter(
    (r) =>
      (!kind || r.evidence.kind === kind) &&
      JSON.stringify(r).toLowerCase().includes(search.toLowerCase()),
  );
  function refresh() {
    return Promise.all([runs.refetch(), data.refetch()]);
  }
  return (
    <section className="space-y-5 min-w-0">
      <p className="eyebrow">Editorial desk</p>
      <h1 className="text-3xl font-bold">Scholarship reviews</h1>
      {import.meta.env.VITE_VERIFICATION_PANEL === 'true' && <Verification />}
      <p className="text-muted-foreground text-sm">
        Verify eligibility, funding and dates on official pages. Approval only
        records a decision. Edit, archive or publish separately in Listings.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={refresh}>
          Refresh
        </button>
        {tab !== 'Audit' && (
          <select
            aria-label="Scan"
            className={field + ' max-w-full'}
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              setKind('');
            }}
          >
            <option value="">Latest scan</option>
            {runs.data?.slice(1).map((r) => (
              <option key={r.run_id} value={r.run_id}>
                {new Date(r.scanned_at).toLocaleString()}
              </option>
            ))}
          </select>
        )}
      </div>
      {runs.isError || data.isError ? (
        <p role="alert">
          Editorial data unavailable. Check queue setup and permissions.
        </p>
      ) : runs.isPending ? (
        <p>Loading reviews…</p>
      ) : !run ? (
        <p>No scans received yet.</p>
      ) : (
        <>
          <p className="text-sm">
            Scan #{run.run_id} · {new Date(run.scanned_at).toLocaleString()}{' '}
            {Date.now() - Date.parse(run.scanned_at) > 36 * 3600000 &&
              ' · Overdue — check GitHub Actions'}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(run.stats).map(([k, v]) => (
              <div key={k} className="bg-card border rounded-xl p-3">
                <div className="text-sm capitalize">{k}</div>
                <strong className="text-2xl">{String(v)}</strong>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {['Pending', 'All', 'Sources', 'Audit'].map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                className={t === tab ? button : field}
                onClick={() => {
                  setTab(t);
                  setKind('');
                  setSearch('');
                  setLimit(15);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              className={field + ' min-w-0 grow'}
              aria-label="Search reviews"
              placeholder="Search evidence or source"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className={field}
              aria-label="Category"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="">All categories</option>
              {[...new Set(all.map((r) => r.evidence.kind))].sort().map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
          <p aria-live="polite">
            {data.isPending ? 'Loading…' : rows.length + ' results'}{' '}
            {tab === 'Audit' && ' · Latest 200 decisions across all scans'}
          </p>
          {rows.slice(0, limit).map((row) => {
            const e = row.evidence,
              d = row.editorial_decisions;
            return (
              <article
                key={row.finding}
                className="border rounded-2xl bg-card p-4 text-sm space-y-2 [overflow-wrap:anywhere]"
              >
                <strong className="text-primary">
                  {e.kind} {e.deadline}
                </strong>
                <h2 className="font-semibold text-base">{e.title}</h2>
                <Source url={e.url} />
                {e.detail && <p>{e.detail}</p>}
                {e.digest && (
                  <details>
                    <summary>Content fingerprint</summary>
                    {e.digest}
                  </details>
                )}
                {e.id && (
                  <Link
                    className="text-primary underline mr-4"
                    to={'/admin/opportunities/' + e.id + '/edit'}
                  >
                    Review listing
                  </Link>
                )}
                {e.other && (
                  <Link
                    className="text-primary underline"
                    to={'/admin/opportunities/' + e.other + '/edit'}
                  >
                    Compare listing
                  </Link>
                )}
                {d ? (
                  <p>
                    {d.decision} · {new Date(d.decided_at).toLocaleString()} ·{' '}
                    {d.actor} · {d.reason}
                  </p>
                ) : (
                  run === latest &&
                  tab !== 'Sources' && (
                    <Decision row={row} run={run.run_id} reload={refresh} />
                  )
                )}
              </article>
            );
          })}
          {rows.length > limit && (
            <button className={button} onClick={() => setLimit(limit + 15)}>
              Show more
            </button>
          )}
        </>
      )}
    </section>
  );
}
