import test from 'node:test';
import assert from 'node:assert/strict';
import { guides, guidesForOpportunity } from '../src/content/guides.js';
import { homeHeading, homeIntro, homeSearchResources } from '../src/content/home-search.js';
import { documentHtml } from '../scripts/document.js';
import { renderHomeResources } from '../scripts/render-home-resources.js';

test('homepage uses the targeted scholarship heading without changing the canonical URL', () => {
  const shell = '<title>Placeholder</title><div id="root"></div>';
  const html = documentHtml(shell, {path:'/', title:'Directory title', heading:homeHeading.join(' '), description:homeIntro, body:renderHomeResources(homeSearchResources)});
  assert.match(html, /<h1>Fully funded scholarships\.<\/h1>/);
  assert.match(html, /<title>Directory title<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/fullyfundedhub.com\/"/);
  assert.equal(new Set(homeSearchResources.map(r => r.href)).size, homeSearchResources.length);
  for (const resource of homeSearchResources) assert.ok(html.includes('href="' + resource.href + '"'));
});
test('home resource renderer escapes text and attributes', () => {
  const html = renderHomeResources([{title:'<script>',detail:'a & b',href:'/guides/"',label:'<click>'}]);
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('a &amp; b'));
  assert.ok(html.includes('/guides/&quot;'));
  assert.ok(html.includes('&lt;click&gt;'));
});

test('country guides have distinct routes, official sources, and matching catalog filters', () => {
  assert.equal(new Set(guides.map(g => g.slug)).size, guides.length);
  for (const [slug, country] of [['hungary','Hungary'], ['turkiye','Türkiye'], ['germany','Germany'], ['japan','Japan'], ['south-korea','South Korea']]) {
    const guide = guides.find(g => g.slug === slug);
    assert.equal(new URLSearchParams(guide.filter).get('country'),country);
    assert.ok(guidesForOpportunity({country,degree_level:'Undergraduate'}).some(g => g.slug === slug));
    assert.ok(homeSearchResources.some(r => r.href === '/guides/' + slug));
    assert.ok(guide.additionalSources.every(s => s.url.startsWith('https://')));
    assert.ok(guides.some(g => g.slug === guide.related));
  }
});
