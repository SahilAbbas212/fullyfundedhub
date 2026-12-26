import test from 'node:test';
import assert from 'node:assert/strict';
import tips from '../src/content/reading.json' with { type: 'json' };
import { articleReading } from '../src/content/article-reading.js';
import { renderReadingNote, renderRelatedReading } from '../scripts/render-reading.js';

test('each reading note has initial HTML and local navigation', () => {
  for (const id of Object.keys(tips)) {
    const note = articleReading(id, tips);
    assert.ok(note);
    assert.ok(renderReadingNote(id).includes('href="' + note.guideUrl + '"'));
    assert.ok(renderRelatedReading(id).includes('/blog/' + note.related));
    assert.ok(Object.hasOwn(tips, note.related));
  }
});
test('priority articles include two official sources and a dated note', () => {
  for (const id of ["ea1fa550-8a46-43c0-8493-862ca7e35f41","16e07006-d978-4504-a038-69bf2e12eed9","36db9fe6-ee4f-4229-8fc1-b09d672307f8","3e763917-b717-40b2-8983-a68d21f7e0be"]) {
    const note = articleReading(id, tips);
    assert.equal(note.sources.length, 2);
    assert.equal(note.checked, '2026-12-26');
    for (const source of note.sources) {
      assert.equal(new URL(source.url).protocol, 'https:');
      assert.ok(renderReadingNote(id).includes(source.url));
    }
  }
});
test('unknown article IDs do not produce notes or related links', () => {
  for (const id of ['unknown','__proto__','constructor','<script>']) {
    assert.equal(articleReading(id, tips), null);
    assert.equal(renderReadingNote(id), '');
    assert.equal(renderRelatedReading(id), '');
  }
});
