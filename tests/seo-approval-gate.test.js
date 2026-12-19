import test from 'node:test';
import assert from 'node:assert/strict';
import { proposeSeoFixes } from '../scripts/seo-safe-fix-proposals.mjs';
import { validateSeoApprovals } from '../scripts/seo-approval-gate.mjs';
test('explicit reviewed proposal is validated but not applied', () => {
 const p = proposeSeoFixes([{url:'https://fullyfundedhub.com/blog/test',findings:['missing_canonical']}]);
 const result = validateSeoApprovals(p,[{id:p[0].id,approved:true,reviewer:'site-owner'}]);
 assert.equal(result.accepted.length,1);
 assert.equal(result.applied,0);
});
test('unapproved and tampered proposals cannot pass', () => {
 const p = proposeSeoFixes([{url:'https://fullyfundedhub.com/blog/test',findings:['missing_canonical']}]);
 assert.equal(validateSeoApprovals(p,[{id:p[0].id,approved:false,reviewer:'owner'}]).accepted.length,0);
 const changed = [{...p[0],proposedTag:'<script>alert(1)</script>'}];
 assert.equal(validateSeoApprovals(changed,[{id:p[0].id,approved:true,reviewer:'owner'}]).accepted.length,0);
});
