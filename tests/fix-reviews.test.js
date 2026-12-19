import test from 'node:test';
import assert from 'node:assert/strict';
import { readFixReviews, updateFixReview, approvedFixes } from '../src/lib/seo/fix-reviews.js';
test('review decisions persist locally without modifying findings', () => {
 const data = new Map();
 const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key,value) };
 const original = [{id:'abc', proposedFix:'Review deadline'}];
 const reviews = updateFixReview(storage, {}, 'abc', 'approved');
 assert.deepEqual(readFixReviews(storage), reviews);
 assert.equal(approvedFixes(original, reviews).length, 1);
 assert.equal(original[0].status, undefined);
});
test('invalid decisions are rejected', () => {
 assert.throws(() => updateFixReview({setItem(){}}, {}, 'abc', 'published'));
});
