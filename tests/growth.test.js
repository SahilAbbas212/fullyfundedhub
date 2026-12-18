import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pages } from '../scripts/pages.js';
import { documentHtml } from '../scripts/document.js';
import { guides } from '../src/content/guides.js';
import { adSetup, pageGroup } from '../src/lib/commerce.js';
import { renderSitemap } from '../scripts/sitemap.js';
import measure from '../api/measure.js';
const shell = fs.readFileSync('index.html', 'utf8');
test('all public guide paths have unique metadata and resolve in the sitemap', () => {
  const map = renderSitemap([{ id: 'public' }], []);
  for (const n of [0, 1, 2])
    assert.equal(new Set(pages.map((p) => p[n])).size, pages.length);
  for (const [path, title, description] of pages) {
    const html = documentHtml(shell, { path, title, description });
    assert.equal(html.match(/rel="canonical"/g).length, 1);
    assert.ok(map.includes('https://fullyfundedhub.com' + path + '</loc>'));
  }
  for (const page of guides) {
    assert.ok(guides.some((g) => g.slug === page.related && g !== page));
    assert.equal(new URL(page.source).protocol, 'https:');
  }
});
test('article references cover all 26 guides and have valid related links', () => {
  const tips = JSON.parse(fs.readFileSync('src/content/reading.json'));
  assert.equal(Object.keys(tips).length, 26);
  for (const [id, t] of Object.entries(tips)) {
    assert.ok(tips[t.related] && id !== t.related);
    assert.ok(guides.some((g) => g.slug === t.guide));
    assert.ok(t.body.length > 90);
  }
});
test('document metadata escapes HTML, script termination and replacement patterns', () => {
  const title = '</title><script>alert(1)</script>"$&';
  const out = documentHtml(shell, {
    path: '/blog/test',
    title,
    description: title,
    graph: { headline: title },
  });
  assert.ok(!out.includes('<script>alert'));
  assert.equal(
    JSON.parse(out.match(/id="page-jsonld"[^>]*>(.*?)<\/script>/)[1]).headline,
    title,
  );
  assert.match(documentHtml(shell, { title: 'Private' }), /noindex/);
});
test('advertising defaults to locked even with a malformed or incomplete environment', () => {
  const testEnv = {
    VITE_ADSENSE_PUBLISHER: 'ca-pub-' + '0'.repeat(16),
    VITE_ADSENSE_SLOT: '0'.repeat(10),
  };
  assert.equal(adSetup({}), null);
  assert.equal(adSetup(testEnv), null);
  assert.equal(
    adSetup({
      ...testEnv,
      VITE_ADS_APPROVED: 'true',
      VITE_ADSENSE_SLOT: 'invalid',
    }),
    null,
  );
  assert.ok(adSetup({ ...testEnv, VITE_ADS_APPROVED: 'true' }));
});
test('measurement is off by default and excludes sensitive routes and query strings', () => {
  for (const route of [
    '/planner',
    '/dashboard',
    '/login',
    '/admin/editorial',
    '/opportunities?q=secret',
  ])
    assert.equal(pageGroup(route), null);
  assert.equal(pageGroup('/guides/computing'), 'guides');
  const res = {
    status(code) {
      this.code = code;
      return this;
    },
    setHeader() {},
    end() {},
  };
  const req = {
    method: 'POST',
    headers: { origin: 'https://fullyfundedhub.com' },
    body: 'article',
  };
  const saved = process.env.MEASUREMENT_ENABLED;
  try {
    delete process.env.MEASUREMENT_ENABLED;
    measure(req, res);
    assert.equal(res.code, 404);
    process.env.MEASUREMENT_ENABLED = 'true';
    measure({ ...req, body: 'email@example.invalid' }, res);
    assert.equal(res.code, 400);
    measure({ ...req, headers: { ...req.headers, 'sec-gpc': '1' } }, res);
    assert.equal(res.code, 403);
    measure(req, res);
    assert.equal(res.code, 204);
  } finally {
    if (saved === undefined) delete process.env.MEASUREMENT_ENABLED;
    else process.env.MEASUREMENT_ENABLED = saved;
  }
});

test('campus-specific titles survive the same internship description',async()=>{
 const {opportunitySummary}=await import('../src/lib/description.js');
 const example={description:'Status: Open',country:'Japan'};
 const a=opportunitySummary({...example,title:'Host A'});
 const b=opportunitySummary({...example,title:'Host B'});
 assert.notEqual(a,b);
 assert.doesNotMatch(a,/Status: Open/);
})
