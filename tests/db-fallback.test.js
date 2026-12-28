import test from 'node:test';
import assert from 'node:assert/strict';
import {
  queryWithOptionalColumns, isMissingColumnError, missingOptionalColumns,
} from '../src/lib/optional-columns.js';
import { publishedPagesMaybeSlug, publishedPagesOptional } from '../scripts/reader.js';

const OPTIONAL = ['application_steps', 'benefits', 'slug'];
const BASE = 'id,title,funding_type';

// Simulate a schema missing `missing` columns. The provider reports one
// missing column per error; `reverse` flips which one it names first, and
// `style` alternates Postgres 42703 vs PostgREST PGRST204 messages.
function fakeAttempt(missing, calls, { reverse = false, style = 'pg', throws = false } = {}) {
  return async (columns) => {
    calls.push(columns);
    const requested = columns.split(',');
    const absent = requested.filter((c) => missing.includes(c));
    if (!absent.length) return { data: [{ id: 'row-1' }], error: null };
    const column = reverse ? absent[absent.length - 1] : absent[0];
    const cause = style === 'pg'
      ? { code: '42703', message: `column opportunities.${column} does not exist` }
      : { code: 'PGRST204', message: `Could not find the '${column}' column of 'opportunities' in the schema cache` };
    if (throws) {
      const err = new Error('Catalog unavailable');
      err.code = cause.code;
      err.cause = cause;
      throw err;
    }
    return { data: null, error: cause };
  };
}

const combinations = [
  ['neither slug nor detail columns missing', []],
  ['slug only missing', ['slug']],
  ['detail columns only missing', ['application_steps', 'benefits']],
  ['one detail column missing', ['benefits']],
  ['both slug and detail columns missing', ['slug', 'application_steps', 'benefits']],
];

for (const [name, missing] of combinations) {
  for (const reverse of [false, true]) {
    for (const style of ['pg', 'pgrst']) {
      test(`fallback: ${name} (reverse=${reverse}, ${style})`, async () => {
        const calls = [];
        const { data, error } = await queryWithOptionalColumns({
          columns: BASE, optional: OPTIONAL,
          attempt: fakeAttempt(missing, calls, { reverse, style }),
        });
        assert.equal(error, null);
        assert.deepEqual(data, [{ id: 'row-1' }]);
        // Final attempt requests exactly the columns the schema has, and
        // no stripped column is ever reintroduced.
        const final = calls[calls.length - 1].split(',');
        assert.deepEqual(final, [...BASE.split(','), ...OPTIONAL.filter((c) => !missing.includes(c))]);
        assert.ok(calls.length <= missing.length + 1, calls.join(' | '));
        for (let i = 1; i < calls.length; i += 1) {
          assert.ok(calls[i].split(',').length < calls[i - 1].split(',').length);
        }
      });
    }
  }
}

test('fallback: throwing attempts (readPages style) strip progressively too', async () => {
  const calls = [];
  const { data } = await queryWithOptionalColumns({
    columns: BASE, optional: OPTIONAL,
    attempt: fakeAttempt(['slug', 'benefits'], calls, { throws: true }),
  });
  assert.deepEqual(data, [{ id: 'row-1' }]);
  assert.equal(calls.length, 3);
});

test('fallback: permission and other errors are never retried', async () => {
  for (const error of [
    { code: '42501', message: 'permission denied for table opportunities' },
    { code: 'PGRST301', message: 'JWT expired' },
    new Error('offline'),
  ]) {
    let calls = 0;
    const result = await queryWithOptionalColumns({
      columns: BASE, optional: OPTIONAL,
      attempt: async () => { calls += 1; return { data: null, error }; },
    });
    assert.equal(calls, 1);
    assert.equal(result.error, error);
  }
});

test('fallback: missing required column surfaces instead of looping', async () => {
  const calls = [];
  const { error } = await queryWithOptionalColumns({
    columns: BASE, optional: OPTIONAL,
    attempt: fakeAttempt(['title'], calls),
  });
  assert.equal(error.code, '42703');
  assert.ok(calls.length <= 2, calls.join(' | '));
});

test('missing-column error detection reads message/details/hint and cause', () => {
  assert.equal(isMissingColumnError({ code: '42703', message: 'column x.slug does not exist' }), true);
  assert.equal(isMissingColumnError({ code: '42501', message: 'permission denied' }), false);
  assert.deepEqual(
    missingOptionalColumns({ code: 'PGRST204', message: "Could not find the 'benefits' column" }, OPTIONAL),
    ['benefits'],
  );
  const wrapped = new Error('Catalog unavailable');
  wrapped.cause = { code: '42703', message: 'column opportunities.slug does not exist' };
  assert.deepEqual(missingOptionalColumns(wrapped, OPTIONAL), ['slug']);
});

// Minimal Supabase-chain fake for the build-time reader.
function fakeClient(missing, calls) {
  return {
    from(table) {
      const query = {
        columns: '',
        select(columns) { query.columns = columns; calls.push(`${table}:${columns}`); return query; },
        eq() { return query; },
        order() { return query; },
        range() {
          const absent = query.columns.split(',').filter((c) => missing.includes(c));
          if (absent.length) {
            return Promise.resolve({
              data: null, count: null,
              error: { code: '42703', message: `column ${table}.${absent[0]} does not exist` },
            });
          }
          return Promise.resolve({ data: [{ id: 'a' }], count: 1, error: null });
        },
      };
      return query;
    },
  };
}

test('reader: publishedPagesMaybeSlug survives missing slug column', async () => {
  const calls = [];
  const rows = await publishedPagesMaybeSlug(fakeClient(['slug'], calls), 'opportunities', 'id,title');
  assert.deepEqual(rows, [{ id: 'a' }]);
  assert.deepEqual(calls, ['opportunities:id,title,slug', 'opportunities:id,title']);
});

test('reader: publishedPagesOptional survives slug + detail columns both missing', async () => {
  const calls = [];
  const rows = await publishedPagesOptional(
    fakeClient(['slug', 'benefits', 'application_steps'], calls),
    'opportunities', 'id,title', ['benefits', 'application_steps', 'slug'],
  );
  assert.deepEqual(rows, [{ id: 'a' }]);
  assert.equal(calls[calls.length - 1], 'opportunities:id,title');
});
