import test from 'node:test';
import assert from 'node:assert/strict';
import { weightedGpa, proportionalGpa } from '../src/lib/gpa.js';
const rows = [{credits:3,points:4},{credits:3,points:3.5},{credits:2,points:3}];
test('credit-weighted GPA uses all GPA hours', () => assert.deepEqual(weightedGpa(rows,4), {gpa:3.5625,credits:8,quality:28.5}));
test('zero grade is included and semester totals can be weighted', () => assert.equal(weightedGpa([{credits:4,points:0},{credits:12,points:4}],4).gpa,3));
test('supports fractional GPA credits and other scales', () => assert.equal(weightedGpa([{credits:1.5,points:8},{credits:2.5,points:6}],10).gpa,6.75));
test('refuses incomplete, negative, invalid and off-scale data', () => {
  for (const row of [{credits:'',points:3},{credits:0,points:4},{credits:3,points:''},{credits:3,points:5},{credits:3,points:-1},{credits:Infinity,points:3}])
    assert.equal(weightedGpa([row],4),null);
  assert.equal(weightedGpa([],4),null);
  assert.equal(weightedGpa(rows,0),null);
});
test('proportional comparison is bounded and handles zero', () => {
  assert.equal(proportionalGpa(3.5,4,10),8.75);
  assert.equal(proportionalGpa(0,4,10),0);
  assert.equal(proportionalGpa(4,4,10),10);
  for(const args of [['',4,10],[5,4,10],[-1,4,10],[3,0,10],[3,4,0],[3,4,Infinity]])
    assert.equal(proportionalGpa(...args),null);
});
