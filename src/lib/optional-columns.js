// Progressive fallback for optional columns that may not be migrated yet
// (e.g. `slug`, `benefits`, `application_steps` on opportunities).
//
// The previous hand-rolled chains stripped one column group at a time but
// reintroduced the other group on the next retry, so a schema missing BOTH
// the slug column and the optional detail columns failed outright. This
// helper tracks which optional columns are still present, removes only
// the column(s) a missing-column error actually names, and retries until
// the query succeeds, a non-missing-column error occurs (permission
// failures are never retried), or no optional columns remain to strip.

const MISSING_COLUMN_CODES = new Set(['42703', 'PGRST204']);

const errorText = (error) =>
  [error?.message, error?.details, error?.hint].filter(Boolean).join(' ');

/** True when a Supabase/PostgREST error means a column does not exist. */
export function isMissingColumnError(error) {
  const target = error?.cause && MISSING_COLUMN_CODES.has(error.cause.code)
    ? error.cause
    : error;
  return Boolean(target && MISSING_COLUMN_CODES.has(target.code));
}

/** Optional columns named by a missing-column error (possibly none, when
 *  the provider message does not identify the column). */
export function missingOptionalColumns(error, optional) {
  const target = error?.cause && MISSING_COLUMN_CODES.has(error.cause.code)
    ? error.cause
    : error;
  const text = errorText(target);
  return optional.filter((column) =>
    new RegExp(`\\b${column}\\b`).test(text));
}

export const splitColumns = (columns) =>
  String(columns).split(',').map((c) => c.trim()).filter(Boolean);

/**
 * Run `attempt(columns, presentOptional)` starting with base + all
 * optional columns. `attempt` returns a Supabase-style { data, error }
 * result or throws an error carrying code/cause (readPages style).
 * Returns the final result; rethrows the final error for throwing
 * attempts. Retries are bounded by the number of optional columns + 1.
 */
export async function queryWithOptionalColumns({ columns, optional = [], attempt }) {
  const base = splitColumns(columns);
  let present = [...optional];
  for (let tries = 0; tries <= optional.length; tries += 1) {
    let result;
    try {
      result = await attempt([...base, ...present].join(','), [...present]);
    } catch (error) {
      const next = nextPresent(error, present);
      if (!next) throw error;
      present = next;
      continue;
    }
    if (!result?.error) return result;
    const next = nextPresent(result.error, present);
    if (!next) return result;
    present = next;
  }
  // Unreachable: the loop returns/throws on its last iteration because
  // nextPresent is null once no optional columns remain.
  throw new Error('Optional-column fallback exhausted');
}

function nextPresent(error, present) {
  if (!present.length || !isMissingColumnError(error)) return null;
  const named = missingOptionalColumns(error, present);
  // Strip exactly what the error names; if it names none of the optional
  // columns, strip them all in one last attempt rather than guessing one
  // by one (a required column being missing then surfaces immediately).
  const remove = named.length ? named : present;
  const next = present.filter((column) => !remove.includes(column));
  return next.length === present.length ? null : next;
}
