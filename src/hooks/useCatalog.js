import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/api/supabaseClient';
import { readPages } from '@/lib/catalog';
import { isUuid } from '@/lib/slug';
import { queryWithOptionalColumns } from '@/lib/optional-columns';

const cards = 'funding_amount,id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at';
const detailFields = 'id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at,description,application_url,eligibility_criteria,funding_amount';
/** @param {string} columns @param {{count: 'exact'}} [options] */
const published = (columns, options) => supabase.from('opportunities').select(columns, options).eq('status', 'published');
const request = signal => typeof AbortSignal.any === 'function'
  ? AbortSignal.any([signal, AbortSignal.timeout(12000)])
  : signal;

export function useCatalog(home = false) {
  return useQuery({
    queryKey: ['published', home ? 'home' : 'directory'],
    staleTime: 60000,
    retry: false,
    queryFn: async ({ signal }) => {
      const base = home ? cards : cards + ',description,eligibility_criteria';
      const { data } = await queryWithOptionalColumns({
        columns: base,
        optional: ['slug'],
        attempt: async (columns) => ({
          data: await readPages((from, to) =>
            published(columns, { count: 'exact' })
              .order('id').range(from, to).abortSignal(request(signal))),
        }),
      });
      return data;
    },
  });
}

export function useOpportunity(id) {
  return useQuery({
    queryKey: ['public-detail', id],
    staleTime: 60000,
    retry: false,
    queryFn: async ({ signal }) => {
      // Slug and the optional detail lists may each be unmigrated, in any
      // combination; strip whichever the schema actually lacks. A slug
      // URL cannot exist before the slug column, so it resolves to null.
      const { data, error } = await queryWithOptionalColumns({
        columns: detailFields,
        optional: ['application_steps', 'benefits', 'slug'],
        attempt: (columns, present) => {
          if (!isUuid(id) && !present.includes('slug')) {
            return Promise.resolve({ data: null, error: null });
          }
          return supabase.from('opportunities')
            .select(columns)
            .eq('status', 'published').eq(isUuid(id) ? 'id' : 'slug', id)
            .abortSignal(request(signal)).maybeSingle();
        },
      });
      if (error) throw new Error('Details unavailable');
      return data ? { benefits: [], application_steps: [], .../** @type {any} */ (data) } : null;
    },
  });
}

export function useRelated(opp) {
  return useQuery({
    staleTime: 60000,
    queryKey: ['related', opp?.id, opp?.field_of_study],
    enabled: Boolean(opp?.field_of_study),
    retry: false,
    queryFn: async ({ signal }) => {
      const { data, error } = await queryWithOptionalColumns({
        columns: cards,
        optional: ['slug'],
        attempt: (columns) => supabase.from('opportunities').select(columns).eq('status', 'published').eq('field_of_study', opp.field_of_study)
          .neq('id', opp.id).order('created_at', { ascending: false }).limit(3).abortSignal(request(signal)),
      });
      if (error) throw new Error('Related opportunities unavailable');
      return /** @type {any[]} */ (data || []);
    },
  });
}
