import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  ArrowUpRight,
  SlidersHorizontal,
  Check,
  Plus,
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useSaved } from '@/hooks/useSaved';
import { useCatalog } from '@/hooks/useCatalog';
import { assess, stages, reminders } from '@/lib/planner';
import { fundingLabel } from '@/lib/catalog';
import { opportunityPath } from '@/lib/slug';
import { calendarEvent, deadlineCalendar } from '@/lib/deadlines';
import CatalogError from '@/components/CatalogError';
import SEO from '@/components/SEO';

function Select({ label, value, options, onChange }) {
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <select
        className="input-base"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Planner() {
  const { user, loading } = useCurrentUser();
  const catalog = useCatalog();
  const saved = useSaved(user?.id).query;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <SEO
        title="Scholarship planner — FullyFundedHub"
        description="Find matches, compare funding and track application deadlines."
        noindex
      />
      <p className="eyebrow">Student workspace</p>
      <h1 className="font-heading text-4xl sm:text-5xl my-4 font-bold">
        Scholarship planner
      </h1>
      {catalog.isError ? (
        <CatalogError label="the planner" retry={catalog.refetch} />
      ) : loading || catalog.isPending ? (
        <p role="status">Loading opportunities…</p>
      ) : (
        <Workspace
          key={user?.id || 'guest'}
          account={user?.id || 'guest'}
          rows={catalog.data}
          saved={saved}
        />
      )}
    </div>
  );
}

