// Status/sort/filter/ICS logic for the verified deadline calendar
// (src/content/deadline-calendar.js). Pure functions; `now` is injectable
// so status boundaries are testable and never depend on a stale build date.
import { daysUntil } from './catalog.js';
import { deadlineCalendar } from './deadlines.js';
import { guidePath } from '../content/guides.js';

export const CALENDAR_FILTERS = [
  ['all', 'All programmes'],
  ['open', 'Open now'],
  ['upcoming', 'Opening soon'],
  ['unconfirmed', 'Date unconfirmed'],
  ['closed', 'Closed'],
];

/**
 * A row with no confirmed deadline is 'unconfirmed' — never inferred open
 * from an annual window or an announcement that is not on the provider's
 * own page yet.
 * @param {{opens: string|null, deadline: string|null}} row
 * @param {Date} [now]
 * @returns {'open'|'closing-soon'|'upcoming'|'unconfirmed'|'closed'}
 */
export function calendarStatus(row, now = new Date()) {
  if (!row.deadline) return 'unconfirmed';
  const remaining = daysUntil(row.deadline, now);
  if (remaining === null) return 'unconfirmed';
  if (remaining < 0) return 'closed';
  if (row.opens && daysUntil(row.opens, now) > 0) return 'upcoming';
  return remaining <= 30 ? 'closing-soon' : 'open';
}

export const STATUS_LABELS = {
  open: 'Open',
  'closing-soon': 'Open — closing within 30 days',
  upcoming: 'Announced — not yet open',
  unconfirmed: 'Date unconfirmed — check official notice',
  closed: 'Closed',
};

const RANK = { open: 0, 'closing-soon': 0, upcoming: 1, unconfirmed: 2, closed: 3 };

/** Actionable first: open/upcoming by deadline, unconfirmed next, closed last (most recent first). */
export function sortCalendarRows(rows, now = new Date()) {
  return [...rows].sort((a, b) => {
    const rank = RANK[calendarStatus(a, now)] - RANK[calendarStatus(b, now)];
    if (rank) return rank;
    if (!a.deadline || !b.deadline) return a.programme.localeCompare(b.programme);
    const order = a.deadline.localeCompare(b.deadline);
    return calendarStatus(a, now) === 'closed' ? -order : order;
  });
}

export function filterCalendarRows(rows, filter, now = new Date()) {
  const sorted = sortCalendarRows(rows, now);
  if (filter === 'all') return sorted;
  return sorted.filter((row) => {
    const status = calendarStatus(row, now);
    return filter === 'open' ? status === 'open' || status === 'closing-soon' : status === filter;
  });
}

/**
 * ICS download containing ONLY confirmed, not-yet-closed deadlines.
 * Unconfirmed rows (deadline: null) and closed rows never produce events,
 * so a calendar import can never invent or resurrect a date.
 */
export function calendarIcs(rows, now = new Date()) {
  const items = rows
    .filter((row) => row.deadline && calendarStatus(row, now) !== 'closed')
    .map((row) => ({
      id: 'calendar-' + row.id,
      title: row.programme,
      deadline: row.deadline,
      url: 'https://fullyfundedhub.com' + guidePath(row.guide),
    }));
  return deadlineCalendar(items, now);
}

/** "in 17 days" / "today" / "closed 89 days ago" — null when unconfirmed. */
export function deadlineDistance(row, now = new Date()) {
  const days = daysUntil(row.deadline, now);
  if (days === null) return null;
  if (days === 0) return 'closes today';
  if (days === 1) return 'closes tomorrow';
  if (days > 1) return `closes in ${days} days`;
  if (days === -1) return 'closed yesterday';
  return `closed ${-days} days ago`;
}
