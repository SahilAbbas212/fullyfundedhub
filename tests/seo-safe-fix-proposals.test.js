import test from 'node:test';
import assert from 'node:assert/strict';
import { proposeSeoFixes } from '../scripts/seo-safe-fix-proposals.mjs';
test('generates review-only canonical suggestion for trusted URL', () => {
 const items = proposeSeoFixes([{url:'https://fullyfundedhub.com/blog/example',findings:['missing_canonical']}]);
 assert.equal(items.length,1);
 assert.equal(items[0].status,'needs_approval');
 assert.match(items[0].proposedTag,/rel="canonical"/);
});
test('rejects foreign and parameterized canonical proposals', () => {
 assert.deepEqual(proposeSeoFixes([{url:'https://example.com/',findings:['missing_canonical']},{url:'https://fullyfundedhub.com/?q=1',findings:['missing_canonical']}]),[]);
});
