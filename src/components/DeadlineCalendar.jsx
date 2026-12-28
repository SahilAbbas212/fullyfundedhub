import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Check, Link2 } from 'lucide-react';
import { deadlineCalendarCitation, deadlineCalendarRows } from '@/content/deadline-calendar';
import { guidePath } from '@/content/guides';
import {
  CALENDAR_FILTERS,
  STATUS_LABELS,
  calendarIcs,
  calendarStatus,
  deadlineDistance,
  filterCalendarRows,
} from '@/lib/deadline-calendar';

const badgeClass = {
  open: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'closing-soon': 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  upcoming: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  unconfirmed: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
  closed: 'bg-muted text-muted-foreground',
};

export default function DeadlineCalendar() {
  const [filter, setFilter] = useState('all');
  const [copy, setCopy] = useState('idle');
  // Status is computed in the browser on every visit, so an "open" label
  // can never go stale the way a build-time label would.
  const now = useMemo(() => new Date(), []);
  const rows = filterCalendarRows(deadlineCalendarRows, filter, now);
  const ics = calendarIcs(deadlineCalendarRows, now);
  const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-primary/10 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary';

  return (
    <section className="glass-card rounded-2xl p-5 sm:p-7 mb-8" aria-labelledby="deadline-calendar-table">
      <h2 id="deadline-calendar-table" className="font-heading text-2xl font-bold">
        Verified deadlines at a glance
      </h2>
      <p className="text-sm text-muted-foreground mt-2">
        Only dates confirmed by the provider for that intake appear as deadlines. Announced or
        recurring dates that are not yet confirmed on the provider’s own page are labelled
        unconfirmed — confirm the closing time and time zone on the official notice before applying.
      </p>

      <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Filter by status">
        {CALENDAR_FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={
              'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary ' +
              (filter === key
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-white/10 hover:bg-primary/10')
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div
        role="region"
        aria-label="Scholarship deadline comparison table"
        tabIndex={0}
        className="overflow-x-auto my-6 rounded-xl border"
      >
        <table className="text-sm text-left w-full [&_td]:p-3 [&_th]:p-3 [&_th]:bg-muted [&_tr]:border-b align-top">
          <thead>
            <tr>
              <th scope="col">Programme</th>
              <th scope="col">Deadline</th>
              <th scope="col">Status</th>
              <th scope="col">Application fee</th>
              <th scope="col">English rule</th>
              <th scope="col">Official source</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const status = calendarStatus(row, now);
              const distance = deadlineDistance(row, now);
              return (
                <tr key={row.id}>
                  <th scope="row" className="font-semibold min-w-44">
                    {row.programme}
                    <span className="block font-normal text-muted-foreground mt-1">{row.country}</span>
                    <Link className="block font-normal text-primary underline underline-offset-4 mt-1" to={guidePath(row.guide)}>
                      Full guide →
                    </Link>
                  </th>
                  <td className="min-w-48">
                    {row.deadlineLabel}
                    {distance && <span className="block text-muted-foreground mt-1">({distance})</span>}
                    <span className="block text-muted-foreground mt-2">{row.note}</span>
                  </td>
                  <td className="min-w-32">
                    <span className={'inline-block rounded-full px-2.5 py-1 text-xs font-semibold ' + badgeClass[status]}>
                      {STATUS_LABELS[status]}
                    </span>
                  </td>
                  <td className="min-w-36">{row.fee}</td>
                  <td className="min-w-40">{row.english}</td>
                  <td className="min-w-40">
                    <a className="text-primary underline underline-offset-4" href={row.source.url}>
                      {row.source.label} ↗
                    </a>
                    <span className="block text-xs text-muted-foreground mt-1">Checked {row.checked}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">No programmes match this status right now.</p>
      )}

      <div className="flex flex-wrap gap-2">
        {ics && (
          <a
            className={buttonClass + ' text-primary'}
            download="fullyfundedhub-scholarship-deadlines.ics"
            href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)}
          >
            <CalendarPlus size={16} /> Download confirmed deadlines (.ics)
          </a>
        )}
        <button
          type="button"
          className={buttonClass}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(deadlineCalendarCitation);
              setCopy('copied');
            } catch {
              setCopy('manual');
            }
          }}
        >
          {copy === 'copied' ? <Check size={16} /> : <Link2 size={16} />}
          <span aria-live="polite">{copy === 'copied' ? 'Citation copied' : 'Copy citation link'}</span>
        </button>
      </div>
      {copy === 'manual' && (
        <input
          readOnly
          aria-label="Citation link"
          value={deadlineCalendarCitation}
          onFocus={(e) => e.target.select()}
          className="mt-3 w-full rounded-lg bg-background p-2 text-sm"
        />
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        The calendar file contains confirmed, not-yet-closed deadlines only, as all-day entries —
        check the official closing time and time zone. Writing about these scholarships? You are
        welcome to cite this table with the link above; please link the official source too.
      </p>
    </section>
  );
}
