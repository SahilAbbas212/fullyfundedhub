import { renderTutorial } from './render-tutorial.js';
import { tutorialForListing } from '../src/content/tutorials.js';
import { applicationChecks } from '../src/lib/applicationChecks.js';
import { escapeHtml as esc } from './document.js';
import { applicationLink } from '../src/lib/deadlines.js';
import { fundingLabel } from '../src/lib/catalog.js';
import { guidesForOpportunity, guidePath } from '../src/content/guides.js';

const value = item => typeof item === 'string' ? item.trim() : '';
const paragraph = (heading, text) => {
  const safe = value(text);
  return safe ? '<section><h2>' + esc(heading) + '</h2><p>' +
    esc(safe).replace(/\n/g, '<br>') + '</p></section>' : '';
};
const list = (heading, entries) => {
  if (!Array.isArray(entries)) return '';
  const items = entries.map(value).filter(Boolean);
  return items.length ? '<section><h2>' + esc(heading) + '</h2><ul>' +
    items.map(item => '<li>' + esc(item) + '</li>').join('') + '</ul></section>' : '';
};

export function renderOpportunity(row) {
  const details = [
    ['Organization', row.organization],
    ['Country', row.country],
    ['Degree level', row.degree_level],
    ['Field of study', row.field_of_study],
    ['Funding', row.funding_type || row.funding_amount ? fundingLabel(row) : ''],
    ['Recorded deadline', row.deadline || row.deadline_note || 'Not specified'],
  ].filter(([, text]) => value(text));
  const facts = '<section><h2>Opportunity details</h2><dl>' + details.map(([label, text]) =>
    '<dt>' + esc(label) + '</dt><dd>' + esc(text) + '</dd>').join('') + '</dl>' +
    '<p>Confirm current eligibility, funding, closing time and application details with the provider.</p></section>';
  const official = applicationLink(row.application_url);
  const link = official ? '<p><a href="' + esc(official.href) +
    '" rel="noopener noreferrer">View official provider page</a></p>' : '';
  const reading = '<section><h2>Guides for this application</h2><ul>' + guidesForOpportunity(row).map(g => '<li><a href="' + guidePath(g.slug) + '">' + esc(g.title) + '</a></li>').join('') + '</ul></section>';
  return facts + paragraph('Overview', row.description) +
    paragraph('Funding details', row.funding_amount) + list('Benefits', row.benefits) +
    list('Eligibility criteria', row.eligibility_criteria) +
    renderTutorial(tutorialForListing(row)) + list('How to apply', row.application_steps) + link +
    list('What to confirm before applying', applicationChecks(row)) +
    '<p><a href="/guides/pakistan">Applying from Pakistan? Check nomination and document requirements</a></p>' + reading;
}
