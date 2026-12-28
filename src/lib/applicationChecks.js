import { applicationLink } from './deadlines.js';

export function applicationChecks(row) {
  const checks = [];
  const populated = items => Array.isArray(items) && items.some(item => typeof item === 'string' && item.trim());
  if (!applicationLink(row.application_url)) checks.push('Find the current call on the provider’s website before sharing documents.');
  if (!row.deadline) checks.push('Confirm the closing date, time zone and any earlier nomination deadline.');
  if (!populated(row.eligibility_criteria)) checks.push('Ask whether your citizenship, qualification and marks meet the entry rules.');
  if (!populated(row.benefits)) checks.push('Request a breakdown of tuition, housing, insurance and travel support.');
  if (!populated(row.application_steps)) checks.push('Check whether admission and funding require separate forms and references.');
  return checks;
}
