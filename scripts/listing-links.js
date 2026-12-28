// Crawler-visible listing links for the prerendered /opportunities and
// /blog initial HTML. Retrieval is best-effort for page emission but must
// NEVER fail silently: every failure is logged as a build error, zero-row
// results warn (a common symptom of missing build env or anon RLS denying
// published rows), and build-pages writes the counts/errors to
// dist/build-status.json so the outcome is inspectable after the build.
import { escapeHtml as esc } from './document.js';
import { recordPath } from '../src/lib/slug.js';

const HINT = 'check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the build environment and the anon RLS SELECT policy for published rows';

function sectionHtml(section, heading, rows) {
  const item = (row) => {
    const extra = section === 'opportunities'
      ? [row.country, row.degree_level, row.deadline ? 'deadline ' + String(row.deadline).slice(0, 10) : '']
        .filter(Boolean).join(' · ')
      : '';
    return '<li><a href="' + recordPath(section, row) + '">' + esc(row.title) + '</a>'
      + (extra ? ' — ' + esc(extra) : '') + '</li>';
  };
  return '<h2>' + heading + '</h2><ul>' + rows.map(item).join('') + '</ul>';
}

/**
 * Load both listings independently: one section failing must not blank
 * the other. Returns html/items per section plus a status object with
 * emitted link counts and per-section errors.
 */
export async function collectListingLinks({ loadOpportunities, loadPosts, logger = console }) {
  const [opps, posts] = await Promise.allSettled([loadOpportunities(), loadPosts()]);
  const sections = {};
  const errors = [];
  const warnings = [];
  const resolve = (name, settled) => {
    if (settled.status === 'rejected') {
      const message = String(settled.reason?.message || settled.reason || 'unknown error');
      sections[name] = { links: 0, error: message };
      errors.push({ section: name, message });
      logger.error(`[build-pages] ERROR: ${name} listing retrieval failed (${message}); `
        + `crawler-visible ${name} links will be MISSING from initial HTML — ${HINT}.`);
      return [];
    }
    const rows = Array.isArray(settled.value) ? settled.value : [];
    sections[name] = { links: rows.length, error: null };
    if (!rows.length) {
      const message = `${name} listing returned 0 published rows; initial HTML will contain no ${name} links`;
      warnings.push({ section: name, message });
      logger.warn(`[build-pages] WARNING: ${message} — if published rows exist, ${HINT}.`);
    }
    return rows;
  };
  const oppRows = resolve('opportunities', opps);
  const postRows = resolve('blog', posts);
  const status = {
    ok: errors.length === 0,
    opportunityLinks: sections.opportunities.links,
    blogLinks: sections.blog.links,
    sections,
    errors,
    warnings,
  };
  if (status.ok) {
    logger.log(`[build-pages] listing links emitted: opportunities=${status.opportunityLinks} blog=${status.blogLinks}`);
  }
  return {
    opportunities: oppRows.length ? sectionHtml('opportunities', 'Current opportunities', oppRows) : '',
    blog: postRows.length ? sectionHtml('blog', 'Latest articles', postRows) : '',
    opportunityItems: oppRows.map((o) => [o.title, recordPath('opportunities', o)]),
    blogItems: postRows.map((b) => [b.title, recordPath('blog', b)]),
    status,
  };
}

/** Status artifact written to dist/build-status.json. Env is reported as
 *  configured/not-configured booleans only — never values. */
export function buildStatusArtifact(status, env = {}, now = new Date()) {
  return {
    generatedAt: now.toISOString(),
    listingLinks: status,
    env: {
      viteSupabaseUrlConfigured: Boolean(env.VITE_SUPABASE_URL?.trim()),
      viteSupabasePublishableKeyConfigured: Boolean(env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()),
    },
  };
}
