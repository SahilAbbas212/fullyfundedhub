import { publicClient, publishedPages } from './public-client.js';
import { daysUntil, summarize } from '../src/lib/catalog.js';
import { applicationLink } from '../src/lib/deadlines.js';

async function check() {
  const client = publicClient();
  const rows = await publishedPages(client, 'opportunities',
    'id,opportunity_type,deadline,country,is_featured,application_url,title');
  const scholarships = rows.filter(row => row.opportunity_type === 'Scholarship');
  const active = scholarships.filter(row => !(daysUntil(row.deadline) < 0));
  const summary = summarize(rows);
  console.log(JSON.stringify({
    published: rows.length,
    scholarships: scholarships.length,
    activeScholarships: active.length,
    activeCountries: summary.countries,
    activeOpportunities: summary.count,
    closingInSevenDays: active.filter(row => daysUntil(row.deadline) !== null && daysUntil(row.deadline) < 7).length,
    missingOrInvalidLinks: active.filter(row => !applicationLink(row.application_url)).length,
    missingTitles: rows.filter(row => !row.title?.trim()).length,
  }, null, 2));
  if (!scholarships.length) throw new Error();
  const sample = active[0] || scholarships[0];
  const { data, error } = await client.from('opportunities').select('id,title')
    .eq('status', 'published').eq('id', sample.id).maybeSingle();
  if (error || data?.id !== sample.id || !data.title?.trim()) throw new Error();
  console.log('Guest catalog and scholarship detail checks passed.');
}

check().catch(() => {
  console.error('Catalog check failed. Check public configuration, connectivity and published records.');
  process.exitCode = 1;
});
