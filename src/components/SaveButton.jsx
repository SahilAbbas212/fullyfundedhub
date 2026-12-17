import { useSaved } from '@/hooks/useSaved';
import { Heart } from 'lucide-react';

import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNavigate } from 'react-router-dom';

export default function SaveButton({ opportunityId, className = '' }) {
  const { user, loading } = useCurrentUser();
  const navigate = useNavigate();
  const { query, mutation } = useSaved(user?.id);
  const saved = query.data?.some(row => row.opportunity_id === opportunityId);
  const handleClick = () => {
    if (!user) return navigate('/login?next=' + encodeURIComponent(window.location.pathname + window.location.search));
    if (query.isError) return query.refetch();
    mutation.mutate(opportunityId);
  };
  const failed = query.isError || mutation.isError;
  return (
    <>
    <button
      onClick={handleClick}
      disabled={loading || (Boolean(user) && query.isPending) || mutation.isPending}
      aria-pressed={Boolean(saved)}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300 ${
        saved
          ? 'bg-primary/20 border-primary/40 text-primary'
          : 'bg-background/40 border-white/10 text-muted-foreground hover:text-primary hover:border-primary/30'
      } ${className}`}
      aria-label={query.isError ? 'Retry loading saved opportunities' : saved ? 'Remove from saved' : 'Save opportunity'}
    >
      <Heart className={`w-4 h-4 transition-transform ${saved ? 'fill-primary scale-110' : ''}`} />
    </button>
    {failed && <span role="alert" className="text-xs text-red-300">Couldn’t sync. Retry.</span>}
    </>
  );
}