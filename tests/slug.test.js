import test from 'node:test';
import assert from 'node:assert/strict';
import { slugifyTitle, isValidSlug, isUuid, opportunityPath, blogPath, planSlugs } from '../src/lib/slug.js';
import { buildRedirectMap } from '../scripts/slug-redirect-map.js';

test('slugify normalises titles deterministically', () => {
  assert.equal(slugifyTitle('Türkiye Bursları — Bachelor’s Scholarship 2027!'), 'turkiye-burslari-bachelors-scholarship-2027');
  assert.equal(slugifyTitle('  KAIST   Scholarship (Undergraduate) '), 'kaist-scholarship-undergraduate');
  assert.ok(slugifyTitle('word '.repeat(40)).length <= 80);
});

test('reserved and UUID slugs are invalid', () => {
  assert.equal(isValidSlug('admin'), false);
  assert.equal(isValidSlug('opportunities'), false);
  assert.equal(isValidSlug('123e4567-e89b-12d3-a456-426614174000'), false);
  assert.equal(isValidSlug('chevening-scholarship-2027'), true);
  assert.equal(isUuid('123e4567-e89b-12d3-a456-426614174000'), true);
});

test('record paths prefer slug and fall back to UUID', () => {
  assert.equal(opportunityPath({ id: 'x', slug: 'kaist-2027' }), '/opportunities/kaist-2027');
  assert.equal(opportunityPath({ id: '123e4567-e89b-12d3-a456-426614174000' }), '/opportunities/123e4567-e89b-12d3-a456-426614174000');
  assert.equal(blogPath({ id: 'y', slug: 'admin' }), '/blog/y');
});

test('planSlugs queues collisions instead of inventing suffixes', () => {
  const rows = [
    { id: '1', title: 'Chevening Scholarship 2027' },
    { id: '2', title: 'Chevening Scholarship 2027' },
    { id: '3', title: 'Admin' },
    { id: '4', title: 'Existing', slug: 'existing-slug' },
  ];
  const { assignments, conflicts } = planSlugs(rows);
  assert.deepEqual(assignments, [{ id: '1', slug: 'chevening-scholarship-2027' }]);
  assert.equal(conflicts.length, 2);
  assert.equal(conflicts[0].reason, 'collision');
  assert.equal(conflicts[1].reason, 'invalid-or-reserved');
});

test('redirect map emits single-hop UUID -> slug rows only', () => {
  const id = '123e4567-e89b-12d3-a456-426614174000';
  const { redirects, conflicts } = buildRedirectMap(
    [{ id, title: 'KAIST Scholarship 2027' }, { id: '2', title: 'KAIST Scholarship 2027' }],
    'opportunities',
  );
  assert.deepEqual(redirects, [{ from: `/opportunities/${id}`, to: '/opportunities/kaist-scholarship-2027', status: 301 }]);
  assert.equal(conflicts.length, 1);
});
