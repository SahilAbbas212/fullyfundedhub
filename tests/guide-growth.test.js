import test from 'node:test';
import assert from 'node:assert/strict';
import { guides, guidePath, featuredGuides, guidesForOpportunity, homeSearchMetadata } from '../src/content/guides.js';
import { pages } from '../scripts/pages.js';
import { renderOpportunity } from '../scripts/render-opportunity.js';

test('home metadata uses the same copy as static routes', () => {
  assert.deepEqual(pages.find(([path]) => path === '/').slice(1), [homeSearchMetadata.title, homeSearchMetadata.description]);
  assert.ok(featuredGuides.length === 3);
});
test('guide links resolve to distinct existing routes and filters', () => {
  const paths = new Set(pages.map(([path]) => path));
  assert.equal(new Set(guides.map(g => g.slug)).size, guides.length);
  for (const g of guides) {
    assert.ok(paths.has(guidePath(g.slug)));
    assert.ok(paths.has(guidePath(g.related)));
    assert.notEqual(g.slug, g.related);
    assert.ok(new URLSearchParams(g.filter).size);
    assert.ok(g.steps.length >= 4);
  }
});
test('listings receive relevant guide links with a safe fallback', () => {
  const hk = { country: 'Hong Kong', degree_level: 'Undergraduate', field_of_study: 'Computer Science' };
  assert.deepEqual(guidesForOpportunity(hk).map(g => g.slug), ['undergraduate','computing','full-funding']);
  assert.deepEqual(guidesForOpportunity({}).map(g => g.slug), ['full-funding']);
  assert.deepEqual(guidesForOpportunity({country:'Indonesia', organization:'Nusa Putra University', degree_level:'Undergraduate'}).map(g=>g.slug), ['nusa-putra','indonesia','undergraduate']);
  const html = renderOpportunity({...hk, application_url:'javascript:alert(1)'});
  for (const g of guidesForOpportunity(hk)) assert.ok(html.includes('href="' + guidePath(g.slug) + '"'));
  assert.ok(!html.includes('javascript:'));
});
