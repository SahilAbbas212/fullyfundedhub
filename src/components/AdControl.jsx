import { useEffect, useState } from 'react';
import { adSetup } from '@/lib/commerce';
import { supabase } from '@/api/supabaseClient';
const ready = adSetup(import.meta.env);
export default function AdControl() {
  const [enabled, setEnabled] = useState(null),
    [busy, setBusy] = useState(false),
    [issue, setIssue] = useState(false);
  useEffect(() => {
    if (ready)
      supabase
        .from('ad_settings')
        .select('enabled')
        .eq('singleton', true)
        .single()
        .then(({ data, error }) => {
          setIssue(!!error);
          setEnabled(data?.enabled ?? null);
        });
  }, []);
  async function toggle() {
    if (
      !window.confirm(
        enabled
          ? 'Stop new ad requests?'
          : 'Enable approved article ads for consenting readers?',
      )
    )
      return;
    setBusy(true);
    const { data, error } = await supabase
      .from('ad_settings')
      .update({ enabled: !enabled })
      .eq('singleton', true)
      .eq('enabled', enabled)
      .select('enabled')
      .single();
    setIssue(!!error);
    if (data) setEnabled(data.enabled);
    setBusy(false);
  }
  return (
    <div className="glass-card rounded-xl p-4 text-sm flex gap-3 items-center flex-wrap">
      <strong>Article advertising</strong>
      <button
        role="switch"
        type="button"
        aria-checked={!!enabled}
        aria-label="Article advertising"
        className="rounded-lg px-3 py-2 border"
        disabled={!ready || busy || enabled === null}
        onClick={toggle}
      >
        {enabled ? 'On' : 'Off'}
      </button>
      {!ready && (
        <span>Locked until publisher approval and configuration.</span>
      )}
      {issue && (
        <span role="alert">
          Settings unavailable or changed. Refresh before retrying.
        </span>
      )}
    </div>
  );
}
