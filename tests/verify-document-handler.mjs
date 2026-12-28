import assert from 'node:assert/strict';
import handler from '../api/document.js';

process.env.VITE_SUPABASE_URL = 'https://example.invalid';
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture';
const seen = [];
let reply = 'published';
globalThis.fetch = async (input) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  seen.push(url);
  assert.equal(url.hostname, 'example.invalid');
  if (reply === 'opportunity') return new Response(JSON.stringify({
    id: '11111111-1111-1111-1111-111111111111',
    title: 'Fixture scholarship', country: 'Example', organization: 'Example university',
    deadline: '2027-08-15', funding_type: 'Full', funding_amount: 'Full tuition — fees only',
    description: 'Published opportunity overview.', eligibility_criteria: ['Eligible applicants'],
    benefits: ['Tuition covered'], application_steps: ['Apply online'],
    application_url: 'https://example.edu/apply',
  }), {status: 200, headers: {'content-type': 'application/json'}});
  if (reply === 'failure') return new Response('server error', {status: 500});
  if (reply === 'missing') return new Response('null', {status: 200, headers: {'content-type': 'application/json'}});
  return new Response(JSON.stringify({
    id: '11111111-1111-1111-1111-111111111111',
    ...(reply === 'slugged' ? {slug: 'fixture-article'} : {}),
    title: 'Fixture article',
    excerpt: 'A published example.',
    content: '# Fixture article\n\n## Eligibility\nCheck the official notice.\n\n<script>alert(1)</script>',
    created_at: '2026-01-01T00:00:00Z',
  }), {status: 200, headers: {'content-type': 'application/json'}});
};

const request = {method: 'GET', query: {section: 'blog', id: '11111111-1111-1111-1111-111111111111'}};
function response() {
  return {
    headers: {}, code: 200, body: '',
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    end(body) { this.body = body || ''; return this; },
  };
}

let res = response();
await handler(request, res);
assert.equal(res.code, 200);
assert.match(res.body, /<h2>Eligibility<\/h2>/);
assert.match(res.body, /Check the official notice/);
assert.doesNotMatch(res.body, /<script>alert\(1\)<\/script>/);
assert.equal(seen[0].searchParams.get('published'), 'eq.true');
assert.equal(seen[0].searchParams.get('id'), 'eq.' + request.query.id);

reply = 'opportunity';
const opportunityRequest = {method: 'GET', query: {...request.query, section: 'opportunities'}};
res = response();
await handler(opportunityRequest, res);
assert.equal(res.code, 200);
assert.match(res.body, /Published opportunity overview/);
assert.match(res.body, /Eligible applicants/);
assert.match(res.body, /href="https:\/\/example.edu\/apply"/);
assert.equal(seen[1].searchParams.get('status'), 'eq.published');
assert.doesNotMatch(seen[1].searchParams.get('select'), /raw_notes/);

// UUID request for a slugged row: single-hop 301 to the slug URL.
reply = 'slugged';
res = response();
await handler(request, res);
assert.equal(res.code, 301);
assert.equal(res.headers.Location, '/blog/fixture-article');

reply = 'missing';
res = response();
await handler(request, res);
assert.equal(res.code, 404);
assert.equal(res.headers['X-Robots-Tag'], 'noindex');

reply = 'failure';
res = response();
await handler(request, res);
assert.equal(res.code, 503);
assert.equal(res.headers['Retry-After'], '120');
console.log('Article handler output, publication filter and failure behavior verified.');
