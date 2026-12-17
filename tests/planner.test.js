import test from 'node:test';
import assert from 'node:assert/strict';
import { assess, reminders } from '../src/lib/planner.js';
import { calendarEvent, deadlineCalendar } from '../src/lib/deadlines.js';
import { drafts } from '../scripts/funding-review.js';

const row = { ...drafts('2026-12-17')[0], id: 'test' };
function before(days) {
  const d = new Date(row.deadline + 'T12:00:00');
  d.setDate(d.getDate() - days);
  return d;
}
test('matches explain degree and destination without guaranteeing admission', () => {
  const result = assess(
    row,
    { degree: row.degree_level, country: row.country },
    before(1),
  );
  assert.deepEqual(result.reasons, ['Degree', 'Destination']);
  assert.equal(result.score, 6);
  assert.equal(assess(row, { degree: 'Other' }, before(1)).mismatch, true);
  assert.equal(assess(row, {}, before(-1)).expired, true);
});
test('alerts include the final day and stop after submission or expiry', () => {
  for (const days of [-1, 0, 1, 14, 15]) {
    assert.equal(
      reminders([row], { test: 'Preparing' }, before(days)).length,
      Number(days >= 0 && days <= 14),
    );
    assert.deepEqual(reminders([row], { test: 'Submitted' }, before(days)), []);
  }
  assert.deepEqual(
    reminders([{ ...row, deadline: null }], { test: 'Preparing' }, before(1)),
    [],
  );
  assert.match(calendarEvent(row, before(2)), /TRIGGER:-P1D/);
  assert.doesNotMatch(calendarEvent(row, before(0)), /VALARM/);
  assert.equal(calendarEvent(row, before(-1)), null);
});

test('a shortlist exports one calendar with distinct future deadlines', () => {
  const entries = drafts('2026-12-17').slice(0, 2).map((item, id) => ({ ...item, id }));
  const calendar = deadlineCalendar([...entries, entries[0]], before(3));
  assert.equal(calendar.match(/BEGIN:VCALENDAR/g).length, 1);
  assert.equal(calendar.match(/BEGIN:VEVENT/g).length, 2);
  assert.equal(calendar.match(/END:VEVENT/g).length, 2);
  assert.equal(deadlineCalendar(entries, before(-1)), null);
  assert.equal(deadlineCalendar([]), null);
});
