import test from 'node:test';
import assert from 'node:assert/strict';
import { collectListingLinks, buildStatusArtifact } from '../scripts/listing-links.js';

const logger = () => {
  const lines = { log: [], warn: [], error: [] };
  return {
    lines,
    log: (m) => lines.log.push(m),
    warn: (m) => lines.warn.push(m),
    error: (m) => lines.error.push(m),
  };
};
const opps = [
  { id: '11111111-1111-4111-8111-111111111111', slug: 'kaist-2027', title: 'KAIST <Scholarship>', country: 'South Korea', degree_level: 'Masters', deadline: '2027-03-01' },
  { id: '22222222-2222-4222-8222-222222222222', title: 'Example Grant', country: 'Germany' },
];
const posts = [{ id: '33333333-3333-4333-8333-333333333333', slug: 'sop-guide', title: 'SOP Guide' }];

test('success emits links, counts them, and logs the counts', async () => {
  const log = logger();
  const result = await collectListingLinks({
    loadOpportunities: async () => opps,
    loadPosts: async () => posts,
    logger: log,
  });
  assert.equal(result.status.ok, true);
  assert.equal(result.status.opportunityLinks, 2);
  assert.equal(result.status.blogLinks, 1);
  assert.ok(result.opportunities.includes('href="/opportunities/kaist-2027"'));
  assert.ok(result.opportunities.includes('KAIST &lt;Scholarship&gt;'));
  assert.ok(result.blog.includes('href="/blog/sop-guide"'));
  assert.deepEqual(result.opportunityItems[1], ['Example Grant', '/opportunities/22222222-2222-4222-8222-222222222222']);
  assert.ok(log.lines.log.some((m) => m.includes('opportunities=2 blog=1')));
  assert.deepEqual(log.lines.error, []);
});

test('one section failing is loud and does not blank the other', async () => {
  const log = logger();
  const result = await collectListingLinks({
    loadOpportunities: async () => { throw new Error('Set the HTTPS project URL and publishable key in the Vite environment.'); },
    loadPosts: async () => posts,
    logger: log,
  });
  assert.equal(result.status.ok, false);
  assert.equal(result.status.opportunityLinks, 0);
  assert.equal(result.status.blogLinks, 1);
  assert.equal(result.opportunities, '');
  assert.ok(result.blog.includes('sop-guide'));
  assert.equal(result.status.errors.length, 1);
  assert.equal(result.status.errors[0].section, 'opportunities');
  assert.ok(log.lines.error.some((m) => m.includes('ERROR') && m.includes('MISSING')
    && m.includes('VITE_SUPABASE_URL') && m.includes('RLS')));
});

test('both sections failing reports both errors, never silent success', async () => {
  const log = logger();
  const fail = async () => { throw new Error('fetch failed'); };
  const result = await collectListingLinks({ loadOpportunities: fail, loadPosts: fail, logger: log });
  assert.equal(result.status.ok, false);
  assert.deepEqual(result.status.errors.map((e) => e.section), ['opportunities', 'blog']);
  assert.equal(log.lines.error.length, 2);
  assert.deepEqual(result.opportunityItems, []);
  assert.deepEqual(result.blogItems, []);
});

test('zero published rows warns (possible env/RLS problem) with counts in status', async () => {
  const log = logger();
  const result = await collectListingLinks({
    loadOpportunities: async () => [],
    loadPosts: async () => [],
    logger: log,
  });
  assert.equal(result.status.ok, true);
  assert.equal(result.status.opportunityLinks, 0);
  assert.equal(result.status.warnings.length, 2);
  assert.ok(log.lines.warn.every((m) => m.includes('WARNING') && m.includes('0 published rows')));
});

test('status artifact carries counts/errors and env booleans only, never values', async () => {
  const log = logger();
  const { status } = await collectListingLinks({
    loadOpportunities: async () => opps,
    loadPosts: async () => { throw new Error('boom'); },
    logger: log,
  });
  const artifact = buildStatusArtifact(status, {
    VITE_SUPABASE_URL: 'https://example.supabase.co',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_should_not_appear',
  }, new Date('2026-12-28T00:00:00Z'));
  assert.equal(artifact.generatedAt, '2026-12-28T00:00:00.000Z');
  assert.equal(artifact.listingLinks.opportunityLinks, 2);
  assert.equal(artifact.listingLinks.errors[0].section, 'blog');
  assert.deepEqual(artifact.env, {
    viteSupabaseUrlConfigured: true,
    viteSupabasePublishableKeyConfigured: true,
  });
  assert.ok(!JSON.stringify(artifact).includes('sb_publishable'));
  assert.ok(!JSON.stringify(artifact).includes('example.supabase.co'));
});
