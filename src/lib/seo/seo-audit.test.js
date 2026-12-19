import test from 'node:test';
import assert from 'node:assert/strict';
import { auditListing } from './seo-audit.js';

const listing = {
  id: 'ista', title: 'ISTA Year Round Scientific Research Internships',
  organization: 'ISTA', description: 'Apply by contacting group leaders directly. Positions depend on supervisor approval and funding; no fixed deadline.',
  application_url: 'https://phd.pages.ista.ac.at/scientific-internships/',
  country: 'Austria', degree_level: 'All Levels', deadline: null,
};

test('documented rolling internship is not incorrectly flagged as unknown', () => {
  assert.equal(auditListing(listing).findings.some(f => f.code === 'unknown_deadline'), false);
  assert.equal(auditListing(listing).findings.some(f => f.code === 'expired_deadline'), false);
});
test('missing deadline without explicit rolling statement remains flagged', () => {
  const row = { ...listing, description: 'Internship opportunities.' };
  assert.equal(auditListing(row).findings.some(f => f.code === 'unknown_deadline'), true);
});
test('rolling text without official HTTPS link remains flagged', () => {
  const row = { ...listing, application_url: '' };
  assert.equal(auditListing(row).findings.some(f => f.code === 'unknown_deadline'), true);
});
test('expired fixed deadline remains flagged even if description mentions rolling', () => {
  const row = { ...listing, deadline: '2026-01-01' };
  assert.equal(auditListing(row, '2026-12-19').findings.some(f => f.code === 'expired_deadline'), true);
});
