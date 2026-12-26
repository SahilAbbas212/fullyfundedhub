import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const db = new PGlite();
const exec = (s) => db.exec(s);
const read = async (s) => (await db.query(s)).rows[0];
await exec(`
create role anon;create role authenticated;create role service_role;
create schema auth;
create function auth.uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;
create function public.is_admin() returns boolean language sql as $$select current_setting('test.admin',true)='yes'$$;
create table public.opportunities(id uuid primary key default gen_random_uuid(),title text not null,organization text,country text,degree_level text,field_of_study text,opportunity_type text,funding_type text,funding_amount text,eligibility_criteria text[],application_url text,deadline date,deadline_note text,description text,status text,is_featured boolean);
insert into opportunities(title,status) values('existing','inactive');
`);
for (const path of ['../editorial/queue.sql', 'migration.sql', 'schedule-v2.sql'])
  await exec(readFileSync(new URL(path, import.meta.url), 'utf8'));
await exec(`insert into editorial_runs values(1,now(),'{}','[]');
insert into editorial_queue(fingerprint,evidence,opened,latest)
select i::text,jsonb_build_object('kind','Discovery','url','https://example.org/'||i),1,1 from generate_series(1,2) i;
insert into ffh_verify.keys values(sha256(convert_to(repeat('x',50),'UTF8')));
set role authenticated;`);
for (const cmd of [
  'select verification_report()',
  'select verification_control(true,5)',
  'select * from ffh_verify.events',
  'select verification_snapshot()',
])
  await assert.rejects(exec(cmd));
await exec('reset role;set role anon');
await assert.rejects(exec('select verification_snapshot()'));
await exec(
  `select set_config('request.headers',jsonb_build_object('x-verification-token',repeat('x',50))::text,false)`,
);
const snap = async () => (await read('select verification_snapshot() s')).s;
const first = await snap();
const rows = [1, 2].map((i) => ({
  finding: i,
  url: 'https://example.org/' + i,
  state: 'verified',
  digest: 'a'.repeat(64),
  evidence: {
    pins: {
      ['https://example.org/' + i]: 'a'.repeat(64),
      ['https://example.org/apply/' + i]: 'b'.repeat(64),
    },
  },
  title: 'Fixture ' + i,
  description: 'Local only',
  facts: {
    ...Object.fromEntries(
      'award provider country programs tuition housing stipend exclusions eligibility nationalities pakistan fees english'
        .split(' ')
        .map((k) => [k, 'local fixture']),
    ),
    degree: 'Undergraduate',
    funding: 'Partial funding',
    application: 'https://example.org/apply/' + i,
    status: 'Applications open',
    opens: '2020-01-01T00:00:00Z',
    closes: '2099-01-01T00:00:00Z',
  },
}));
const record = async (id, s, r = rows, enabled = true) =>
  (
    await db.query('select verification_record($1,$2,$3,$4) ids', [
      id,
      JSON.stringify(s),
      JSON.stringify(r),
      enabled,
    ])
  ).rows[0].ids;
assert.deepEqual(await record(1, first), []);
await exec('reset role');
assert.equal(
  (
    await read(
      "select count(*) n from ffh_verify.events where outcome='pending'",
    )
  ).n,
  2,
);
for (const { url, description, title, facts, evidence } of rows)
  await db.query(
    "insert into ffh_verify.allowed values($1,$2,now()+interval '1 day')",
    [url, JSON.stringify({ description, title, facts, evidence })],
  );
await exec('set role anon');
assert.deepEqual(await record(2, first), []);
await exec(
  "reset role;set test.admin='yes';set role authenticated;select verification_control(true,1)",
);
await assert.rejects(exec('select verification_control(true,3)'));
// Test both scheduled PKT boundaries before substituting a fixed clock.
await exec('reset role');
for (const [instant, valid] of [
  ['2026-12-23 03:59Z', false],
  ['2026-12-23 04:00Z', true],
  ['2026-12-23 18:59Z', true],
  ['2026-12-24 04:00Z', false],
  ['2026-12-26 03:59Z', false],
  ['2026-12-26 04:00Z', true],
  ['2026-12-26 18:59Z', true],
  ['2026-12-26 19:00Z', false],
]) {
  assert.equal(
    (await read(`select ffh_verify.slot_at('${instant}') is not null ok`)).ok,
    valid,
  );
}
await exec(
  `create or replace function ffh_verify.slot_at(instant timestamptz) returns date language sql as $$select date '2026-12-26'$$;set role anon`,
);
assert.deepEqual(await record(3, first, rows, false), []);
await assert.rejects(record(4, first, [rows[0], rows[0]]));
assert.deepEqual(await snap(), first);
const ids = await record(5, first);
assert.equal(ids.length, 1);
assert.deepEqual(await record(5, first), ids);
await assert.rejects(record(6, first));
await assert.rejects(record(7, await snap()), /weekly_release/);
await assert.rejects(record(8, first, rows, false), /Stale/);
assert.equal((await snap()).leads[0].published, true);
await exec(
  `reset role;create or replace function ffh_verify.slot_at(instant timestamptz) returns date language sql as $$select date '2027-01-02'$$;set role anon`,
);
assert.deepEqual(await record(9, await snap()), []);
await exec('reset role;select verification_control(false,1)');
assert.equal(
  (await read("select count(*) n from opportunities where status='published'"))
    .n,
  1,
);
assert.equal(
  (
    await read(
      "select count(*) n from opportunities where status='inactive' and title='existing'",
    )
  ).n,
  1,
);
assert.equal(
  (await read('select verification_report() r')).r.controls.enabled,
  false,
);
console.log(
  'PASS local permissions, pins, switches, limits, rollback, replay, stale snapshot, preservation',
);
await db.close();
