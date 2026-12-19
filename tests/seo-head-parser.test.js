import test from 'node:test';
import assert from 'node:assert/strict';
import { readSeoHead } from '../scripts/seo-head-parser.mjs';
test('detects canonical with reversed attribute order',()=>assert.equal(readSeoHead('<head><link href="https://fullyfundedhub.com/a" rel="canonical"></head>').canonical,'https://fullyfundedhub.com/a'));
test('does not mistake body tags for SEO metadata',()=>assert.equal(readSeoHead('<body><title>fake</title><link rel="canonical" href="/fake"></body>').canonical,''));
test('detects duplicate canonical and noindex with reordered attributes',()=>{const p=readSeoHead('<head><link href="/a" rel="canonical"><link rel="canonical" href="/b"><meta content="noindex,follow" name="robots"></head>');assert.equal(p.canonicalCount,2);assert.match(p.robots,/noindex/)});
