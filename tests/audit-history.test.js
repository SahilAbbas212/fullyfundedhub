import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeAudit, readAuditHistory, saveAuditSnapshot, compareAuditSnapshots } from '../src/lib/seo/audit-history.js';
test('summarizes findings and compares two snapshots', () => {
  const first = summarizeAudit({queue:[{severity:'high'},{severity:'low'}],pagesScanned:10,date:'2026-12-18T00:00:00.000Z'});
  const second = summarizeAudit({queue:[{severity:'high'}],pagesScanned:12,date:'2026-12-19T00:00:00.000Z'});
  assert.deepEqual(compareAuditSnapshots(second,first),{total:-1,critical:0,high:0,pagesScanned:2});
});
test('history is bounded and invalid stored JSON is ignored', () => {
  const memory = new Map();
  const storage = {getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
  assert.deepEqual(readAuditHistory(storage),[]);
  for(let i=0;i<25;i++) saveAuditSnapshot(storage,{date:String(i),total:i});
  assert.equal(readAuditHistory(storage).length,20);
  assert.equal(readAuditHistory(storage)[0].total,24);
  memory.set('fullyfundedhub:seo-audit-history:v1','bad json');
  assert.deepEqual(readAuditHistory(storage),[]);
});
