import { daysUntil } from './catalog.js';

export const windows = [
  ['', 'Any date'], ['7', 'Next 7 days'], ['30', 'Next 30 days'], ['rolling', 'No fixed date'],
];

export function inWindow(deadline, windowKey, now = new Date()) {
  if (windowKey === 'rolling') return !deadline;
  if (!['7', '30'].includes(windowKey)) return true;
  const days = daysUntil(deadline, now);
  return days !== null && days >= 0 && days < Number(windowKey);
}

export function applicationLink(raw) {
  if (typeof raw !== 'string' || !/^https?:\/\//i.test(raw.trim())) return null;
  try {
    const url = new URL(raw);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

// RFC 5545 limits lines to 75 octets, including the continuation space.
function fold(line) {
  const encoder = new TextEncoder();
  let length = 0;
  let output = '';
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (length + size > 75) {
      output += '\r\n ';
      length = 1;
    }
    output += char;
    length += size;
  }
  return output;
}

function eventBlock({ id, title, deadline, url }, now) {
  const day = deadline?.slice(0, 10);
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || daysUntil(day, now) === null ||
      daysUntil(day, now) < 0 || new Date(day).toISOString().slice(0, 10) !== day) return null;
  const safeId = encodeURIComponent(id);
  const summary = title.replace(/[\r\n]+/g, ' ').replace(/[\\,;]/g, '\\$&');
  return [
    'BEGIN:VEVENT', 'UID:' + safeId + '@fullyfundedhub.com',
    'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'),
    'DTSTART;VALUE=DATE:' + day.replaceAll('-', ''),
    'SUMMARY:Application deadline — ' + summary,
    // Callers may point the event at a guide instead of a listing; only a
    // clean https URL on our own origin is honoured, anything else falls
    // back to the listing URL.
    'URL:' + (/^https:\/\/fullyfundedhub\.com\/[^\s]*$/.test(url || '')
      ? url
      : 'https://fullyfundedhub.com/opportunities/' + safeId),
    'DESCRIPTION:Confirm the exact closing time with the official provider.',
    ...(daysUntil(day, now) > 1 ? ['BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Application deadline tomorrow','END:VALARM'] : []),
    'END:VEVENT',
  ].map(fold).join('\r\n');
}

export function deadlineCalendar(items, now = new Date()) {
  const events = [...new Map(items.map(item => [item.id, item])).values()]
    .map(item => eventBlock(item, now)).filter(Boolean);
  if (!events.length) return null;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FullyFundedHub//Deadlines//EN',
    ...events, 'END:VCALENDAR', '',
  ].join('\r\n');
}

export function calendarEvent(item, now = new Date()) {
  return deadlineCalendar([item], now);
}
