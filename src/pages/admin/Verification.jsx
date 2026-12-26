import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/api/supabaseClient';

const states = [
  'verified',
  'published',
  'rejected',
  'duplicate',
  'pending',
  'preserved',
];
export default function Verification() {
  const [filter, setFilter] = useState('pending');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const report = useQuery({
    queryKey: ['verification-report'],
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('verification_report');
      if (error) throw error;
      return data;
    },
  });
  if (report.isPending)
    return <p role="status">Loading verification history…</p>;
  if (report.isError)
    return (
      <p role="alert">
        Verification controls unavailable. Check migration and permissions
        before use.{' '}
        <button className="underline" onClick={() => report.refetch()}>
          Retry
        </button>
      </p>
    );
  const { controls, items } = report.data;
  const selected = items.filter((item) => item.outcome === filter);
  async function change(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const active = form.get('mode') === 'on';
    if (
      active &&
      !window.confirm(
        'Allow scheduled publication of verified records within this limit?',
      )
    )
      return;
    setBusy(true);
    try {
      const { error } = await supabase.rpc('verification_control', {
        active,
        daily_limit: Number(form.get('cap')),
      });
      if (error) throw error;
      await report.refetch();
      setMessage('Controls saved.');
    } catch {
      setMessage('Save failed. Refresh to check the current settings.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="rounded-2xl border p-4 space-y-4"
      aria-label="Scholarship verification"
    >
      <h2 className="font-bold text-lg">Scholarship verification</h2>
      <p>
        Publication switch <strong>{controls.enabled ? 'On' : 'Off'}</strong> ·{' '}
        {controls.cap} per Wednesday/Saturday run (also capped over 24 hours). Scheduled publishing also requires
        the GitHub release setting and a reviewed source policy.
      </p>
      <form
        key={controls.sequence}
        onSubmit={change}
        className="flex gap-3 flex-wrap items-center"
      >
        <label>
          Publication{' '}
          <select
            className="bg-background border rounded p-2"
            name="mode"
            defaultValue={controls.enabled ? 'on' : 'off'}
          >
            <option value="off">Off</option>
            <option value="on">On</option>
          </select>
        </label>
        <label>
          Limit{' '}
          <input
            className="w-16 bg-background border rounded p-2"
            name="cap"
            type="number"
            required
            min="1"
            max="2"
            defaultValue={controls.cap}
          />
        </label>
        <button
          disabled={busy}
          className="bg-primary text-primary-foreground rounded-xl px-4 py-2"
        >
          Save controls
        </button>
        <button
          type="button"
          className="underline"
          onClick={() => report.refetch()}
        >
          Refresh results
        </button>
      </form>
      <p role="status">{message}</p>
      <div className="flex gap-2 flex-wrap">
        {states.map((s) => (
          <button
            key={s}
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className="capitalize border rounded-xl px-3 py-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {s} · {items.filter((i) => i.outcome === s).length}
          </button>
        ))}
      </div>
      <p className="text-sm">
        Latest result per finding. Published counts include past publications.
        Review pending sources in the Discovery queue below. Source excerpts are
        untrusted text.
      </p>
      <div className="max-h-96 overflow-auto">
        {!selected.length && <p>No {filter} results yet.</p>}
        {selected.map(({ seq, finding, evidence: e, checked, opportunity }) => (
          <details key={seq} className="border-t py-3 break-words">
            <summary className="cursor-pointer">
              #{finding} · {e.heading || e.url} · {e.reason}
            </summary>
            <p>
              {new Date(checked).toLocaleString()} ·{' '}
              {opportunity || 'No publication recorded'}
            </p>
            <p className="break-all">{e.url}</p>
            {e.conflict && <p>Check against {e.conflict}</p>}
            <pre className="whitespace-pre-wrap break-all text-xs">
              {JSON.stringify(
                e.evidence || {
                  excerpts: e.excerpts,
                  structured: e.structured,
                  missing: e.missing_signals,
                  related: e.related_sources,
                },
                null,
                2,
              )}
            </pre>
          </details>
        ))}
      </div>
    </section>
  );
}
