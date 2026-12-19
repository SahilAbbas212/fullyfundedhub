import test from 'node:test';
import assert from 'node:assert/strict';
import { indexedUrls, sitemapUrls, compareCoverage } from '../scripts/seo-index-coverage-compare.mjs';

test('compares exported indexed URLs to sitemap without changing either', () => {
  const indexed = indexedUrls('URL,Last crawled\\nhttps://fullyfundedhub.com/,2026-12-10\\nhttps://fullyfundedhub.com/old,2026-11-01\\n');
  const sitemap = sitemapUrls('<urlset><url><loc>https://fullyfundedhub.com/</loc></url><url><loc>https://fullyfundedhub.com/new</loc></url></urlset>');
  const result = compareCoverage(indexed, sitemap);
  assert.deepEqual(result.missingFromIndex, ['https://fullyfundedhub.com/new']);
  assert.deepEqual(result.indexedNotInSitemap, ['https://fullyfundedhub.com/old']);
});
test('rejects foreign URLs and invalid inputs', () => {
  assert.throws(() => indexedUrls('URL\\nhttps://other.example/'), /Foreign origin/);
  assert.throws(() => sitemapUrls('<loc>https://other.example/</loc>'), /Foreign origin/);
  assert.throws(() => indexedUrls('wrong header'), /Expected Search Console/);
});
