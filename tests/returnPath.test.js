import test from 'node:test';
import assert from 'node:assert/strict';
import { returnPath } from '../src/lib/returnPath.js';

test('authentication returns to local destinations only', () => {
  const resolve = value => returnPath('?next=' + encodeURIComponent(value), 'https://example.org');
  assert.equal(resolve('/opportunities?q=law#results'), '/opportunities?q=law#results');
  for (const path of ['', 'https://example.com', '//example.com', '/\\example.com', '/a/..//example.com']) {
    assert.equal(resolve(path), '/');
  }
});
