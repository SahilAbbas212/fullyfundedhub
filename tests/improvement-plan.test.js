import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSeoImprovementPlan, exportSeoPlanCsv } from '../src/lib/seo/improvement-plan.js';
test('prioritizes relevant site pages, ignores other domains and low evidence',()=>{
 const plan=buildSeoImprovementPlan({type:'Pages',rows:[{name:'https://fullyfundedhub.com/opportunities',clicks:0,impressions:55,position:13.58},{name:'https://other.com/',clicks:0,impressions:900,position:2},{name:'https://fullyfundedhub.com/terms',clicks:0,impressions:100,position:5}]});
 assert.equal(plan.actions.length,1);assert.equal(plan.actions[0].kind,'scholarship directory');
 assert.match(exportSeoPlanCsv(plan),/Needs editorial approval/);
});
test('requires Pages export',()=>assert.throws(()=>buildSeoImprovementPlan({type:'Queries',rows:[]}),/Pages CSV/));
