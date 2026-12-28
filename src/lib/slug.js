// Slug infrastructure for opportunity/blog URLs.
//
// Goal: stop minting new UUID URLs once the additive `slug` column exists
// (see docs/slug-migration.sql — NOT applied by this branch), while every
// existing UUID URL keeps working (api/document.js 301s UUID -> slug when a
// slug is present, and serves the UUID URL unchanged until then).
//
// Rules (implementation-spec item 1): slug generated at creation, reserved
// words rejected, collisions go to an editorial queue — never a silent "-2".

export const RESERVED_SLUGS = new Set([
  'admin', 'api', 'blog', 'opportunities', 'guides', 'about', 'contact',
  'faq', 'privacy', 'terms', 'disclaimer', 'cookie-policy', 'advertising',
  'editorial-policy', 'login', 'register', 'dashboard', 'planner',
  'forgot-password', 'reset-password', 'new', 'edit', 'sitemap', 'robots',
]);

const UUID_RE = /^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
export const isUuid = (value) => UUID_RE.test(String(value ?? ''));

export function slugifyTitle(title, maxLength = 80) {
  const slug = String(title ?? '')
    .replace(/[ıİ]/g, 'i').replace(/ß/g, 'ss').replace(/[æÆ]/g, 'ae')
    .replace(/[øØ]/g, 'o').replace(/[đĐ]/g, 'd').replace(/[łŁ]/g, 'l')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (slug.length <= maxLength) return slug;
  const cut = slug.slice(0, maxLength);
  const lastDash = cut.lastIndexOf('-');
  return (lastDash > 20 ? cut.slice(0, lastDash) : cut).replace(/-+$/, '');
}

export function isValidSlug(slug) {
  return (
    typeof slug === 'string' &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&
    slug.length >= 3 &&
    slug.length <= 100 &&
    !isUuid(slug) &&
    !RESERVED_SLUGS.has(slug)
  );
}

/** Canonical public path for a row: slug when present+valid, else UUID. */
export function recordPath(section, row) {
  const key = row && isValidSlug(row.slug) ? row.slug : row?.id;
  return `/${section}/${key}`;
}
export const opportunityPath = (row) => recordPath('opportunities', row);
export const blogPath = (row) => recordPath('blog', row);

/**
 * Plan slug assignments for a set of rows (backfill / redirect-map input).
 * Returns { assignments: [{id, slug}], conflicts: [{id, title, slug, reason}] }.
 * Collisions and reserved/invalid slugs are conflicts for editorial review;
 * this function never invents a numeric suffix.
 */
export function planSlugs(rows) {
  const taken = new Map();
  for (const row of rows) {
    if (isValidSlug(row.slug)) taken.set(row.slug, row.id);
  }
  const assignments = [];
  const conflicts = [];
  for (const row of rows) {
    if (isValidSlug(row.slug)) continue;
    const slug = slugifyTitle(row.title);
    if (!isValidSlug(slug)) {
      conflicts.push({ id: row.id, title: row.title, slug, reason: 'invalid-or-reserved' });
    } else if (taken.has(slug) && taken.get(slug) !== row.id) {
      conflicts.push({ id: row.id, title: row.title, slug, reason: 'collision' });
    } else {
      taken.set(slug, row.id);
      assignments.push({ id: row.id, slug });
    }
  }
  return { assignments, conflicts };
}

/** True when a Supabase/PostgREST error means the slug column is absent. */
export function isMissingSlugColumn(error) {
  return Boolean(
    error &&
      (error.code === '42703' || error.code === 'PGRST204') &&
      /slug/.test(error.message || ''),
  );
}

/**
 * Single-hop redirect decision for a detail request. Returns the slug path
 * only when a UUID was requested and the row has a valid slug; slug requests
 * and slug-less rows serve 200. The target is never a UUID, so the redirect
 * cannot chain or loop.
 */
export function detailRedirect(section, requestedId, row) {
  // Only a genuine, valid slug is a redirect target. A slug-less row (or a
  // row missing its id) must serve 200 at the requested UUID URL — never
  // redirect to a fabricated path such as /blog/undefined.
  if (!row || !isUuid(requestedId) || !isValidSlug(row.slug)) return null;
  return `/${section}/${row.slug}`;
}
