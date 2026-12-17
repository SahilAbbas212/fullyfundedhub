import { useState } from 'react';
import { CalendarPlus, Check, Link2 } from 'lucide-react';
import { calendarEvent } from '@/lib/deadlines';

export default function DeadlineTools({ opportunity, url }) {
  const [copy, setCopy] = useState('idle');
  const event = calendarEvent(opportunity);
  const style = 'inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-primary/10 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary';
  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <div className="flex flex-wrap gap-2">
        {event && <a className={style + ' text-primary'} download="application-deadline.ics"
          href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(event)}>
          <CalendarPlus size={16} /> Add to calendar
        </a>}
        <button type="button" className={style} onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopy('copied');
          } catch {
            setCopy('manual');
          }
        }}>
          {copy === 'copied' ? <Check size={16} /> : <Link2 size={16} />}
          <span aria-live="polite">{copy === 'copied' ? 'Link copied' : 'Copy link'}</span>
        </button>
      </div>
      {copy === 'manual' && <input readOnly aria-label="Opportunity link" value={url}
        onFocus={e => e.target.select()} className="mt-3 w-full rounded-lg bg-background p-2 text-sm" />}
      {event && <p className="mt-3 text-xs text-muted-foreground">All-day calendar entry. Check the official closing time and time zone before applying.</p>}
    </div>
  );
}
