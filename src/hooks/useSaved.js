import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/api/supabaseClient';
import { readPages } from '@/lib/catalog';

export function useSaved(userId) {
  const client = useQueryClient();
  const key = ['saved', userId];
  const query = useQuery({
    queryKey: key,
    enabled: Boolean(userId),
    staleTime: 30000,
    gcTime: 0,
    retry: false,
    queryFn: ({ signal }) => readPages((from, to) =>
      supabase.from('saved_opportunities')
        .select('id,opportunity_id', { count: 'exact' })
        .eq('user_id', userId).order('id').range(from, to).abortSignal(signal)),
  });
  const mutation = useMutation({
    mutationFn: async (opportunityId) => {
      if (!userId || !query.data) throw new Error('Sign in to manage saved opportunities.');
      const existing = query.data.find(row => row.opportunity_id === opportunityId);
      const table = supabase.from('saved_opportunities');
      const action = existing
        ? table.delete().eq('id', existing.id).eq('user_id', userId)
        : table.insert({ user_id: userId, opportunity_id: opportunityId });
      const { data, error } = await action.select('id,opportunity_id').single();
      if (error || !data) throw new Error('Unable to update saved opportunities.');
      return { existing, data };
    },
    onSuccess: async ({ existing, data }) => {
      await client.cancelQueries({ queryKey: key });
      client.setQueryData(key, rows => {
        if (!Array.isArray(rows)) return undefined;
        const other = rows.filter(row => row.opportunity_id !== data.opportunity_id);
        return existing ? other : [...other, data];
      });
    },
  });
  return { query, mutation };
}
