import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPublicPage, sitemapUrls, crawlPublicPages } from '../src/lib/seo/public-page-crawler.js';
test('only scans same-origin clean sitemap URLs', () => {
 const xml = '<urlset><loc>https://fullyfundedhub.com/</loc><loc>https://evil.example/</loc><loc>https://fullyfundedhub.com/blog/a</loc><loc>https://fullyfundedhub.com/</loc></urlset>';
 assert.deepEqual(sitemapUrls(xml), ['https://fullyfundedhub.com/','https://fullyfundedhub.com/blog/a']);
});
test('flags missing metadata and indexing directives', () => {
 const issues = inspectPublicPage({url:'https://fullyfundedhub.com/a',status:200,html:'<html><meta name="robots" content="noindex"></html>'});
 assert.ok(issues.some(i=>i.code==='page_title'));
 assert.ok(issues.some(i=>i.code==='page_noindex'));
});
test('bounded crawl collects HTTP failures', async () => {
 const result = await crawlPublicPages({sitemap:'<loc>https://fullyfundedhub.com/a</loc>',fetchPage:async()=>({status:404,text:async()=>'',headers:{get:()=>null}})});
 assert.equal(result.checked.length,1);
 assert.equal(result.findings[0].code,'page_http');
});
