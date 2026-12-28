// Single source of truth for columns that anon / authenticated (non-admin)
// roles may SELECT. `opportunities.raw_notes` is internal editorial
// provenance and must never appear in a public/client query: RLS is
// row-level, so without column privileges it is readable on every
// published row via REST (verified 2026-12-28: 23/52 published rows).
//
// The companion unapplied migration
// (docs/raw-notes-column-privileges.sql) revokes table-level SELECT from
// anon/authenticated and grants exactly OPPORTUNITY_PUBLIC_COLUMNS.
// Code must deploy BEFORE that SQL runs; every query below already works
// under the restricted grant. Admins read raw_notes only through the
// is_admin()-gated RPC in that migration — never by granting the column
// to `authenticated`, which every signed-in student also holds.

/** All opportunity columns except raw_notes (live 22-column schema).
 *  `status` is included because public queries filter on it and Postgres
 *  requires SELECT privilege on columns referenced in WHERE/ORDER BY.
 *  `slug` is granted conditionally by the migration once that column
 *  exists; queries request it only via the optional-column fallback. */
export const OPPORTUNITY_PUBLIC_COLUMNS = [
  'id', 'title', 'organization', 'country', 'country_code',
  'opportunity_type', 'degree_level', 'field_of_study', 'funding_type',
  'funding_amount', 'deadline', 'deadline_note', 'application_url',
  'eligibility_criteria', 'description', 'benefits', 'application_steps',
  'is_featured', 'status', 'created_at', 'updated_at',
];

export const OPPORTUNITY_CARD_COLUMNS =
  'funding_amount,id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at';

export const OPPORTUNITY_DETAIL_COLUMNS =
  'id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at,description,application_url,eligibility_criteria,funding_amount';

/** Server-rendered detail document (api/document.js). */
export const OPPORTUNITY_DOCUMENT_COLUMNS =
  'id,title,country,organization,degree_level,field_of_study,funding_type,funding_amount,deadline,deadline_note,description,eligibility_criteria,application_url';

/** Admin list/form reads: every public column, still no raw_notes.
 *  The form fetches raw_notes separately via the admin RPC. */
export const OPPORTUNITY_ADMIN_COLUMNS = OPPORTUNITY_PUBLIC_COLUMNS.join(',');

export const BLOG_PUBLIC_COLUMNS =
  'id,title,excerpt,content,cover_image_url,created_at,updated_at,author,category,published';
