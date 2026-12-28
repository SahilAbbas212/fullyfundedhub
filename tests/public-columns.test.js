import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  OPPORTUNITY_PUBLIC_COLUMNS, OPPORTUNITY_CARD_COLUMNS,
  OPPORTUNITY_DETAIL_COLUMNS, OPPORTUNITY_DOCUMENT_COLUMNS,
  OPPORTUNITY_ADMIN_COLUMNS, BLOG_PUBLIC_COLUMNS,
} from '../src/lib/public-columns.js';

const split = (s) => s.split(',').map((c) => c.trim()).filter(Boolean);

test('public opportunity column sets never request raw_notes or *', () => {
  for (const cols of [OPPORTUNITY_CARD_COLUMNS, OPPORTUNITY_DETAIL_COLUMNS,
    OPPORTUNITY_DOCUMENT_COLUMNS, OPPORTUNITY_ADMIN_COLUMNS, BLOG_PUBLIC_COLUMNS]) {
    assert.ok(!split(cols).includes('raw_notes'), cols);
    assert.ok(!cols.includes('*'), cols);
  }
  assert.ok(!OPPORTUNITY_PUBLIC_COLUMNS.includes('raw_notes'));
  // status must stay granted: public queries filter on it and Postgres
  // requires SELECT privilege for WHERE/ORDER BY columns.
  assert.ok(OPPORTUNITY_PUBLIC_COLUMNS.includes('status'));
  for (const cols of [OPPORTUNITY_CARD_COLUMNS, OPPORTUNITY_DETAIL_COLUMNS,
    OPPORTUNITY_DOCUMENT_COLUMNS, OPPORTUNITY_ADMIN_COLUMNS]) {
    for (const col of split(cols)) {
      assert.ok(OPPORTUNITY_PUBLIC_COLUMNS.includes(col), `${col} not in public grant list`);
    }
  }
});

test('migration grants exactly the public columns and gates raw_notes RPC on is_admin()', () => {
  const sql = readFileSync(new URL('../docs/raw-notes-column-privileges.sql', import.meta.url), 'utf8');
  const grant = sql.match(/grant select \(([^)]+)\)\s+on table public\.opportunities to anon, authenticated;/);
  assert.ok(grant, 'column grant not found');
  assert.deepEqual(split(grant[1].replace(/\s+/g, ' ')).sort(),
    [...OPPORTUNITY_PUBLIC_COLUMNS].sort());
  assert.match(sql, /revoke select on table public\.opportunities from public, anon, authenticated;/);
  assert.ok(!/grant select[^;]*\braw_notes\b/.test(sql), 'raw_notes column must never be granted');
  assert.match(sql, /admin_get_opportunity_raw_notes/);
  assert.match(sql, /security definer/);
  assert.match(sql, /public\.is_admin\(\)/);
  assert.match(sql, /revoke execute on function public\.admin_get_opportunity_raw_notes\(uuid\)\s+from public, anon;/);
  assert.match(sql, /Rollback/);
});

test('no select(*) in public/client/API paths or admin opportunity screens', () => {
  const roots = ['../src/pages/', '../src/hooks/', '../src/components/', '../api/', '../scripts/'];
  const offenders = [];
  const walk = (dir) => {
    for (const entry of readdirSync(new URL(dir, import.meta.url), { withFileTypes: true })) {
      const rel = dir + entry.name;
      if (entry.isDirectory()) { walk(rel + '/'); continue; }
      if (!/\.(js|jsx)$/.test(entry.name) || entry.name.includes('.backup.')) continue;
      // Admin blog/leads/submissions/editorial screens query other tables.
      if (/admin\/(AdminBlog|AdminLeads|AdminSubmissions|Editorial)/.test(rel)) continue;
      const text = readFileSync(new URL(rel, import.meta.url), 'utf8');
      if (/\.select\(\s*['"`]\*['"`]\s*\)/.test(text)) offenders.push(rel);
      if (/\.select\('[^']*raw_notes/.test(text)) offenders.push(rel + ' (raw_notes)');
    }
  };
  roots.forEach(walk);
  assert.deepEqual(offenders, []);
});

test('admin form preserves stored raw_notes when the RPC read has not succeeded', () => {
  const form = readFileSync(new URL('../src/pages/admin/AdminOpportunityForm.jsx', import.meta.url), 'utf8');
  assert.match(form, /admin_get_opportunity_raw_notes/);
  assert.match(form, /if \(id && !rawNotesLoaded\) delete payload\.raw_notes;/);
});
