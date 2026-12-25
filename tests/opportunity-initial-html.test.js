import test from 'node:test';
import assert from 'node:assert/strict';
import { renderOpportunity } from '../scripts/render-opportunity.js';

test('renders supplied facts, funding and official provider link', () => {
  const html = renderOpportunity({country: 'Indonesia', organization: 'University', degree_level: 'Undergraduate',
    deadline: '2027-03-01', funding_type: 'Full', funding_amount: 'Full tuition — fees only',
    description: 'Published overview', benefits: ['Tuition covered'], eligibility_criteria: ['Check eligibility'],
    application_steps: ['Apply online'], application_url: 'https://example.edu/apply'});
  assert.match(html, /Full tuition/);
  assert.match(html, /2027-03-01/);
  assert.match(html, /Published overview/);
  assert.match(html, /Check eligibility/);
  assert.match(html, /href="https:\/\/example.edu\/apply"/);
  assert.match(html, /Confirm current eligibility/);
});

test('escapes user-controlled text and rejects unsafe URLs', () => {
  const html = renderOpportunity({description: '<script>alert(1)</script>', benefits: ['<img src=x onerror=alert(1)>'],
    application_url: 'javascript:alert(1)'});
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>|<img|href="javascript:/);
  assert.match(html, /Not specified/);
});

test('does not invent funding, deadline or a provider link', () => {
  const html = renderOpportunity({});
  assert.doesNotMatch(html, /Fully funded|View official provider page/);
  assert.match(html, /Not specified/);
});