function Workspace({ account, rows, saved }) {
  const [params, setParams] = useSearchParams();
  const tab = params.get('view') || 'Find';
  const choices = ['Find', 'Compare', 'Track'];
  const view = choices.includes(tab) ? tab : 'Find';
  const focus = params.get('item');
  const key = 'ffh-planner-v1:' + account;
  const [prefs, setPrefs] = useState({
    degree: '',
    field: '',
    country: '',
    funding: '',
  });
  const [compare, setCompare] = useState(/** @returns {string[]} */ () => []);
  const [failed, setFailed] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [progress, setProgress] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '{}');
      return Object.fromEntries(
        Object.entries(raw).filter(([, v]) => stages.includes(v)),
      );
    } catch {
      return {};
    }
  });
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  function track(id, value) {
    const next = { ...progress };
    if (value) next[id] = value;
    else delete next[id];
    setProgress(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  const [compatible, setCompatible] = useState(false);
  const calendars = useMemo(() => new Map(rows.map(row => [row.id,calendarEvent(row,now)])), [rows,now]);
  const active = rows.filter(
    (r) =>
      r.opportunity_type === 'Scholarship' || progress[r.id] || r.id === focus,
  );
  const alerts = reminders(active, progress, now);
  const selected = rows.filter((r) => compare.includes(r.id));
  const exportCalendar = view==='Track' ? deadlineCalendar(active.filter(r=>stages.slice(0,2).includes(progress[r.id])),now) : null;
  const ranked = active
    .map((r) => ({ r, ...assess(r, prefs, now) }))
    .filter(({ r, expired, mismatch }) =>
      view === 'Track'
        ? progress[r.id]
        : r.id === focus ||
          (!expired && !(compatible && mismatch) &&
            (!onlySaved || saved.data?.some((s) => s.opportunity_id === r.id))),
    )
    .sort(
      (a, b) =>
        Number(b.r.id === focus) - Number(a.r.id === focus) ||
        (view === 'Find'
          ? Number(a.mismatch) - Number(b.mismatch) || b.score - a.score
          : 0) ||
        (a.days ?? Infinity) - (b.days ?? Infinity),
    );
  const countries = Array.from(
    new Set(rows.map((r) => r.country).filter(Boolean)),
  ).sort();
  function switchTo(next) {
    setParams({ view: next });
    window.scrollTo({top:0});
  }
  function toggle(id) {
    setCompare((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id].slice(0, 3),
    );
  }
  const details = (r) => (
    <Link
      className="text-primary font-semibold inline-flex gap-1 items-center"
      to={opportunityPath(r)}
    >
      View details <ArrowUpRight size={16} />
    </Link>
  );
  return (
    <>
      <p className="text-muted-foreground text-sm">
        Tracking stays in this browser for this{' '}
        {account === 'guest' ? 'guest profile' : 'account'}. Anyone using the
        same browser profile may access local data. Preferences and comparisons
        reset on leaving.
      </p>
      {failed && (
        <p role="alert">
          Storage unavailable. Changes will be lost on leaving.
        </p>
      )}
      {alerts.length > 0 && (
        <div role="status" className="notice">
          <Bell size={18} />{' '}
          <button onClick={() => switchTo('Track')}>
            {alerts.length} due within 14 days · Next up — {alerts[0].title} ·{' '}
            {alerts[0].deadline}
          </button>
        </div>
      )}
      <div className="planner-tabs" role="group" aria-label="Planner views">
        {choices.map((choice) => (
          <button
            key={choice}
            aria-pressed={choice === view}
            onClick={() => switchTo(choice)}
          >
            {choice}
            {choice === 'Compare'
              ? ' (' + selected.length + ')'
              : choice === 'Track'
                ? ' (' + active.filter((r) => progress[r.id]).length + ')'
                : ''}
          </button>
        ))}
      </div>
      {view === 'Compare' ? (
        <>
          {selected.length < 2 && (
            <p className="mb-6">
              Choose two or three listings in{' '}
              <button
                className="text-primary underline"
                onClick={() => switchTo('Find')}
              >
                Find
              </button>{' '}
              to compare them here.
            </p>
          )}
          {!!selected.length && (
            <div
              className="comparison"
              tabIndex={0}
              role="region"
              aria-label="Scholarship comparison"
            >
              <table>
                <caption className="sr-only">Selected scholarships</caption>
                <thead>
                  <tr>
                    <th scope="col">Opportunity</th>
                    {selected.map((r) => (
                      <th scope="col" key={r.id}>
                        {r.title}
                        <br />
                        <button
                          aria-label={'Remove '+r.title+' from comparison'}
                          className="text-primary"
                          onClick={() => toggle(r.id)}
                        >
                          Remove
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    'Provider',
                    'Country',
                    'Degree',
                    'Field',
                    'Funding',
                    'Coverage',
                    'Deadline',
                    'Eligibility',
                    'Review',
                  ].map((label) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {selected.map((r) => (
                        <td key={r.id}>
                          {{
                            Provider: r.organization,
                            Country: r.country,
                            Degree: r.degree_level,
                            Field: r.field_of_study,
                            Funding: fundingLabel(r),
                            Coverage: r.funding_amount,
                            Deadline: [r.deadline, r.deadline_note]
                              .filter(Boolean)
                              .join(' · '),
                            Eligibility: Array.isArray(r.eligibility_criteria)
                              ? r.eligibility_criteria.join(' ')
                              : null,
                            Review: details(r),
                          }[label] || 'Check with provider'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <div className="planner-body">
          <aside className="planner-panel">
            {view === 'Find' ? (
              <>
                <h2 className="flex items-center gap-2 font-semibold">
                  <SlidersHorizontal size={16} /> Match preferences
                </h2>
                <Select
                  label="Degree"
                  value={prefs.degree}
                  onChange={(degree) => setPrefs({ ...prefs, degree })}
                  options={[
                    ['', 'Any degree'],
                    ...['Undergraduate', 'Masters', 'PhD'].map((x) => [x, x]),
                  ]}
                />
                <label className="grid gap-2 text-sm">
                  Subjects
                  <input
                    className="input-base"
                    placeholder="AI, engineering, CS"
                    value={prefs.field}
                    onChange={(e) =>
                      setPrefs({ ...prefs, field: e.target.value })
                    }
                  />
                </label>
                <Select
                  label="Destination"
                  value={prefs.country}
                  onChange={(country) => setPrefs({ ...prefs, country })}
                  options={[
                    ['', 'Any country'],
                    ...countries.map((x) => [x, x]),
                  ]}
                />
                {prefs.degree && <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={compatible} onChange={e=>setCompatible(e.target.checked)}/>
                  Hide degree mismatches
                </label>}
                <Select
                  label="Funding"
                  value={prefs.funding}
                  onChange={(funding) => setPrefs({ ...prefs, funding })}
                  options={[
                    ['', 'Any funding'],
                    ['Full', 'Fully funded'],
                    ['Full tuition', 'Full tuition'],
                    ['Partial', 'Partial funding'],
                    ['Need-based financial aid', 'Need-based aid'],
                  ]}
                />
                {account !== 'guest' &&
                  (saved.isError ? (
                    <button onClick={() => saved.refetch()}>
                      Retry saved list
                    </button>
                  ) : (
                    <label>
                      <input
                        type="checkbox"
                        checked={onlySaved}
                        disabled={saved.isPending}
                        onChange={(e) => setOnlySaved(e.target.checked)}
                      />{' '}
                      Saved only
                    </label>
                  ))}
                <button
                  className="text-primary text-sm"
                  onClick={() => {
                    setPrefs({
                      degree: '',
                      field: '',
                      country: '',
                      funding: '',
                    });
                    setCompatible(false);
                    setOnlySaved(false);
                    switchTo('Find');
                  }}
                >
                  Clear preferences
                </button>
                <p className="text-xs text-muted-foreground">
                  Ranked by degree, subject keywords, destination and funding.
                  Degree conflicts appear last. Confirm nationality, language
                  and other requirements with the provider.
                </p>
              </>
            ) : (
              <>
                <h2 className="font-semibold">Application progress</h2>
                {exportCalendar && <a className="plan-action" download="my-deadlines.ics"
                  href={'data:text/calendar;charset=utf-8,'+encodeURIComponent(exportCalendar)}>
                  Export upcoming deadlines
                </a>}
                {stages.map((stage) => (
                  <p className="flex justify-between" key={stage}>
                    {stage}
                    <strong>
                      {ranked.filter((x) => progress[x.r.id] === stage).length}
                    </strong>
                  </p>
                ))}
                <p className="text-sm text-muted-foreground">
                  Alerts appear here for the first two stages. Import calendar
                  files for reminders outside the site. Check your calendar’s
                  notification settings.
                </p>
              </>
            )}
          </aside>
          <section className="min-w-0 space-y-4" aria-label="Planner results">
            <p role="status" className="text-sm text-muted-foreground">
              {ranked.length}{' '}
              {view === 'Find'
                ? 'results · Choose up to three to compare'
                : 'tracked applications'}
            </p>
            {!ranked.length && (
              <p>
                {view === 'Track' ? 'Choose an application stage on a scholarship to start tracking it.' : 'No listings match these preferences.'}{' '}
                <button
                  className="text-primary"
                  onClick={() => {
                    setCompatible(false);
                    setOnlySaved(false);
                    switchTo('Find');
                  }}
                >
                  Explore scholarships
                </button>
              </p>
            )}
            {ranked.map(({ r, days, mismatch, expired, reasons }) => {
              const event = calendars.get(r.id);
              return (
                <article key={r.id} className="planner-card">
                  <p className="text-sm text-primary">
                    {r.country} · {r.degree_level} · {fundingLabel(r)}
                  </p>
                  <h2 className="font-heading text-2xl font-bold my-2">
                    {r.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {r.organization} · {r.deadline || 'Deadline unknown'}{' '}
                    {days !== null &&
                      (expired
                        ? '· Closed'
                        : days === 0
                          ? '· Due today'
                          : '· ' + days + ' days left')}
                  </p>
                  {view === 'Find' && !!reasons.length && (
                    <p className="my-3 text-sm">
                      Matches your preferences for{' '}
                      {reasons.join(', ').toLowerCase()}.
                    </p>
                  )}
                  <details className="my-4 text-sm">
                    <summary className="cursor-pointer">
                      {mismatch ? 'Degree mismatch' : 'Eligibility checklist'}
                    </summary>
                    <p className="my-2">
                      {expired
                        ? 'Deadline passed.'
                        : mismatch
                          ? 'Selected degree differs from the listed level.'
                          : 'Confirm your qualifications before applying.'}
                    </p>
                    {Array.isArray(r.eligibility_criteria) &&
                      r.eligibility_criteria.map((rule, i) => (
                        <label key={i} className="block py-1">
                          <input type="checkbox" /> {rule}
                        </label>
                      ))}
                    {details(r)}
                  </details>
                  <div className="flex items-end flex-wrap gap-4 text-sm">
                    <Select
                      label="Application stage"
                      value={progress[r.id] || ''}
                      options={[
                        ['', 'Not tracked'],
                        ...stages.map((x) => [x, x]),
                      ]}
                      onChange={(v) => track(r.id, v)}
                    />
                    <button
                      className="plan-action"
                      aria-pressed={compare.includes(r.id)}
                      disabled={compare.length >= 3 && !compare.includes(r.id)}
                      onClick={() => toggle(r.id)}
                    >
                      {compare.includes(r.id) ? (
                        <Check size={15} />
                      ) : (
                        <Plus size={15} />
                      )}
                      Compare
                    </button>
                    {event && (
                      <a
                        className="plan-action"
                        download="deadline.ics"
                        href={
                          'data:text/calendar;charset=utf-8,' +
                          encodeURIComponent(event)
                        }
                      >
                        {days !== null && days > 1
                          ? 'Calendar alert'
                          : 'Add to calendar'}
                      </a>
                    )}
                    <div className="py-3">{details(r)}</div>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      )}
    </>
  );
}
