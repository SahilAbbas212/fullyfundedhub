import { readFileSync, appendFileSync } from 'node:fs';
const report = JSON.parse(readFileSync('catalog.json', 'utf8'));
const env = process.env;
const summary = Object.entries(report.stats)
  .map(([name, count]) => name + ': ' + Number(count))
  .join(' • ');
appendFileSync(env.GITHUB_STEP_SUMMARY, '## Catalog health\n' + summary + '\n');
if (env.ENABLED === 'true') {
  const url = env.VITE_SUPABASE_URL?.replace(/\/$/, '');
  if (
    url !== 'https://vovaqebiivlbovohtaim.supabase.co' ||
    !env.EDITORIAL_TOKEN ||
    !/^sb_publishable_/.test(env.VITE_SUPABASE_PUBLISHABLE_KEY)
  )
    throw Error('Check delivery settings');
  const response = await fetch(url + '/rest/v1/rpc/editorial_ingest', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(25000),
    headers: {
      apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
      'x-editorial-token': env.EDITORIAL_TOKEN,
    },
    body: JSON.stringify({ batch: env.GITHUB_RUN_NUMBER, report }),
  });
  if (!response.ok)
    throw Error('Editorial delivery failed: ' + response.status);
} else appendFileSync(env.GITHUB_STEP_SUMMARY, 'Dry run. No queue writes.\n');
if (report.stats.seo || report.history.every((r) => r.status === 'unavailable'))
  throw Error('Health checks failed. Inspect the report.');
