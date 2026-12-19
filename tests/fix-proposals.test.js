import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSeoFixProposals, exportSeoFixProposalsCsv } from '../src/lib/seo/fix-proposals.js';
test('creates review-only proposals without applying changes', () => {
 const proposals = buildSeoFixProposals([{code:'page_noindex',severity:'high',url:'/test',message:'Noindex detected'}]);
 assert.equal(proposals[0].requiresApproval,true);
 assert.equal(proposals[0].status,'proposed');
 assert.equal(proposals[0].mode,'review');
});
test('escapes spreadsheet formula injection in CSV exports', () => {
 const csv = exportSeoFixProposalsCsv(buildSeoFixProposals([{code:'unknown',page:'=HYPERLINK(1)',message:'+danger',recommendation:'@unsafe'}]));
 assert.match(csv, /"'=HYPERLINK/);
 assert.ok(csv.includes(String.raw`"'+danger"`));
});
