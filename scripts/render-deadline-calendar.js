import { escapeHtml as esc } from './document.js';
import { deadlineCalendarRows } from '../src/content/deadline-calendar.js';
import { guidePath } from '../src/content/guides.js';
import { STATUS_LABELS, calendarStatus, sortCalendarRows } from '../src/lib/deadline-calendar.js';

// Prerendered table for crawlers / no-JS readers. Status is computed at
// build time and every row carries its checked date + official source;
// the hydrated component recomputes status live and the copy tells
// readers to confirm on the official notice.
export function renderDeadlineCalendar(now = new Date()) {
  const rows = sortCalendarRows(deadlineCalendarRows, now);
  const body = rows.map((row) =>
    '<tr><th scope="row">' + esc(row.programme) + ' (' + esc(row.country) + ')<br>' +
    '<a href="' + guidePath(row.guide) + '">Full guide</a></th>' +
    '<td>' + esc(row.deadlineLabel) + '<br>' + esc(row.note) + '</td>' +
    '<td>' + esc(STATUS_LABELS[calendarStatus(row, now)]) + '</td>' +
    '<td>' + esc(row.fee) + '</td>' +
    '<td>' + esc(row.english) + '</td>' +
    '<td><a href="' + esc(row.source.url) + '">' + esc(row.source.label) + '</a><br>' +
    'Checked ' + esc(row.checked) + '</td></tr>',
  ).join('');
  return '<h2>Verified deadlines at a glance</h2>' +
    '<p>Only dates confirmed by the provider for that intake appear as deadlines. ' +
    'Announced or recurring dates that are not yet confirmed on the provider’s own page are ' +
    'labelled unconfirmed — confirm the closing time and time zone on the official notice before applying.</p>' +
    '<table><thead><tr><th scope="col">Programme</th><th scope="col">Deadline</th>' +
    '<th scope="col">Status</th><th scope="col">Application fee</th>' +
    '<th scope="col">English rule</th><th scope="col">Official source</th></tr></thead>' +
    '<tbody>' + body + '</tbody></table>';
}
