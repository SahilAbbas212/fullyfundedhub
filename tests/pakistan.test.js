import test from 'node:test';
import assert from 'node:assert/strict';
import { guides, guideBreadcrumbs, pakistanLinks } from '../src/content/guides.js';
import { applicationChecks } from '../src/lib/applicationChecks.js';
import { renderSitemap } from '../scripts/sitemap.js';
import { pages } from '../scripts/pages.js';

test('Pakistan resources resolve and the Fulbright canonical is discoverable', () => {
  for (const [, link] of pakistanLinks) assert.ok(pages.some(([path]) => path === link.split('?')[0]));
  const guide = guides.find(g => g.slug === 'fulbright-pakistan');
  const canonical = guideBreadcrumbs(guide).itemListElement.at(-1).item;
  assert.ok(renderSitemap([{ id: 'sample' }], []).includes('<loc>' + canonical + '</loc>'));
});
test('checks target missing information', () => {
  assert.equal(applicationChecks({ benefits: [' '] }).length, 5);
  assert.deepEqual(applicationChecks({ benefits: ['Fees'], eligibility_criteria: ['Degree'], application_steps: ['Apply'], deadline: '2027-01-01', application_url: 'https://example.org' }), []);
});
