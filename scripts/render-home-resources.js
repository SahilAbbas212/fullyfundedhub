import { escapeHtml as esc } from './document.js';

export function renderHomeResources(resources) {
  return '<section><h2>Scholarship questions and application advice</h2>' +
    resources.map(resource => '<article><h3>' + esc(resource.title) +
      '</h3><p>' + esc(resource.detail) + '</p><p><a href="' +
      esc(resource.href) + '">' + esc(resource.label) + '</a></p></article>').join('') +
    '</section>';
}
