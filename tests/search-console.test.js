import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSearchConsoleCsv, analyzeSearchConsole } from '../src/lib/seo/search-console.js';
test('parses quoted search queries and calculates CTR', () => {
  const result = parseSearchConsoleCsv('Top queries,Clicks,Impressions,CTR,Position\n"scholarships, 2027",12,200,6%,8.2');
  assert.equal(result.type, 'Queries');
  assert.equal(result.rows[0].name, 'scholarships, 2027');
  assert.equal(result.rows[0].ctr, 6);
});
test('parses pages exports with CRLF', () => {
  const result = parseSearchConsoleCsv('Top pages,Clicks,Impressions,CTR,Position\r\nhttps://fullyfundedhub.com/blog/a,3,100,3%,11\r\n');
  assert.equal(result.type, 'Pages');
  assert.equal(result.rows.length, 1);
});
test('rejects wrong export formats', () => {
  assert.throws(() => parseSearchConsoleCsv('Keyword,Clicks\none,5'), /Export a Search Console/);
});
test('identifies mid-ranking opportunities without changing data', () => {
  const data = parseSearchConsoleCsv('Query,Clicks,Impressions,CTR,Position\nexample,2,100,2%,9');
  const report = analyzeSearchConsole(data);
  assert.equal(report.opportunities.length, 1);
  assert.equal(report.clicks, 2);
  assert.equal(data.rows[0].position, 9);
});
test('does not invent opportunities from low-impression queries', () => {
  const report = analyzeSearchConsole(parseSearchConsoleCsv('Query,Clicks,Impressions,CTR,Position\nrare,0,2,0%,9'));
  assert.equal(report.opportunities.length, 0);
});
