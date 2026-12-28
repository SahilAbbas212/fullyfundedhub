import ApplicationTutorial from '@/components/ApplicationTutorial';
import { tutorialForListing } from '@/content/tutorials';
import { applicationChecks } from '@/lib/applicationChecks';
import { useState } from 'react';
import { opportunitySummary } from '@/lib/description';
import { detailSections, documentChecklist, fundingRows, overviewFacts, sourceReview } from '@/lib/opportunity-detail';
import { fundingLabel } from '@/lib/catalog';
import { opportunityPath } from '@/lib/slug';
import { useParams, Link } from 'react-router-dom';
import DeadlineTools from '@/components/DeadlineTools';
import { applicationLink } from '@/lib/deadlines';
import CatalogError from '@/components/CatalogError';
import { useOpportunity, useRelated } from '@/hooks/useCatalog';
import CountdownBadge, { getDaysUntil, getDeadlineStatus } from '@/components/CountdownBadge';
import SaveButton from '@/components/SaveButton';
import OpportunityCard from '@/components/OpportunityCard';
import SEO from '@/components/SEO';
import { guidesForOpportunity, guidePath } from '@/content/guides';
import { seoTitle } from '@/lib/metadata';
import { breadcrumbList, graph, webPage } from '@/lib/structured-data';
import { Building2, MapPin, GraduationCap, Wallet, ExternalLink, CheckCircle2, ArrowLeft, Calendar, Gift, ListChecks, ShieldCheck, Share2, Scale, FileCheck2 } from 'lucide-react';

