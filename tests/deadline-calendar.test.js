import test from 'node:test';
import assert from 'node:assert/strict';
import { deadlineCalendarCitation, deadlineCalendarRows } from '../src/content/deadline-calendar.js';
import { guides, guidePath } from '../src/content/guides.js';
import {
  calendarIcs,
  calendarStatus,
  deadlineDistance,
  filterCalendarRows,
  sortCalendarRows,
} from '../src/lib/deadline-calendar.js';
import { renderDeadlineCalendar } from '../scripts/render-deadline-calendar.js';
import { pages } from '../scripts/pages.js';
import { renderSitemap } from '../scripts/sitemap.js';

const now = new Date(2026, 11, 28, 12); // 28 Dec 2026, matching checked dates
const row = (id) => deadlineCalendarRows.find((r) => r.id === id);

test('calendar data: unique ids, resolvable guides, https sources, real checked dates', () => {
  const slugs = new Set(guides.map((g) => g.slug));
  assert.equal(new Set(deadlineCalendarRows.map((r) => r.id)).size, deadlineCalendarRows.length);
  for (const r of deadlineCalendarRows) {
    assert.ok(slugs.has(r.guide), `${r.id} guide ${r.guide}`);
    assert.match(r.source.url, /^https:\/\//, r.id);
    assert.ok(r.source.label.length >= 10, r.id);
    assert.match(r.checked, /^\d{4}-\d{2}-\d{2}$/, r.id);
    assert.ok(new Date(r.checked + 'T00:00:00Z').toISOString().slice(0, 10) === r.checked, r.id);
    assert.ok(r.note.length >= 40 && r.fee && r.english, r.id);
  }
});

test('unconfirmed dates are null + explained, never printed as deadlines', () => {
  // HEC announced 1 Feb 2027 16:00 PKT but not confirmed on its website;
  // Türkiye general 2027 announcement not released; Fulbright date unstated.
  for (const id of ['hungary-hec-2027', 'turkiye-general-2027', 'fulbright-pakistan']) {
    assert.equal(row(id).deadline, null, id);
    assert.equal(calendarStatus(row(id), now), 'unconfirmed', id);
    assert.equal(deadlineDistance(row(id), now), null, id);
  }
  assert.match(row('hungary-hec-2027').note, /not.*confirmed|still showed the previous cycle/);
  assert.match(row('turkiye-general-2027').note, /planning window/);
  // Confirmed rows carry a real ISO date that matches their label year.
  for (const r of deadlineCalendarRows.filter((x) => x.deadline)) {
    assert.match(r.deadline, /^\d{4}-\d{2}-\d{2}$/, r.id);
    assert.ok(r.deadlineLabel.includes(r.deadline.slice(0, 4)), r.id);
  }
});

test('status boundaries: open, closing-soon, upcoming, closed', () => {
  assert.equal(calendarStatus(row('kaist-fall-2027'), now), 'closing-soon'); // 17 days
  assert.equal(calendarStatus(row('hungary-tempus-2027'), now), 'open'); // 35 days
  assert.equal(calendarStatus(row('turkiye-ytb-isdb-2027'), now), 'upcoming'); // opens 10 Jan
  assert.equal(calendarStatus(row('turkiye-ytb-isdb-2027'), new Date(2027, 0, 10, 12)), 'open');
  assert.equal(calendarStatus(row('gks-pakistan-2027'), now), 'closed');
  assert.equal(calendarStatus(row('mext-pakistan-2027'), now), 'closed');
  assert.equal(calendarStatus(row('kaist-fall-2027'), new Date(2027, 0, 15, 12)), 'closed');
  assert.equal(deadlineDistance(row('kaist-fall-2027'), now), 'closes in 17 days');
});

test('sort is actionable-first and filters partition the table', () => {
  const sorted = sortCalendarRows(deadlineCalendarRows, now).map((r) => r.id);
  assert.deepEqual(sorted.slice(0, 3), ['kaist-fall-2027', 'hungary-tempus-2027', 'turkiye-ytb-isdb-2027']);
  assert.deepEqual(sorted.slice(-2), ['gks-pakistan-2027', 'mext-pakistan-2027']); // closed, recent first
  const counts = ['open', 'upcoming', 'unconfirmed', 'closed']
    .map((f) => filterCalendarRows(deadlineCalendarRows, f, now).length);
  assert.deepEqual(counts, [2, 1, 3, 2]);
  assert.equal(counts.reduce((a, b) => a + b, 0), deadlineCalendarRows.length);
  assert.equal(filterCalendarRows(deadlineCalendarRows, 'all', now).length, deadlineCalendarRows.length);
});

test('ICS contains confirmed future deadlines only, linked to guides', () => {
  const ics = calendarIcs(deadlineCalendarRows, now);
  assert.ok(ics);
  assert.equal(ics.split('BEGIN:VEVENT').length - 1, 3);
  for (const day of ['20270114', '20270201', '20270220']) assert.ok(ics.includes('DTSTART;VALUE=DATE:' + day), day);
  for (const absent of ['20260930', '20260605']) assert.ok(!ics.includes(absent), absent);
  assert.ok(ics.includes('URL:https://fullyfundedhub.com/guides/hungary'));
  assert.ok(!ics.includes('/opportunities/calendar-'));
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  // Nothing confirmed in the future -> no file at all, never an empty promise.
  assert.equal(calendarIcs(deadlineCalendarRows, new Date(2028, 0, 1)), null);
});

test('route is prerendered, in the sitemap once, and internally linked', () => {
  const page = pages.find(([path]) => path === '/guides/deadline-calendar');
  assert.ok(page, 'pages.js entry');
  const guide = guides.find((g) => g.slug === 'deadline-calendar');
  assert.deepEqual(page.slice(1), [guide.seoTitle, guide.metaDescription]);
  const xml = renderSitemap([{ id: 'x' }], []);
  assert.equal(xml.split('https://fullyfundedhub.com/guides/deadline-calendar').length - 1, 1);
  for (const slug of ['pakistan', 'hungary', 'turkiye', 'undergraduate']) {
    const from = guides.find((g) => g.slug === slug);
    assert.ok(from.links.some((l) => l.slug === 'deadline-calendar'), `${slug} -> deadline-calendar`);
  }
  assert.ok(deadlineCalendarCitation.includes('https://fullyfundedhub.com/guides/deadline-calendar'));
  assert.equal(guidePath('deadline-calendar'), '/guides/deadline-calendar');
});

test('prerendered table carries every row, source and checked date, escaped', () => {
  const html = renderDeadlineCalendar(now);
  for (const r of deadlineCalendarRows) {
    assert.ok(html.includes(r.deadlineLabel.replace(/&/g, '&amp;')), r.id);
    assert.ok(html.includes('href="' + r.source.url + '"'), r.id);
    assert.ok(html.includes('Checked ' + r.checked), r.id);
    assert.ok(html.includes('href="' + guidePath(r.guide) + '"'), r.id);
  }
  assert.match(html, /Date unconfirmed/);
  assert.match(html, /Closed/);
  assert.ok(!html.includes('<script'));
});
