import test from 'node:test';
import assert from 'node:assert/strict';
import { guides, guidePath, featuredGuides, guideGroups, guidesForOpportunity } from '../src/content/guides.js';
import { homeSearchResources } from '../src/content/home-search.js';
import { pages } from '../scripts/pages.js';
import { renderSitemap } from '../scripts/sitemap.js';

test('every guide has a unique in-budget seoTitle and metaDescription used by prerender', () => {
  const titles = new Set(); const metas = new Set();
  for (const g of guides) {
    assert.ok(g.seoTitle && g.seoTitle.length <= 65, `${g.slug} seoTitle`);
    assert.ok(g.metaDescription && g.metaDescription.length <= 155, `${g.slug} metaDescription`);
    assert.ok(!g.seoTitle.includes('…') && !g.metaDescription.includes('…'), g.slug);
    titles.add(g.seoTitle); metas.add(g.metaDescription);
    const page = pages.find(([path]) => path === guidePath(g.slug));
    assert.deepEqual(page.slice(1), [g.seoTitle, g.metaDescription], g.slug);
  }
  assert.equal(titles.size, guides.length);
  assert.equal(metas.size, guides.length);
});

test('guide internal links: 3-5 related guides each, all resolve, no self-links', () => {
  const slugs = new Set(guides.map((g) => g.slug));
  let total = 0;
  for (const g of guides) {
    assert.ok(g.links.length >= 3 && g.links.length <= 5, g.slug);
    for (const link of g.links) {
      assert.ok(slugs.has(link.slug), `${g.slug} -> ${link.slug}`);
      assert.notEqual(link.slug, g.slug);
      assert.ok(link.label.length >= 10, link.label);
      total += 1;
    }
  }
  assert.ok(total >= 48, `only ${total} guide-to-guide links`);
});

test('homepage links semantic guides for without-IELTS/undergraduate, featured are P1 pillars', () => {
  const hrefs = homeSearchResources.map((r) => r.href);
  assert.ok(hrefs.includes('/guides/without-ielts'));
  assert.ok(hrefs.includes('/guides/undergraduate'));
  assert.deepEqual(featuredGuides.map((g) => g.slug),
    ['without-ielts', 'no-application-fee', 'pakistan', 'hungary']);
  assert.deepEqual(guideGroups.flatMap(([, group]) => group.map((g) => g.slug)).sort(),
    guides.map((g) => g.slug).sort());
});

test('sitemap lists every guide exactly once', () => {
  const xml = renderSitemap([{ id: 'x' }], []);
  for (const g of guides) {
    const loc = `https://fullyfundedhub.com${guidePath(g.slug)}`;
    assert.equal(xml.split(loc).length - 1, 1, loc);
  }
});

test('Hungary guide distinguishes Tempus and HEC deadlines with checked sources', () => {
  const g = guides.find((x) => x.slug === 'hungary');
  const body = g.steps.map(([h, b]) => h + ' ' + b).join(' ');
  assert.match(body, /1 February 2027 at 14:00 CET \(18:00 Pakistan time\)/);
  assert.match(body, /HEC.*1 February 2027 at 16:00 Pakistan time/);
  assert.match(body, /not yet confirmed on the HEC website/);
  assert.ok(!/announced 15 January 2027/.test(body));
  assert.equal(g.checked, '2026-12-28');
  assert.match(g.source, /en\.tka\.hu/);
  assert.ok(g.additionalSources.some((s) => /hec\.gov\.pk/.test(s.url)));
});

test('opportunity guide links add constraint pillars only on explicit evidence', () => {
  const hungary = guidesForOpportunity({
    country: 'Hungary', degree_level: 'Undergraduate', field_of_study: 'Computer Science',
    description: 'No application fee. Medium of instruction evidence may be accepted.',
    application_url: 'https://scholarship.hec.gov.pk/',
  }).map((g) => g.slug);
  assert.deepEqual(hungary, ['hungary', 'undergraduate', 'computing', 'pakistan']);
  const plain = guidesForOpportunity({ country: 'Hungary', funding_type: 'Full' }).map((g) => g.slug);
  assert.deepEqual(plain, ['hungary', 'full-funding']);
});