export default function OpportunityDetail() {
  const { id } = useParams();
  const { data: opp, isPending: loading, isError, refetch } = useOpportunity(id);
  const relatedQuery = useRelated(opp);
  const related = relatedQuery.data || [];
  const [shareState, setShareState] = useState('idle');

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

  const review = sourceReview(opp);
  const facts = overviewFacts(opp);
  const funding = fundingRows(opp);
  const checklist = documentChecklist(opp);
  const sections = detailSections(opp);
  const deadlineStatus = getDeadlineStatus(opp.deadline);
  const daysLeft = getDaysUntil(opp.deadline);
  const checks = applicationChecks(opp);
  const official = applicationLink(opp.application_url);
  const pageUrl = `https://fullyfundedhub.com${opportunityPath(opp)}`;
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: opp.title, url: pageUrl }); setShareState('shared'); }
      else { await navigator.clipboard.writeText(pageUrl); setShareState('copied'); }
    } catch { setShareState('idle'); }
  };

  // The directory cannot reliably establish all job posting requirements.
  const jsonLd = graph(
    webPage({ name: opp.title, path: opportunityPath(opp), description: opportunitySummary(opp) }),
    breadcrumbList([['Home', '/'], ['Opportunities', '/opportunities'], [opp.title, opportunityPath(opp)]]),
  );

  return (
    <div>
      <SEO title={seoTitle(opp.title)} description={opportunitySummary(opp)} canonicalPath={opportunityPath(opp)} jsonLd={jsonLd} />

      <div className="detail-banner relative border-b border-white/5 overflow-hidden">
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
                <CountdownBadge deadline={opp.deadline} deadlineNote={opp.deadline_note} />
                {review && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-accent/10 text-emerald-400 border-accent/30">
                    <ShieldCheck className="w-3.5 h-3.5" /> Source reviewed {review.reviewed}
                  </span>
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

            {opp.country && <span className="inline-flex items-center gap-2 rounded-full glass-card px-4 py-2 text-sm">
              <MapPin size={16} className="text-primary"/>{opp.country}
            </span>}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 min-w-0 break-words space-y-8">
            <section id="overview" aria-labelledby="overview-heading" className="glass-card rounded-2xl p-6 scroll-mt-24">
              <h2 id="overview-heading" className="font-heading text-xl font-bold mb-4">Overview</h2>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-xs uppercase tracking-wider text-muted-foreground">{fact.label}</dt>
                    <dd className="mt-1 text-sm font-medium">{fact.value}</dd>
                  </div>
                ))}
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">Deadline status</dt>
                  <dd className="mt-1"><CountdownBadge deadline={opp.deadline} deadlineNote={opp.deadline_note} /></dd>
                </div>
              </dl>
              {review ? (
                <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Checked against the official source on {review.reviewed}.</span>
                  <Link className="underline underline-offset-4" to="/editorial-policy">How we check sources</Link>
                </p>
              ) : (
                <p className="mt-5 text-sm text-muted-foreground">
                  Review date unavailable — confirm current terms on the official page before applying.{' '}
                  <Link className="underline underline-offset-4" to="/editorial-policy">How we check sources</Link>
                </p>
              )}
            </section>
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

            {checks.length > 0 && (
              <section className="rounded-xl border p-5">
                <h2 className="font-heading text-xl font-bold">What to confirm before applying</h2>
                <ul className="list-disc pl-5 mt-3 space-y-2">{checks.map(check => <li key={check}>{check}</li>)}</ul>
              </section>
            )}
            <Link className="block text-primary underline" to="/guides/pakistan">Applying from Pakistan? Check nomination and document requirements</Link>
            {opp.description && (
              <section id="about" aria-labelledby="about-heading" className="scroll-mt-24">
                <h2 id="about-heading" className="font-heading text-xl font-bold mb-3">About this opportunity</h2>
                {official && <p className="source-note">Check current terms at <a className="underline" href={official.href} target="_blank" rel="noopener noreferrer">{official.hostname}</a></p>}
                <div className="text-muted-foreground leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">
                  {opp.description.split('\n').map((line, index) => {
                    const url = applicationLink(line);
                    return url?.protocol === 'https:' && !/\s/.test(line)
                      ? <a key={index} className="block underline text-primary" href={url.href}
                          target="_blank" rel="noopener noreferrer">{line}</a>
                      : <span key={index}>{index > 0 && '\n'}{line}</span>;
                  })}
                </div>
              </section>
            )}

            {/* BENEFITS — new section */}
            {Array.isArray(opp.benefits) && opp.benefits.length > 0 && (
              <section id="benefits" aria-labelledby="benefits-heading" className="scroll-mt-24">
                <h2 id="benefits-heading" className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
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
              </section>
            )}

            {/* Eligibility */}
            {Array.isArray(opp.eligibility_criteria) && opp.eligibility_criteria.length > 0 && (
              <section id="eligibility" aria-labelledby="eligibility-heading" className="scroll-mt-24">
                <h2 id="eligibility-heading" className="font-heading text-xl font-bold mb-4">Eligibility Criteria</h2>
                <ul className="space-y-3">
                  {opp.eligibility_criteria.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                      <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span className="text-sm leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section id="documents" aria-labelledby="documents-heading" className="scroll-mt-24">
              <h2 id="documents-heading" className="font-heading text-xl font-bold mb-2 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-primary" /> Document checklist
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                {checklist.source === 'listing'
                  ? 'Mentioned in this listing — confirm the exact list and formats on the official page.'
                  : 'Typical documents for applications like this — this listing does not specify its own list, so confirm requirements on the official page.'}
              </p>
              <ul className="grid sm:grid-cols-2 gap-3">
                {checklist.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                    <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <ApplicationTutorial tutorial={tutorialForListing(opp)} />
            {/* APPLICATION STEPS — new section, numbered timeline */}
            {Array.isArray(opp.application_steps) && opp.application_steps.length > 0 && (
              <section id="how-to-apply" aria-labelledby="how-to-apply-heading" className="scroll-mt-24">
                <h2 id="how-to-apply-heading" className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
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
              </section>
            )}

            <section id="funding" aria-labelledby="funding-heading" className="scroll-mt-24">
              <h2 id="funding-heading" className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-primary" /> Funding details
              </h2>
              <div className="glass-card rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <caption className="sr-only">Funding summary for {opp.title}</caption>
                  <tbody>
                    {funding.map((row) => (
                      <tr key={row.label} className="border-b border-white/5 last:border-0">
                        <th scope="row" className="px-5 py-3.5 text-left align-top font-medium text-muted-foreground w-36 sm:w-44">{row.label}</th>
                        <td className="px-5 py-3.5 leading-relaxed">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Coverage is summarised from the official call as reviewed; the provider’s terms prevail if they differ.</p>
            </section>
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

              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link to={'/planner?item=' + opp.id}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium hover:bg-primary/10 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary">
                  <Scale size={16} aria-hidden="true" /> Compare
                </Link>
                <button type="button" onClick={share}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium hover:bg-primary/10 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary">
                  <Share2 size={16} aria-hidden="true" />
                  <span aria-live="polite">{shareState === 'copied' ? 'Link copied' : shareState === 'shared' ? 'Shared' : 'Share'}</span>
                </button>
              </div>
              <p className="mt-2 text-center text-xs text-muted-foreground">Save with the heart above; compare funding and track deadlines in the planner.</p>

              <nav aria-label="On this page" className="mt-6 pt-6 border-t border-white/5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">On this page</h2>
                <ul className="space-y-1.5 text-sm">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a href={'#' + section.id} className="block rounded-lg px-2 py-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary">{section.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>

        <section id="guides" aria-labelledby="guides-heading" className="mt-10 glass-card rounded-2xl p-5 scroll-mt-24">
          <h2 id="guides-heading" className="font-heading text-xl font-bold mb-3">Guides for this application</h2>
          <ul className="space-y-2">
            {guidesForOpportunity(opp).map(guide => (
              <li key={guide.slug}><Link className="text-primary underline underline-offset-4" to={guidePath(guide.slug)}>{guide.title}</Link></li>
            ))}
          </ul>
        </section>

        {relatedQuery.isError && <CatalogError retry={relatedQuery.refetch} label="related opportunities" />}
        {related.length > 0 && (
          <section id="related" aria-labelledby="related-heading" className="mt-16 scroll-mt-24">
            <h2 id="related-heading" className="font-heading text-2xl font-bold mb-6">Related opportunities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((r) => <OpportunityCard key={r.id} opportunity={r} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
