import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSeoRollbackChecklist } from '../scripts/seo-rollback-readiness.mjs';
const plan={baseCommit:'a'.repeat(40),steps:[{url:'https://fullyfundedhub.com/test'}]};
test('provides rollback steps without executing rollback',()=>{const r=buildSeoRollbackChecklist(plan,{deployedCommit:'b'.repeat(40),deploymentUrl:'https://fullyfundedhub.com/'});assert.equal(r.rollbackExecuted,false);assert.equal(r.expectedAffectedPages.length,1)});
test('rejects untrusted deployment',()=>assert.throws(()=>buildSeoRollbackChecklist(plan,{deployedCommit:'b'.repeat(40),deploymentUrl:'https://attacker.example/'})));
