import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSeoExecutionPlan } from '../scripts/seo-execution-plan.mjs';
const sha = 'a'.repeat(40);
const approved = { accepted: [{ id:'canonical:/test', url:'https://fullyfundedhub.com/test', reviewer:'owner', action:'manual_review_required', proposedTag:'<link rel="canonical" href="https://fullyfundedhub.com/test">' }] };
test('produces plan without applying changes', () => { const p=buildSeoExecutionPlan(approved,{baseCommit:sha}); assert.equal(p.steps.length,1); assert.equal(p.changesApplied,0); });
test('requires pinned commit and rejects tampering', () => { assert.throws(()=>buildSeoExecutionPlan(approved,{})); assert.throws(()=>buildSeoExecutionPlan({accepted:[{...approved.accepted[0],proposedTag:'bad'}]},{baseCommit:sha})); });
