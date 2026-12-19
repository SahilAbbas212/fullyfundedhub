import test from 'node:test';
import assert from 'node:assert/strict';
import { auditSeoMetadata } from '../scripts/seo-metadata-audit.mjs';
import { readSeoHead } from '../scripts/seo-head-parser.mjs';
test('extracts description regardless of attribute order',()=>assert.equal(readSeoHead('<head><meta content="Useful scholarships" name="description"></head>').description,'Useful scholarships'));
test('flags duplicate titles and missing descriptions for review',()=>{const a=[{url:'https://fullyfundedhub.com/a',status:200,title:'Same',canonical:'https://fullyfundedhub.com/a',description:'',findings:[]},{url:'https://fullyfundedhub.com/b',status:200,title:'Same',canonical:'https://fullyfundedhub.com/b',description:'ok',findings:[]}];auditSeoMetadata(a);assert.ok(a[0].findings.includes('missing_description'));assert.ok(a.every(p=>p.findings.includes('duplicate_title_review')))});
test('flags canonical mismatch but does not change it',()=>{const a=[{url:'https://fullyfundedhub.com/a',status:200,title:'A',canonical:'https://fullyfundedhub.com/b',description:'ok',findings:[]}];auditSeoMetadata(a);assert.equal(a[0].canonical,'https://fullyfundedhub.com/b');assert.ok(a[0].findings.includes('canonical_mismatch_review'))});
