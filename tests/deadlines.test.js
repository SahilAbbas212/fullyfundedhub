import test from 'node:test';
import assert from 'node:assert/strict';
import { applicationLink, calendarEvent, inWindow } from '../src/lib/deadlines.js';

const now = new Date(2026, 11, 28, 12);
test('deadline windows include today and roll across the year boundary', () => {
  assert(inWindow('2026-12-28', '7', now));
  assert(inWindow('2027-01-03', '7', now));
  assert(!inWindow('2027-01-04', '7', now));
  assert(inWindow('2027-01-04', '30', now));
  assert(!inWindow('2026-12-27', '30', now));
  assert(inWindow(null, 'rolling', now));
  assert(!inWindow(null, '7', now));
});

test('only absolute HTTP(S) links without embedded credentials are accepted', () => {
  for (const raw of ['/apply', '//example.org', 'javascript:void(0)', 'https://user@example.org', 'https://', null]) {
    assert.equal(applicationLink(raw), null);
  }
  assert.equal(applicationLink('https://example.org/apply').hostname, 'example.org');
});

test('calendar entries preserve calendar dates and fold UTF-8 lines safely', () => {
  const title = '📆'.repeat(30) + ',;\r\nEND:VEVENT';
  const value = calendarEvent({ id: 'x', title, deadline: '2027-01-01' }, now);
  assert(value.includes('DTSTART;VALUE=DATE:20270101\r\n'));
  assert.equal(value.split('\r\nEND:VEVENT').length, 2);
  for (const line of value.split('\r\n')) assert(Buffer.byteLength(line) <= 75);
  assert(value.replace(/\r\n /g, '').includes('\\,\\; END:VEVENT'));
});

test('past, impossible and absent deadlines do not generate calendar files', () => {
  for (const deadline of ['2026-01-01', '2027-02-29', null]) {
    assert.equal(calendarEvent({ id: 'x', title: '', deadline }, now), null);
  }
});
