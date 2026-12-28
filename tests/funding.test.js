import test from 'node:test';
import assert from 'node:assert/strict';
import {awards,drafts,sql,digest,duplicate} from '../scripts/funding-review.js';

const day='2026-12-17';
test('distinct awards have dated evidence, separate applications and explicit benefits',()=>{
  assert.equal(new Set(awards.map(a=>a.provider+a.award)).size,awards.length);
  for(const a of awards) {
    assert(a.sources.length && a.deadline>a.verified_on);
    for(const url of [a.application_url,...a.sources]) assert.equal(new URL(url).protocol,'https:');
    for(const value of [a.fees,a.english,a.pakistan,...Object.values(a.coverage)]) assert(value.trim());
  }
});
test('holds excluded, shared Bristol form consolidated, only boarding package in full category',()=>{
  const rows=drafts(day);
  assert.equal(rows.length,26);
  assert.equal(rows.filter(r=>r.organization==='University of Bristol').length,1);
  for(const r of rows) {
    assert.equal(r.status,'draft');
    assert.equal(r.funding_type,r.title.includes('Islamic Boarding')?'Full':'Partial');
    assert(!awards.some(a=>a.hold && r.description.includes(a.award+' · ')));
  }
});
test('stale, unauthorized and destructive imports blocked',()=>{
  assert.throws(()=>drafts('2026-12-24'));
  assert.throws(()=>sql(day,'yes'));
  assert.match(sql(day),/ROLLBACK;$/);
  assert.match(sql(day,digest),/COMMIT;$/);
  assert.doesNotMatch(sql(day),/\b(DELETE FROM|ALTER TABLE|TRUNCATE|DROP TABLE|UPDATE public)\b/i);
});
import {matches,fundingLabel} from '../src/lib/catalog.js';
test('distinguish awards sharing university and application form',()=>{
  const [a,b]=drafts(day).filter(r=>r.organization==='American University in Bulgaria');
  assert.equal(a.application_url,b.application_url);
  assert(!duplicate(a,b));
  assert(duplicate(a,{...a,title:'AUBG Distinguished Scholarship 2027'}));
  assert(duplicate(a,{...a,title:'AUBG Distinguished Scholarship'}));
  assert(!duplicate(a,{...a,title:'AUBG Distinguished Scholarship 2026'}));
  assert(!duplicate(a,{...b,organization:'Another institution'}));
});
test('coverage filters distinguish tuition and need from full packages',()=>{
  const rows=drafts(day);
  for (const label of ['Full tuition','Need-based financial aid']) {
    const item=rows.find(r=>fundingLabel(r)===label);
    assert(item && matches(item,{funding_type:label},''));
    assert(!matches(item,{funding_type:'Full'},''));
  }
  assert.equal(fundingLabel({funding_type:'Full'}),'Funding unverified');
  assert.equal(fundingLabel({funding_type:'Partial'}),'Funding unverified');
});

import {readFileSync} from 'node:fs';
import {preflight} from '../scripts/funding-review.js';
test('owner duplicate report is read-only and matches the pinned batch',()=>{
  const report=preflight(day);
  assert.equal(readFileSync(new URL('../scripts/review-duplicates.sql',import.meta.url),'utf8').trim(),report);
  assert.match(report,/^BEGIN READ ONLY;/);
  assert.match(report,/ROLLBACK;$/);
  assert.doesNotMatch(report,/\b(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP|GRANT|REVOKE)\b/i);
});
