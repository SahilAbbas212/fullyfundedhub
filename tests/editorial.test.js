import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report, seoChecks } from '../scripts/editorial.js';
import { renderSitemap } from '../scripts/sitemap.js';
import sitemap from '../api/sitemap.js';

const today = '2027-02-01';
const url = 'https://example.org/awards';
const row = {
  id: 'a',
  title: 'One',
  organization: 'Example',
  deadline: today,
  application_url: url,
};
const scan = {
  checked: today,
  sources: [{ url, status: 'unchanged' }],
  leads: [url + '/', url + '/b', url + '/b', 'javascript:void(0)'],
};
test('shared provider is not a duplicate and shared portals only trigger review', () => {
  const r = report(
    [
      row,
      { ...row, id: 'b', title: 'Two' },
      { ...row, id: 'c', title: 'ONE!' },
    ],
    scan,
    [],
    today,
  );
  assert.equal(r.stats.duplicates, 1);
  assert.equal(r.stats.discoveries, 1);
  assert.equal(
    r.items.filter((i) => i.kind === 'Shared application').length,
    2,
  );
  assert.equal(r.stats.closing, 3);
  assert.deepEqual(
    r,
    report(
      [
        row,
        { ...row, id: 'b', title: 'Two' },
        { ...row, id: 'c', title: 'ONE!' },
      ],
      scan,
      [],
      today,
    ),
  );
});
test('date boundaries, source changes and incomplete inputs', () => {
  const rows = ['2027-01-31', null, '2027-02-15', '2027-02-16'].map(
    (deadline, id) => ({ ...row, deadline, id }),
  );
  const r = report(
    rows,
    { ...scan, sources: [{ url, status: 'changed', digest: 'new' }] },
    [],
    today,
  );
  assert.equal(r.stats.expired, 1);
  assert.equal(r.stats.closing, 1);
  assert.equal(r.items.filter((i) => i.kind === 'Unknown deadline').length, 1);
  assert.equal(r.items.filter((i) => i.kind === 'Source changed').length, 4);
  assert.throws(() => report([], scan, [], today));
  assert.throws(() => report(rows, scan, [], '2027-02-02'));
});
test('SEO checks flag missing and unexpected entries and indexing blocks', () => {
  const state = {
    xml: renderSitemap([row], []),
    robots: 'Sitemap: https://fullyfundedhub.com/sitemap.xml',
    home: '<title>Home</title><meta name="description">',
  };
  assert.deepEqual(seoChecks([row], [], state), []);
  assert.equal(
    seoChecks([{ id: 'b' }], [], { ...state, home: 'noindex' }).length,
    5,
  );
});
test('runtime sitemap uses published filters and fails closed on missing configuration', async () => {
  const response = {
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(s) {
      this.code = s;
      return this;
    },
    end(body) {
      this.body = body;
    },
  };
  const env = process.env,
    original = global.fetch;
  try {
    process.env = {
      ...env,
      VITE_SUPABASE_URL: 'https://example.org',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
    };
    const calls = [];
    global.fetch = async (input) => {
      const u = new URL(input);
      calls.push(u);
      return new Response('[{"id":"a"}]', {
        headers: {
          'content-range': '0-0/1',
          'content-type': 'application/json',
        },
      });
    };
    await sitemap({ method: 'GET' }, response);
    assert.equal(response.code, 200);
    assert.match(response.body, /opportunities\/a/);
    assert.match(response.body, /blog\/a/);
    assert.ok(
      calls.some((u) => u.searchParams.get('status') === 'eq.published'),
    );
    assert.ok(calls.some((u) => u.searchParams.get('published') === 'eq.true'));
    delete process.env.VITE_SUPABASE_URL;
    await sitemap({ method: 'GET' }, response);
    assert.equal(response.code, 503);
    await sitemap({ method: 'POST' }, response);
    assert.equal(response.code, 405);
  } finally {
    process.env = env;
    global.fetch = original;
  }
});
