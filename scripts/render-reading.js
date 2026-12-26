import tips from '../src/content/reading.json' with { type: 'json' };
import { articleReading } from '../src/content/article-reading.js';
import { escapeHtml as esc } from './document.js';

export function renderReadingNote(id) {
  const note = articleReading(id, tips);
  if (!note) return '';
  return '<aside><h2>' + esc(note.heading) + '</h2><p>' + esc(note.body) + '</p>' +
    (note.checked ? '<p>Source note checked ' + esc(note.checked) + '.</p>' : '') +
    (note.sources.length ? '<ul>' + note.sources.map(source => '<li><a href="' + esc(source.url) + '">' + esc(source.label) + '</a></li>').join('') + '</ul>' : '') +
    '<p><a href="' + esc(note.guideUrl) + '">' + esc(note.guideTitle) + '</a></p></aside>';
}
export function renderRelatedReading(id) {
  const note = articleReading(id, tips);
  return note ? '<p><a href="/blog/' + esc(note.related) + '">Read next · ' + esc(note.label) + '</a></p>' : '';
}
