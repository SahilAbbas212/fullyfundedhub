import { daysUntil, fundingClass } from './catalog.js';

export const stages = [
  'Considering',
  'Preparing',
  'Submitted',
  'Interview',
  'Awarded',
  'Closed',
];
const words = (value) =>
  String(value || '')
    .toLowerCase()
    .trim();
export function assess(item, preferences, now = new Date()) {
  const { degree, field, country, funding } = preferences;
  const days = daysUntil(item.deadline, now);
  const expired = days !== null && days < 0;
  const mismatch = Boolean(
    degree &&
      item.degree_level &&
      !['All Levels', degree].includes(item.degree_level),
  );
  const reasons = [];
  let score = 0;
  if (degree && !mismatch && item.degree_level) {
    reasons.push('Degree');
    score += 4;
  }
  const aliases = {
    ai: 'artificial intelligence',
    cs: 'computer science',
    it: 'information technology',
  };
  const keywords = words(field)
    .split(/[,;]+/)
    .map(words)
    .filter(Boolean)
    .flatMap((term) =>
      Object.hasOwn(aliases, term) ? [term, aliases[term]] : [term],
    );
  const text = words(
    [item.title, item.field_of_study, item.description].join(' '),
  );
  if (
    keywords.some((term) =>
      term === 'it'
        ? false
        : term.length <= 3
          ? text.split(/[^a-z0-9]+/).includes(term)
          : text.includes(term),
    )
  ) {
    score += 3;
    reasons.push('Subject');
  }
  if (country && country === item.country) {
    score += 2;
    reasons.push('Destination');
  }
  if (funding && funding === fundingClass(item)) {
    score++;
    reasons.push('Funding');
  }
  return { days, expired, mismatch, reasons, score };
}
export function reminders(items, progress, now = new Date()) {
  return items
    .filter((item) => {
      const days = daysUntil(item.deadline, now);
      return (
        days !== null &&
        days >= 0 &&
        days <= 14 &&
        stages.slice(0, 2).includes(progress[item.id])
      );
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}
