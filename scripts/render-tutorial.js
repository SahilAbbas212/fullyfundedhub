import { escapeHtml as esc } from './document.js';

export function renderTutorial(tutorial) {
  if (!tutorial) return '';
  return '<section><h2>' + esc(tutorial.title) + '</h2><a href="' + esc(tutorial.video) +
    '">Watch step by step on YouTube</a><p>' + esc(tutorial.note) + '</p><ol>' +
    tutorial.steps.map(step => '<li>' + esc(step) + '</li>').join('') +
    '</ol><a href="' + esc(tutorial.pdf) + '">Open the official application guide (PDF)</a></section>';
}
