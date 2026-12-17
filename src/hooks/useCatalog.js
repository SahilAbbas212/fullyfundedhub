import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/api/supabaseClient';
import { readPages } from '@/lib/catalog';

const cards = 'funding_amount,id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at';
const detailFields = 'id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at,description,application_url,eligibility_criteria,funding_amount';
const fullDetails = 'id,title,organization,country,country_code,degree_level,field_of_study,opportunity_type,funding_type,deadline,deadline_note,is_featured,created_at,description,application_url,eligibility_criteria,funding_amount,application_steps,benefits';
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
    queryFn: ({ signal }) => readPages((from, to) =>
      published(home ? cards : cards + ',description,eligibility_criteria', { count: 'exact' })
        .order('id').range(from, to).abortSignal(request(signal))
    ),
  });
}

export function useOpportunity(id) {
  return useQuery({
    queryKey: ['public-detail', id],
    staleTime: 60000,
    retry: false,
    queryFn: async ({ signal }) => {
      const find = (includeLists) => (includeLists
        ? supabase.from('opportunities').select(fullDetails)
        : supabase.from('opportunities').select(detailFields))
        .eq('status', 'published').eq('id', id).abortSignal(request(signal)).maybeSingle();
      let { data, error } = await find(true);
      // Older schemas may omit the optional lists. Never retry a permission failure.
      if (error?.code === '42703' && /application_steps|benefits/.test(error.message)) {
        ({ data, error } = await find(false));
      }
      if (error) throw new Error('Details unavailable');
      return data ? { benefits: [], application_steps: [], ...data } : null;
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
      const { data, error } = await supabase.from('opportunities').select(cards).eq('status', 'published').eq('field_of_study', opp.field_of_study)
        .neq('id', opp.id).order('created_at', { ascending: false }).limit(3).abortSignal(request(signal));
      if (error) throw new Error('Related opportunities unavailable');
      return data;
    },
  });
}
