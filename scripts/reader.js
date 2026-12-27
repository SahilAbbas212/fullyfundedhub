import { createClient } from '@supabase/supabase-js';
import { readPages } from '../src/lib/catalog.js';
export function reader(env) {
  const url = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (
    !/^https:\/\/[a-z0-9.-]+\/?$/i.test(url || '') ||
    !/^sb_publishable_[\w-]+$/.test(key || '')
  ) {
    throw new Error(
      'Set the HTTPS project URL and publishable key in the Vite environment.',
    );
  }
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) => {
        if (!['GET', 'HEAD'].includes(init?.method || 'GET'))
          throw new Error('Read-only check');
        return fetch(input, {
          ...init,
          redirect: 'error',
          signal: AbortSignal.timeout(12000),
        });
      },
    },
  });
}

export function publishedPages(client, table, columns) {
  const isBlog = table === 'blog_posts';
  return readPages((from, to) =>
    client
      .from(table)
      .select(columns, { count: 'exact' })
      .eq(isBlog ? 'published' : 'status', isBlog ? true : 'published')
      .order('id')
      .range(from, to),
  );
}

import { isMissingSlugColumn } from '../src/lib/slug.js';
// Select slug when the column exists; transparently retry without it while
// the slug migration is unapplied.
export async function publishedPagesMaybeSlug(client, table, columns) {
  try {
    return await publishedPages(client, table, columns + ',slug');
  } catch (error) {
    if (isMissingSlugColumn(error) || isMissingSlugColumn(error?.cause)) {
      return publishedPages(client, table, columns);
    }
    throw error;
  }
}
