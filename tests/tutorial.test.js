import test from 'node:test';
import assert from 'node:assert/strict';
import { renderOpportunity } from '../scripts/render-opportunity.js';
import { hungaryTutorial } from '../src/content/tutorials.js';

test('only matching scholarships show the application playlist', () => {
  const page = renderOpportunity({ title: 'Stipendium Hungaricum Scholarship' });
  assert.ok(page.includes(hungaryTutorial.video));
  assert.ok(page.includes(hungaryTutorial.pdf));
  for (const title of ['Hungary Award', 'Fulbright', 'Stipendium Hungaricum Summer Course']) {
    assert.ok(!renderOpportunity({ title, country: 'Hungary' }).includes(hungaryTutorial.video));
  }
});
