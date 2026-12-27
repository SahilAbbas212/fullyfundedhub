import { memo } from 'react';
import { fundingLabel } from '@/lib/catalog';
import { opportunityPath } from '@/lib/slug';
import { Link } from 'react-router-dom';
import { Globe2, Building2, GraduationCap } from 'lucide-react';
import CountdownBadge from '@/components/CountdownBadge';
import SaveButton from '@/components/SaveButton';

function OpportunityCard({ opportunity }) {
  const isScholarship = opportunity.opportunity_type === 'Scholarship';

  return (
    <article
        className={`funding-card group relative glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-white/5 ${
          isScholarship
            ? 'hover:shadow-primary/20 hover:border-primary/30'
            : 'hover:shadow-accent/20 hover:border-accent/30'
        }`}
      >
        <div className="p-5 flex flex-col gap-3 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                isScholarship
                  ? 'bg-primary/15 text-primary border-primary/30'
                  : 'bg-accent/15 text-violet-300 border-accent/30'
              }`}>
                {opportunity.opportunity_type}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                fundingLabel(opportunity) === 'Fully funded'
                  ? 'award-full'
                  : 'award-other'
              }`}>
                {fundingLabel(opportunity)}
              </span>
            </div>
            <SaveButton className="relative z-10 shrink-0" opportunityId={opportunity.id} />
          </div>

          <div>
            <h3 className="font-heading text-lg font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
              <Link to={opportunityPath(opportunity)} className="after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-primary">
                {opportunity.title}
              </Link>
            </h3>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              {opportunity.organization || 'Various organizations'}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            {opportunity.country && <span className="inline-flex items-center gap-1"><Globe2 size={14}/>{opportunity.country}</span>}
            {opportunity.degree_level && (
              <span className="flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                {opportunity.degree_level}
              </span>
            )}
          </div>

          <div className="mt-auto pt-2 flex items-center justify-between">
            <CountdownBadge deadline={opportunity.deadline} deadlineNote={opportunity.deadline_note} />
            {opportunity.field_of_study && (
              <span className="text-xs text-muted-foreground truncate max-w-[50%]">{opportunity.field_of_study}</span>
            )}
          </div>
        </div>
      </article>
  );
}


export default memo(OpportunityCard);
