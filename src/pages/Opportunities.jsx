import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CatalogError from '@/components/CatalogError';
import { inWindow, windows } from '@/lib/deadlines';
import { useCatalog } from '@/hooks/useCatalog';
import { byDeadline, daysUntil, filterKeys, matches, directorySearchMetadata, searchExamples } from '@/lib/catalog';
import OpportunityCard from '@/components/OpportunityCard';
import CustomSelect from '@/components/CustomSelect';
import SEO from '@/components/SEO';
import { Search, SlidersHorizontal, X, Inbox, Clock } from 'lucide-react';

const DEGREE_LEVELS = ['Undergraduate', 'Masters', 'PhD', 'All Levels'];
const FUNDING_TYPES = ['Full', 'Full tuition', 'Partial', 'Need-based financial aid'];
const OPP_TYPES = ['Scholarship', 'Internship'];

export default function Opportunities() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: opportunities = [], isPending: loading, isError, refetch } = useCatalog();
  const search = searchParams.get('q') || '';
  const filters = useMemo(() => Object.fromEntries(
    filterKeys.map(key => [key, searchParams.get(key) || ''])
  ), [searchParams]);
  const sortByDeadline = searchParams.get('sort') !== 'latest';
  const due = windows.find(([key]) => key === searchParams.get('due'))?.[0] || '';
  const [archive, setArchive] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const countries = useMemo(() => {
    return [...new Set(opportunities.map((o) => o.country).filter(Boolean))].sort();
  }, [opportunities]);

  // Active (non-expired) counts per type, so the Scholarship/Internship
  // filter shows real inventory instead of a bare label.
  const typeCounts = useMemo(() => {
    const counts = {};
    for (const row of opportunities) {
      if (row.opportunity_type && !(daysUntil(row.deadline) < 0)) {
        counts[row.opportunity_type] = (counts[row.opportunity_type] || 0) + 1;
      }
    }
    return counts;
  }, [opportunities]);

  const fields = useMemo(() => {
    return [...new Set(opportunities.map((o) => o.field_of_study).filter(Boolean))].sort();
  }, [opportunities]);

  const { activeListings, expiredListings } = useMemo(() => {
    const activeListings = [];
    const expiredListings = [];
    const sorted = opportunities.filter(row => inWindow(row.deadline, due) && matches(row, filters, search));
    sorted.sort(sortByDeadline ? byDeadline : (a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    for (const row of sorted) {
      (daysUntil(row.deadline) < 0 ? expiredListings : activeListings).push(row);
    }
    return { activeListings, expiredListings };
  }, [opportunities, filters, search, sortByDeadline, due]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => setSearchParams({});
  const hasActiveFilters = Object.values(filters).some(Boolean) || search || due;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SEO {...directorySearchMetadata} canonicalPath="/opportunities" noindexFollow={searchParams.size > 0} />

      <div className="mb-8">
        <p className="eyebrow mb-3">Funding directory</p><h1 className="font-heading text-4xl font-bold">All Opportunities</h1>
        <Link className="inline-block text-primary mt-3 underline underline-offset-4" to="/planner">Find matches and compare funding →</Link> <Link className="inline-block mt-3 sm:ml-5 underline underline-offset-4" to="/guides">Explore scholarship guides</Link>
        <p className="text-muted-foreground mt-2">Check the provider’s requirements and closing time before applying.</p>
      </div>

      {hasActiveFilters && <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Active filters">
        {Object.entries({...filters, due}).filter(([,value]) => value).map(([key,value]) => {
          const label = key==='due' ? windows.find(([k])=>k===value)?.[1] : value;
          return <button key={key} className="filter-token" onClick={()=>updateFilter(key,'')} aria-label={'Remove '+label}>
            <span className="truncate">{label}</span><X size={14}/>
          </button>;
        })}
      </div>}
      {/* Search + sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text" aria-label="Search opportunities"
            value={search}
            onChange={(e) => updateFilter('q', e.target.value)}
            placeholder="Search degrees, subjects, countries or universities…"
            className="w-full pl-11 pr-4 py-3 rounded-xl glass-card border border-white/10 outline-none text-sm focus:border-primary/40 transition-colors"
          />
        </div>
        <button
          aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}
          className="sm:hidden flex items-center justify-center gap-2 px-4 py-3 rounded-xl glass-card text-sm font-medium"
        >
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
        <label className="flex items-center gap-2 px-4 py-3 rounded-xl glass-card text-sm cursor-pointer whitespace-nowrap">
          <input
            type="checkbox"
            checked={sortByDeadline}
            onChange={(e) => updateFilter('sort', e.target.checked ? '' : 'latest')}
            className="accent-primary"
          />
          Deadline (soonest)
        </label>
      </div>

      <div role="group" aria-label="Search examples" className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Try:</span>
        {searchExamples.map(example => (
          <button type="button" key={example} aria-pressed={search === example}
            onClick={() => updateFilter('q', search === example ? '' : example)}
            className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary">
            {example}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Deadline window" className="mb-7 flex flex-wrap items-center gap-2">
        <span className="mr-2 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Clock size={16} /> Deadline
        </span>
        {windows.map(([key, label]) => (
          <button type="button" key={key} aria-pressed={due === key}
            onClick={() => updateFilter('due', key)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary ${due === key
              ? 'border-primary/40 bg-primary/15 text-primary'
              : 'border-white/10 text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Filters sidebar */}
        <aside className={`${showFilters ? 'block' : 'hidden'} sm:block w-full sm:w-64 flex-shrink-0`}>
          <div className="glass-card rounded-2xl p-5 sm:sticky sm:top-20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm">Filters</h2>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-primary hover:underline flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear
                </button>
              )}
            </div>

            <FilterGroup label="Type">
              <PillSelect options={OPP_TYPES} counts={typeCounts} value={filters.opportunity_type} onChange={(v) => updateFilter('opportunity_type', v)} />
            </FilterGroup>
            <FilterGroup label="Degree Level">
              <PillSelect options={DEGREE_LEVELS} value={filters.degree_level} onChange={(v) => updateFilter('degree_level', v)} />
            </FilterGroup>
            <FilterGroup label="Funding">
              <PillSelect options={FUNDING_TYPES} value={filters.funding_type} onChange={(v) => updateFilter('funding_type', v)} />
            </FilterGroup>
            <FilterGroup label="Country">
              <CustomSelect value={filters.country} onChange={(v) => updateFilter('country', v)} options={countries} placeholder="All countries" />
            </FilterGroup>
            <FilterGroup label="Field of Study">
              <CustomSelect value={filters.field_of_study} onChange={(v) => updateFilter('field_of_study', v)} options={fields} placeholder="All fields" />
            </FilterGroup>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <p role="status" className="text-sm text-muted-foreground mb-4">{isError ? null : loading ? 'Loading…' : `${activeListings.length} active opportunit${activeListings.length === 1 ? 'y' : 'ies'} found`}</p>

          {isError ? <CatalogError retry={refetch} /> : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => <div key={i} className="h-64 rounded-2xl glass-card animate-pulse" />)}
            </div>
          ) : activeListings.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {activeListings.map((opp) => <OpportunityCard key={opp.id} opportunity={opp} />)}
              </div>

              {expiredListings.length > 0 && (
                <div className="mt-12 pt-8 border-t border-white/5">
                  <button className="plan-action" aria-expanded={archive} onClick={() => setArchive(!archive)}>
                    <Clock size={16}/> {archive ? 'Hide' : 'Show'} expired opportunities ({expiredListings.length})
                  </button>
                  {archive && <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-5">
                    {expiredListings.map((opp) => <OpportunityCard key={opp.id} opportunity={opp} />)}
                  </div>}
                </div>
              )}
            </>
          ) : expiredListings.length > 0 ? (
            <>
              <div className="glass-card rounded-2xl py-12 text-center mb-8">
                <Inbox className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-muted-foreground">No active opportunities match your filters.</p>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="mt-4 text-sm text-primary hover:underline">Clear filters</button>
                )}
              </div>
              <div className="flex items-center gap-2 mb-5">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <h2 className="font-heading text-xl font-bold text-muted-foreground">Expired ({expiredListings.length})</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {expiredListings.map((opp) => <OpportunityCard key={opp.id} opportunity={opp} />)}
              </div>
            </>
          ) : (
            <div className="glass-card rounded-2xl py-20 text-center">
              <Inbox className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground">{hasActiveFilters ? 'No opportunities match your search. Try a shorter keyword or clear filters.' : 'No published opportunities yet.'}</p>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="mt-4 text-sm text-primary hover:underline">Clear filters</button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }) {
  return (
    <div className="mb-5">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
      {children}
    </div>
  );
}

function PillSelect({ options, value, onChange, counts = undefined }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        aria-pressed={!value} onClick={() => onChange('')}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${!value ? 'bg-primary text-primary-foreground' : 'bg-background/40 text-muted-foreground hover:text-foreground border border-white/10'}`}
      >
        All
      </button>
      {options.map((opt) => (
        <button
          key={opt} aria-pressed={value === opt}
          aria-label={counts ? `${opt} (${counts[opt] || 0} active)` : opt}
          onClick={() => onChange(opt === value ? '' : opt)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${value === opt ? 'bg-primary text-primary-foreground' : 'bg-background/40 text-muted-foreground hover:text-foreground border border-white/10'}`}
        >
          {opt}{counts ? <span aria-hidden="true" className="opacity-70"> ({counts[opt] || 0})</span> : null}
        </button>
      ))}
    </div>
  );
}


