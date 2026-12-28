import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { batchDraftGate } from '../src/lib/data-quality.js';

const raw = readFileSync(new URL('../editorial/awards.json', import.meta.url));
export const digest = createHash('sha256').update(raw).digest('hex');
const reviewed = '3a6156d0b0d993a605ddacb6a666177242918889da39b1dac09a7e1251e41d53';
export const awards = JSON.parse(raw);
const norm = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
const cutoff = '2026-12-24';
const today = () => new Date().toISOString().slice(0,10);

export function drafts(day = today()) {
  assert.equal(digest, reviewed, 'Review modified sources and renew digest first');
  assert(day >= '2026-12-17' && day < cutoff, 'Reverify this batch before use');
  assert.equal(new Set(awards.map(a=>a.key)).size,awards.length);
  assert.equal(new Set(awards.map(a=>norm(a.provider+a.award+a.cycle))).size,awards.length);
  const groups = new Map();
  for (const a of awards) {
    if (a.hold) continue;
    assert(a.window === 'open' && day < a.deadline);
    const link = new URL(a.application_url);
    assert(link.protocol === 'https:' && !link.username && !link.password);
    const key = a.route === 'bf' ? 'bristol-ug' : a.key;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(a);
  }
  const rows = [...groups.values()].map(group => {
    const a = group[0];
    const multi = group.length > 1;
    const title = a.provider + ' — ' + (multi ? 'Think Big Undergraduate Scholarships' : a.award) + ' 2027';
    const detail = group.map(x => [x.award,x.programs,x.english,...Object.values(x.coverage),x.exclusions].join(' · '));
    return {
      title, organization:a.provider, country:a.country, country_code:a.code,
      status:'draft', is_featured:false, opportunity_type:'Scholarship',
      degree_level:a.degree, field_of_study:multi ? 'Multiple undergraduate disciplines' : a.programs,
      funding_type:a.funding==='Fully funded' ? 'Full' : 'Partial',
      funding_amount:a.funding+' — '+Object.values(a.coverage).join('; '), // itemise tuition AND living support; label+tuition alone is not Full
      application_url:a.application_url, deadline:a.deadline, deadline_note:a.deadline_note,
      eligibility_criteria:[a.eligibility,a.pakistan,a.fees],
      description:[...detail,'Reviewed '+a.verified_on,...new Set(group.flatMap(x=>x.sources))].join('\n')
    };
  });
  // Editorial ingest gate: generated drafts must pass the same
  // data-quality/funding gate as every other pathway. Status stays
  // 'draft'; error-severity issues fail loudly instead of emitting
  // drafts that could later be published mislabelled.
  const gated = batchDraftGate(rows, new Date(day + 'T00:00:00Z'));
  const blocked = gated.filter(g => g.blockers.length);
  assert(!blocked.length, 'Draft gate blocked: ' + blocked.map(g =>
    g.row.title + ' (' + g.blockers.map(b => b.code).join(', ') + ')').join('; '));
  return gated.map(g => g.row);
}

// Same institution and award in the same cycle. Shared portals are not identities.
function aliases(row) {
  const full = norm(row.title);
  const short = full.slice(norm(row.organization).length);
  assert(short.endsWith('2027'));
  return [full,short];
}
export function duplicate(candidate, existing) {
  const title = norm(existing.title || '');
  const [full,short] = aliases(candidate);
  if (title === full) return true;
  if (norm(existing.organization || '') !== norm(candidate.organization)) return false;
  return title === short || [full.slice(0,-4),short.slice(0,-4)].includes(title)
    && String(existing.deadline || '').slice(0,10) === candidate.deadline;
}

function matchingSQL() {
  const normalized = field => "regexp_replace(lower("+field+"), '[^a-z0-9]', '', 'g')";
  const title=normalized('o.title'), full=normalized('d.title');
  const provider=normalized('d.organization');
  const short='substr('+full+', length('+provider+')+1)';
  const same = `${title} = ${full} OR (
    ${normalized('o.organization')} = ${provider} AND (
      ${title} = ${short} OR (o.deadline::date = d.deadline::date AND
        ${title} IN (left(${full},-4), left(${short},-4)))
    )
  )`;
  return same;
}

