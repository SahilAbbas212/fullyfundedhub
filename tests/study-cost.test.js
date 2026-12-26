import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateStudyCost } from '../src/lib/study-cost.js';
const input = { tuition:10000, waiver:100, monthly:500, livingMonths:12, stipend:300, stipendMonths:10, oneTime:600, otherGrant:0 };
test('full tuition is not full funding', () => {
  assert.equal(estimateStudyCost(input).remaining,3600);
  assert.equal(estimateStudyCost(input).gross,16600);
});
test('partial waiver and limited stipend', () => assert.equal(estimateStudyCost({...input,waiver:50}).remaining,8600));
test('surplus is separated from the amount owed', () => {
  const r = estimateStudyCost({...input,otherGrant:5000});
  assert.equal(r.remaining,0); assert.equal(r.surplus,1400);
});
test('zero costs and funding work', () => {
  const r=estimateStudyCost(Object.fromEntries(Object.keys(input).map(k=>[k,0])));
  assert.equal(r.remaining,0);
});
test('invalid and incomplete inputs rejected', () => {
  for(const patch of [{waiver:101},{monthly:-1},{livingMonths:13},{stipendMonths:1.5},{oneTime:''},{tuition:Infinity},{tuition:'invalid'}])
    assert.equal(estimateStudyCost({...input,...patch}),null);
});
