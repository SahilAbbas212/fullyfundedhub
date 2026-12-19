import test from 'node:test';
import assert from 'node:assert/strict';
import { auditTechnical } from '../src/lib/seo/technical-audit.js';
const good = { sitemap: '<urlset><url><loc>https://fullyfundedhub.com/</loc></url></urlset>', robots: 'User-agent: *\nAllow: /\nSitemap: https://fullyfundedhub.com/sitemap.xml', homepage: '<html><head><title>FullyFundedHub</title><meta name="description" content="Scholarships"><link rel="canonical" href="https://fullyfundedhub.com/"><script type="application/ld+json">{}</script></head></html>' };
test('reports healthy baseline without false positives', () => assert.deepEqual(auditTechnical(good).findings, []));
test('flags sitemap duplicates', () => assert.ok(auditTechnical({ ...good, sitemap: good.sitemap.replace('</urlset>', '<url><loc>https://fullyfundedhub.com/</loc></url></urlset>') }).findings.some(f => f.code === 'sitemap_duplicates')));
test('flags indexing restrictions', () => assert.ok(auditTechnical({ ...good, headers: { 'x-robots-tag': 'noindex' } }).findings.some(f => f.code === 'header_noindex')));
test('flags blocked crawling', () => assert.ok(auditTechnical({ ...good, robots: 'User-agent: *\nDisallow: /' }).findings.some(f => f.code === 'robots_block')));
test('reports missing canonical as recommendation, not automatic fix', () => assert.ok(auditTechnical({ ...good, homepage: '<title>Home</title>' }).findings.some(f => f.code === 'homepage_canonical')));
