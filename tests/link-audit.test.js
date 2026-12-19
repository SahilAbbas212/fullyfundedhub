import test from 'node:test';
import assert from 'node:assert/strict';
import { extractInternalLinks, auditInternalLinks } from '../src/lib/seo/link-audit.js';

test('extracts internal markdown links without counting external URLs', () => {
  assert.deepEqual(extractInternalLinks('[A](/blog/one) [B](https://fullyfundedhub.com/blog/one) [C](https://other.com/x)'), ['/blog/one']);
});
test('ignores fragment, mail and external links', () => {
  assert.deepEqual(extractInternalLinks('[a](#top) [b](mailto:help@example.com) [c](https://example.org)'), []);
});
test('detects links to unpublished scholarship pages', () => {
  const result = auditInternalLinks([{ id: 'one', title: 'Article', content: '[x](/opportunities/removed)' }], [{ id: 'active' }]);
  assert.equal(result.findings.filter(f => f.code === 'unresolved_internal_link').length, 1);
});
test('does not flag existing published internal targets', () => {
  const result = auditInternalLinks([{ id: 'one', title: 'Article', content: '[x](/opportunities/active)' }], [{ id: 'active' }]);
  assert.deepEqual(result.findings, []);
});
test('suggests relevant linking review but does not create links', () => {
  const post = { id: 'one', title: 'Article', content: 'Information without links' };
  const result = auditInternalLinks([post], [{ id: 'active' }]);
  assert.equal(result.findings[0].code, 'scholarship_link_opportunity');
  assert.equal(post.content, 'Information without links');
});