// The result names only batch candidates. Existing titles, IDs and URLs stay private.
export function preflight(day = today()) {
  const data = JSON.stringify(drafts(day).map(({title,organization,deadline,application_url}) =>
    ({title,organization,deadline,application_url})));
  assert(!data.includes('$batch$'));
  return `BEGIN READ ONLY;
SET LOCAL statement_timeout = '15s';
SET LOCAL search_path = pg_catalog;
DO $guard$ BEGIN
  IF row_security_active('public.opportunities'::regclass)
    THEN RAISE EXCEPTION 'Cannot establish complete duplicate visibility'; END IF;
END $guard$;
WITH candidates AS (
  SELECT * FROM jsonb_to_recordset($batch$${data}$batch$::jsonb)
    AS batch(title text, organization text, deadline date, application_url text)
)
SELECT d.title AS candidate, (SELECT count(*) FROM public.opportunities) AS catalog_rows,
  count(*) FILTER (WHERE ${matchingSQL()}) AS matches,
  count(*) FILTER (WHERE o.application_url = d.application_url) AS shared_link_review,
  count(*) FILTER (WHERE lower(trim(o.organization)) = lower(trim(d.organization))) AS provider_review
FROM candidates d LEFT JOIN public.opportunities o ON true
GROUP BY d.title, d.organization, d.deadline, d.application_url ORDER BY d.title;
ROLLBACK;`;
}

export function sql(day = today(), approval) {
  if (approval !== undefined) assert.equal(approval,digest);
  const rows = drafts(day);
  const fields = Object.keys(rows[0]);
  const data = JSON.stringify(rows);
  assert(!data.includes('$batch$'));
  const same = matchingSQL();
  return `BEGIN ISOLATION LEVEL READ COMMITTED;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '10s';
SET LOCAL search_path = pg_catalog;
LOCK TABLE public.opportunities IN SHARE ROW EXCLUSIVE MODE;
DO $guard$ BEGIN
  IF (now() AT TIME ZONE 'UTC')::date NOT BETWEEN DATE '2026-12-17' AND DATE '2026-12-23'
    THEN RAISE EXCEPTION 'Expired research'; END IF;
  IF row_security_active('public.opportunities'::regclass)
    THEN RAISE EXCEPTION 'Cannot establish complete duplicate visibility'; END IF;
END $guard$;
WITH candidates AS (
  SELECT * FROM jsonb_populate_recordset(NULL::public.opportunities, $batch$${data}$batch$::jsonb)
)
INSERT INTO public.opportunities (${fields.join(',')})
SELECT ${fields.map(f=>'d.'+f).join(',')} FROM candidates d
WHERE d.status = 'draft' AND d.deadline::date > current_date
AND NOT EXISTS (SELECT 1 FROM public.opportunities o WHERE ${same})
RETURNING id, title, status;
${approval === undefined ? 'ROLLBACK' : 'COMMIT'};`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, arg, ...extra] = process.argv.slice(2);
  assert(!extra.length);
  if (mode === '--preflight-sql' && !arg) console.log(preflight());
  else if (mode === '--trial-sql' && !arg) console.log(sql());
  else if (mode === '--draft-sql' && arg) console.log(sql(today(),arg));
  else {
    assert(!mode || mode === '--compare');
    const existing = mode ? JSON.parse(readFileSync(arg,'utf8')) : [];
    assert(Array.isArray(existing) && (!mode || existing.length));
    assert(existing.every(e=>typeof e.title === 'string' && 'organization' in e && 'deadline' in e),
      'Comparison needs title, organization and deadline for every row');
    const matches = drafts().filter(row => existing.some(e=>duplicate(row,e)));
    console.log(JSON.stringify({digest, awards:awards.length,held:awards.filter(a=>a.hold).length,
      draftsBeforeConflictCheck:drafts().length, compared:existing.length,
      reviewMatches:matches.map(a=>a.title),writes:0},null,2));
    if (matches.length) process.exitCode=1;
  }
}
