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
  if (reply === 'failure') return new Response('server error', {status: 500});
  if (reply === 'missing') return new Response('null', {status: 200, headers: {'content-type': 'application/json'}});
  return new Response(JSON.stringify({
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
