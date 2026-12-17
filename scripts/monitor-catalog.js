import { publicClient, publishedPages } from './public-client.js';
import { drafts, duplicate } from './funding-review.js';
import { daysUntil } from '../src/lib/catalog.js';

// The fixed date reconstructs the historical queue solely for read-only comparison.
const proposals = drafts('2026-12-17');
const today = new Date();
const rows = await publishedPages(
  publicClient(),
  'opportunities',
  'id,title,organization,deadline,application_url',
);
const review = proposals.map((row) => ({
  title: row.title,
  deadline: row.deadline,
  funding: row.funding_amount.split(' — ')[0],
  conflicts: rows.filter((r) => duplicate(row, r)).map((r) => r.title),
  sharedLink: rows
    .filter((r) => r.application_url === row.application_url)
    .map((r) => r.title),
}));
const dated = rows.map(({ title, deadline }) => ({
  title,
  deadline,
  days: daysUntil(deadline, today),
}));
console.log(
  JSON.stringify(
    {
      checked: today.toISOString(),
      published: rows.length,
      scope:
        'Published only. Complete owner comparison and editorial approval required.',
      stale: today.toISOString().slice(0, 10) >= '2026-12-24',
      expired: dated.filter((r) => r.days !== null && r.days < 0),
      closing: dated.filter(
        (r) => r.days !== null && r.days >= 0 && r.days <= 14,
      ),
      unknown: dated.filter((r) => r.days === null),
      review,
    },
    null,
    2,
  ),
);
