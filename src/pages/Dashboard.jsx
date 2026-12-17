import { useMemo } from 'react';
import { useSaved } from '@/hooks/useSaved';
import { useCatalog } from '@/hooks/useCatalog';
import CatalogError from '@/components/CatalogError';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import { useCurrentUser } from '@/hooks/useCurrentUser';
import OpportunityCard from '@/components/OpportunityCard';
import { getDaysUntil } from '@/components/CountdownBadge';
import SEO from '@/components/SEO';
import { Bookmark, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const { user, loading } = useCurrentUser();
  const { query } = useSaved(user?.id);
  const catalog = useCatalog(true);
  const opportunities = useMemo(() => {
    const ids = new Set(query.data?.map(row => row.opportunity_id));
    return (catalog.data || []).filter(row => ids.has(row.id));
  }, [catalog.data, query.data]);

  const sortedOpps = useMemo(() => {
    return [...opportunities].sort((a, b) => {
      const da = a.deadline ? getDaysUntil(a.deadline) : 9999;
      const db = b.deadline ? getDaysUntil(b.deadline) : 9999;
      return da - db;
    });
  }, [opportunities]);

  if (query.isError || catalog.isError) {
    return <CatalogError label="your saved opportunities" retry={() => {
      query.refetch();
      catalog.refetch();
    }} />;
  }

  if (loading || (user && (query.isPending || catalog.isPending))) {
    return (
      <>
        <SEO title="Dashboard — FullyFundedHub" description="Your saved opportunities and deadlines." noindex />
        <div className="max-w-5xl mx-auto px-4 py-20">
          <div className="h-64 rounded-2xl glass-card animate-pulse" />
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <SEO title="Dashboard — FullyFundedHub" description="Log in to view your saved opportunities and deadlines." noindex />
        <div className="max-w-md mx-auto px-4 py-20 text-center">
          <Bookmark className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h2 className="font-heading text-2xl font-bold">Log in to view your dashboard</h2>
          <p className="text-muted-foreground mt-2 text-sm">Save opportunities and track deadlines in one place.</p>
          <Link to="/login" className="mt-6 inline-block px-6 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold">Log in</Link>
        </div>
      </>
    );
  }

  const upcoming = sortedOpps.filter((o) => {
    const d = getDaysUntil(o.deadline);
    return d !== null && d >= 0 && d <= 14;
  });

  return (
    <>
    <SEO title="Dashboard — FullyFundedHub" description="Your saved opportunities, sorted by deadline urgency." noindex />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8"
      >
        <h1 className="font-heading text-4xl font-bold">My Dashboard</h1>
        <p className="text-muted-foreground mt-2">Your saved opportunities, sorted by deadline urgency.</p>
        <div className="dashboard-links">
          <Link to="/planner?view=Track"><span>My applications</span>Review stages & alerts →</Link>
          <Link to="/planner"><span>Explore matches</span>Compare scholarships →</Link>
        </div>
      </motion.div>

      {upcoming.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card rounded-2xl p-5 mb-8 border-l-4 border-l-amber-500"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-amber-400">Upcoming deadlines ({upcoming.length})</h3>
          </div>
          <div className="space-y-2">
            {upcoming.map((opp) => {
              const days = getDaysUntil(opp.deadline);
              return (
                <div key={opp.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link to={`/opportunities/${opp.id}`} className="hover:text-primary transition-colors truncate">{opp.title}</Link>
                  <span className={`font-semibold whitespace-nowrap ${days <= 7 ? 'text-destructive' : 'text-amber-400'}`}>
                    {days === 0 ? 'Today!' : `${days} day${days === 1 ? '' : 's'} left`}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {sortedOpps.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedOpps.map((opp, i) => (
            <motion.div
              key={opp.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
              className="relative group"
            >
              <OpportunityCard opportunity={opp} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl py-20 text-center">
          <Bookmark className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-heading text-xl font-bold">No saved opportunities yet</h3>
          <p className="text-muted-foreground mt-2 text-sm">Tap the heart icon on any listing to save it here.</p>
          <Link to="/opportunities" className="mt-6 inline-block px-6 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold">Browse opportunities</Link>
        </div>
      )}
    </div>
    </>
  );
}
