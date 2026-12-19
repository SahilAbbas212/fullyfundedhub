import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyCanonicalFixes } from '../scripts/seo-postfix-verification.mjs';
const entry = { id: 'canonical:/blog/example', url: 'https://fullyfundedhub.com/blog/example', action: 'manual_review_required' };
test('verifies exact canonical tag on live HTML', async () => {
 const result = await verifyCanonicalFixes([entry], { fetchPage: async url => ({ ok: true, url, text: async () => '<html><head><link rel="canonical" href="https://fullyfundedhub.com/blog/example"></head></html>' }) });
 assert.equal(result.verified, 1);
 assert.equal(result.changesApplied, 0);
});
test('flags missing canonical', async () => {
 const result = await verifyCanonicalFixes([entry], { fetchPage: async url => ({ ok: true, url, text: async () => '<head><title>Test</title></head>' }) });
 assert.equal(result.results[0].status, 'needs_review');
});
test('refuses unapproved and foreign URLs before fetch', async () => {
 const result = await verifyCanonicalFixes([{...entry, action:'apply_now'}, {...entry, url:'https://example.com/'}], { fetchPage: () => { throw Error('must not fetch'); } });
 assert.deepEqual(result.results.map(x => x.status), ['not_authorized', 'not_authorized']);
});
