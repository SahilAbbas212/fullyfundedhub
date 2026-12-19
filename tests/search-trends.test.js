import test from 'node:test';
import assert from 'node:assert/strict';
import { compareSearchPeriods } from '../src/lib/seo/search-trends.js';
const entry = (name, clicks, impressions) => ({name, clicks, impressions, position: 10});
test('detects decline and newly visible keywords', () => {
 const result = compareSearchPeriods({type:'Queries',rows:[entry('scholarship',10,100)]},{type:'Queries',rows:[entry('scholarship',5,110),entry('new',1,20)]});
 assert.equal(result.deltaClicks,-4);
 assert.equal(result.changes.find(x=>x.name==='scholarship').category,'CTR review');
 assert.equal(result.changes.find(x=>x.name==='new').category,'new visibility');
});
test('rejects incomparable report types', () => {
 assert.throws(()=>compareSearchPeriods({type:'Pages',rows:[]},{type:'Queries',rows:[]}),/matching/);
});
