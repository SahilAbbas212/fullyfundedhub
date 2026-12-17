import { fundingLabel } from '@/lib/catalog';
import { useParams, Link } from 'react-router-dom';
import DeadlineTools from '@/components/DeadlineTools';
import { applicationLink } from '@/lib/deadlines';
import CatalogError from '@/components/CatalogError';
import { useOpportunity, useRelated } from '@/hooks/useCatalog';
import CountdownBadge, { getDaysUntil, getDeadlineStatus } from '@/components/CountdownBadge';
import SaveButton from '@/components/SaveButton';
import OpportunityCard from '@/components/OpportunityCard';
import SEO from '@/components/SEO';
import { Building2, MapPin, GraduationCap, Wallet, ExternalLink, CheckCircle2, ArrowLeft, Calendar, Gift, ListChecks } from 'lucide-react';

export default function OpportunityDetail() {
  const { id } = useParams();
  const { data: opp, isPending: loading, isError, refetch } = useOpportunity(id);
  const relatedQuery = useRelated(opp);
  const related = relatedQuery.data || [];

  if (isError) {
    return <div className="max-w-4xl mx-auto px-4 py-20">
      <SEO title="Opportunity unavailable — FullyFundedHub" noindex />
      <CatalogError retry={refetch} label="this opportunity" />
    </div>;
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div role="status" aria-label="Loading opportunity" className="h-96 rounded-2xl glass-card animate-pulse" />
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <SEO title="Opportunity Not Found — FullyFundedHub" description="This opportunity doesn't exist or is no longer available." noindex />
        <p className="text-muted-foreground">Opportunity not found.</p>
        <Link to="/opportunities" className="mt-4 inline-block text-primary hover:underline">← Back to all opportunities</Link>
      </div>
    );
  }

  const flagUrl = opp.country_code ? `https://flagcdn.com/w80/${opp.country_code.toLowerCase()}.png` : null;
  const deadlineStatus = getDeadlineStatus(opp.deadline);
  const daysLeft = getDaysUntil(opp.deadline);
  const official = applicationLink(opp.application_url);
  const pageUrl = `https://fullyfundedhub.com/opportunities/${opp.id}`;

  // No official schema.org type exists for "scholarship." For internships, JobPosting is
  // the correct, Google-supported type. For scholarships, we stick to BreadcrumbList only
  // rather than force a mismatched type that could trigger structured-data errors.
  const jobPostingJsonLd = opp.opportunity_type === 'Internship' && !(daysLeft < 0) ? {
    '@type': 'JobPosting',
    title: opp.title,
    description: opp.description || `${opp.opportunity_type} at ${opp.organization || 'various organizations'} in ${opp.country || 'multiple countries'}. ${fundingLabel(opp)}.`,
    datePosted: opp.created_at || undefined,
    validThrough: opp.deadline ? opp.deadline.slice(0, 10) : undefined,
    employmentType: 'INTERN',
    hiringOrganization: {
      '@type': 'Organization',
      name: opp.organization || 'FullyFundedHub',
    },
    jobLocation: opp.country ? {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressCountry: opp.country },
    } : undefined,
    directApply: false,
  } : null;

  const breadcrumbJsonLd = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://fullyfundedhub.com/' },
      { '@type': 'ListItem', position: 2, name: 'Opportunities', item: 'https://fullyfundedhub.com/opportunities' },
      { '@type': 'ListItem', position: 3, name: opp.title, item: pageUrl },
    ],
  };

  const jsonLd = jobPostingJsonLd
    ? { '@context': 'https://schema.org', '@graph': [jobPostingJsonLd, breadcrumbJsonLd] }
    : { '@context': 'https://schema.org', ...breadcrumbJsonLd };

  return (
    <div>
      <SEO title={`${opp.title} — FullyFundedHub`} description={opp.description?.trim().replace(/\s+/g, ' ').slice(0, 160) || `${opp.opportunity_type} at ${opp.organization || 'various organizations'} in ${opp.country || 'multiple countries'}. ${fundingLabel(opp)}.`} jsonLd={jsonLd} />

      <div className="relative border-b border-white/5 bg-card/30 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-primary/10 blur-[100px]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link to="/opportunities" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> All opportunities
          </Link>

          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="flex-1 min-w-[280px]">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  opp.opportunity_type === 'Scholarship' ? 'bg-primary/15 text-primary border-primary/30' : 'bg-accent/15 text-emerald-400 border-accent/30'
                }`}>{opp.opportunity_type}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  opp.funding_type === 'Full' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>{fundingLabel(opp)}</span>
                {opp.is_featured && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-primary/15 text-primary border-primary/30">★ Featured</span>
                )}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">{opp.title}</h1>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
                {opp.organization && (
                  <span className="flex items-center gap-2"><Building2 className="w-4 h-4" /> {opp.organization}</span>
                )}
                {opp.degree_level && (
                  <span className="flex items-center gap-2"><GraduationCap className="w-4 h-4" /> {opp.degree_level}</span>
                )}
                {opp.field_of_study && (
                  <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {opp.field_of_study}</span>
                )}
              </div>
            </div>

            {/* PROMINENT COUNTRY FLAG — large badge on the hero */}
            {opp.country && (
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/15 shadow-xl shadow-black/30 glass-card">
                  {flagUrl ? (
                    <img src={flagUrl} alt={opp.country} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <MapPin className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <span className="text-xs font-semibold text-foreground/80 text-center max-w-[100px]">{opp.country}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 min-w-0 break-words space-y-8">
            <div className={`glass-card rounded-2xl p-6 border-l-4 ${
              deadlineStatus.tone === 'urgent' ? 'border-l-destructive' :
              deadlineStatus.tone === 'approaching' ? 'border-l-amber-500' :
              'border-l-accent'
            }`}>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <Calendar className="w-3.5 h-3.5" /> Application Deadline
                  </div>
                  <p className="font-heading text-2xl font-bold">
                    {opp.deadline ? new Date(opp.deadline.slice(0, 10)).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }) : (opp.deadline_note || 'Rolling')}
                  </p>
                </div>
                <div className="text-right">
                  {daysLeft !== null && daysLeft >= 0 && (
                    <>
                      <div className={`font-heading text-3xl font-bold ${
                        deadlineStatus.tone === 'urgent' ? 'text-destructive' :
                        deadlineStatus.tone === 'approaching' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>{daysLeft}</div>
                      <div className="text-xs text-muted-foreground">days remaining</div>
                    </>
                  )}
                </div>
              </div>
              {daysLeft !== null && daysLeft < 0 && (
                <p className="mt-3 text-sm text-amber-300">This deadline has passed. Check the provider’s site for the next intake.</p>
              )}
              <Link to={'/planner?item='+opp.id} className="plan-action mt-5">Check eligibility & track</Link>
              <DeadlineTools key={opp.id} opportunity={opp} url={pageUrl} />
            </div>

            {opp.description && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-3">Overview</h2>
                <div className="text-muted-foreground leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">
                  {opp.description.split('\n').map((line, index) => {
                    const url = applicationLink(line);
                    return url?.protocol === 'https:' && !/\s/.test(line)
                      ? <a key={index} className="block underline text-primary" href={url.href}
                          target="_blank" rel="noopener noreferrer">{line}</a>
                      : <span key={index}>{index > 0 && '\n'}{line}</span>;
                  })}
                </div>
              </div>
            )}

            {/* BENEFITS — new section */}
            {Array.isArray(opp.benefits) && opp.benefits.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
                  <Gift className="w-5 h-5 text-primary" /> Benefits
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {opp.benefits.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                      <div className="w-6 h-6 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <span className="text-sm leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Eligibility */}
            {Array.isArray(opp.eligibility_criteria) && opp.eligibility_criteria.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-4">Eligibility Criteria</h2>
                <ul className="space-y-3">
                  {opp.eligibility_criteria.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                      <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span className="text-sm leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* APPLICATION STEPS — new section, numbered timeline */}
            {Array.isArray(opp.application_steps) && opp.application_steps.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
                  <ListChecks className="w-5 h-5 text-accent" /> How to Apply
                </h2>
                <div className="relative space-y-1">
                  {opp.application_steps.map((step, i) => (
                    <div key={i} className="relative flex gap-4 pb-6 last:pb-0">
                      {i < opp.application_steps.length - 1 && (
                        <div className="absolute left-[15px] top-8 bottom-0 w-px bg-gradient-to-b from-accent/40 to-transparent" />
                      )}
                      <div className="relative z-10 w-8 h-8 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center flex-shrink-0 text-xs font-bold text-white shadow-lg shadow-accent/25">
                        {i + 1}
                      </div>
                      <div className="glass-card rounded-xl p-4 flex-1">
                        <p className="text-sm leading-relaxed">{step}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {opp.funding_amount && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-3">Funding Details</h2>
                <div className="glass-card rounded-xl p-5 flex items-start gap-3">
                  <Wallet className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{fundingLabel(opp)}</p>
                    <p className="text-sm text-muted-foreground mt-1">{opp.funding_amount}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0 break-words space-y-4">
            <div className="glass-card rounded-2xl p-6 lg:sticky lg:top-20">
              <div className="flex items-center justify-between mb-4">
                <CountdownBadge deadline={opp.deadline} deadlineNote={opp.deadline_note} />
                <SaveButton opportunityId={opp.id} />
              </div>

              {official && (
                <a
                  href={official.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-5 py-3.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
                >
                  {daysLeft !== null && daysLeft < 0 ? 'View official page' : 'Apply Now'} <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {official && <p className="mt-2 break-all text-center text-xs text-muted-foreground">
                Opens {official.hostname}
              </p>}

              <div className="mt-6 pt-6 border-t border-white/5 space-y-3 text-sm">
                {opp.organization && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Organization</span>
                    <span className="font-medium text-right">{opp.organization}</span>
                  </div>
                )}
                {opp.country && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Country</span>
                    <span className="font-medium">{opp.country}</span>
                  </div>
                )}
                {opp.degree_level && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Level</span>
                    <span className="font-medium">{opp.degree_level}</span>
                  </div>
                )}
                {opp.field_of_study && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Field</span>
                    <span className="font-medium text-right">{opp.field_of_study}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {relatedQuery.isError && <CatalogError retry={relatedQuery.refetch} label="related opportunities" />}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-heading text-2xl font-bold mb-6">Related opportunities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((r) => <OpportunityCard key={r.id} opportunity={r} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
