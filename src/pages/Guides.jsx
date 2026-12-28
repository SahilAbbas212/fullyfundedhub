import ApplicationTutorial from '@/components/ApplicationTutorial';
import { hungaryTutorial } from '@/content/tutorials';
import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '@/components/SEO';
import { pakistanLinks, guides, guidePath, guideGroups } from '@/content/guides';
import PageNotFound from '@/lib/PageNotFound';
import { useCatalog } from '@/hooks/useCatalog';
import { byDeadline, daysUntil, filterKeys, matches } from '@/lib/catalog';
import { opportunityPath } from '@/lib/slug';
import { seoTitle } from '@/lib/metadata';
import { breadcrumbList, graph, itemList, webPage } from '@/lib/structured-data';

const DeadlineCalendar = lazy(() => import('@/components/DeadlineCalendar'));
const GpaCalculator = lazy(() => import('@/components/GpaCalculator'));
const StudyCostCalculator = lazy(() => import('@/components/StudyCostCalculator'));

/** @param {{guide: (typeof guides)[number]}} props */
function GuideListings({ guide }) {
  const { data = [] } = useCatalog(true);
  const params = new URLSearchParams(guide.filter);
  const filters = Object.fromEntries(filterKeys.map(key => [key, params.get(key) || '']));
  const results = data.filter(row => !(daysUntil(row.deadline) < 0) &&
    matches(row, filters, params.get('q') || '')).sort(byDeadline).slice(0, 4);
  if (!results.length) return null;
  return (
    <section className="glass-card rounded-2xl p-6 mt-8">
      <h2 className="font-heading text-xl font-bold mb-3">Related opportunities to check</h2>
      <ul className="space-y-3">
        {results.map(row => (
          <li key={row.id}>
            <Link className="text-primary underline underline-offset-4" to={opportunityPath(row)}>{row.title}</Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground mt-3">Confirm the current deadline and requirements on the official provider page.</p>
    </section>
  );
}

export default function Guides() {
  const { slug } = useParams();
  const g = guides.find((x) => x.slug === slug);
  if (slug && !g)
    return (
      <>
        <SEO title="Guide unavailable" noindex />
        <PageNotFound />
      </>
    );
  const title = g?.title || 'Scholarship guides: deadlines, fees and funding checks';
  const description =
    g?.intro ||
    'Scholarship guides for 2027: deadlines, application fees, IELTS rules, country programmes and free GPA/cost calculators.';
  const next = guides.find((x) => x.slug === g?.related);
  const url = 'https://fullyfundedhub.com/guides';
  const list = g
    ? [
        ['Home', 'https://fullyfundedhub.com/'],
        ['Field guides', url],
        [title, url + '/' + slug],
      ]
    : null;
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:py-20">
      <SEO
        title={g?.seoTitle || (g ? seoTitle(title) : 'Scholarship Guides 2027: Deadlines, Fees, IELTS')}
        description={g?.metaDescription || description}
        canonicalPath={g ? guidePath(g.slug) : '/guides'}
        jsonLd={graph(
          webPage({ name: title, path: g ? guidePath(g.slug) : '/guides', description: g?.metaDescription || description, dateModified: g?.checked }),
          list ? breadcrumbList(list.map(([name, item]) => [name, item.replace('https://fullyfundedhub.com', '') || '/'])) : null,
          g ? null : itemList(guides.map((x) => [x.title, guidePath(x.slug)])),
        )}
      />
      <div className="max-w-3xl">
        <Link className="eyebrow" to="/guides">
          {g ? '← Field guides' : 'Student resources'}
        </Link>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight mt-5">
          {title}
        </h1>
        <p className="text-muted-foreground text-lg mt-5 leading-relaxed">
          {description}
        </p>
      </div>
      {!g ? (
        <div className="mt-10 space-y-10">
          {guideGroups.map(([heading, group]) => (
            <section key={heading}>
              <h2 className="font-heading text-2xl font-bold mb-4">{heading}</h2>
              <div className="grid md:grid-cols-2 gap-4">
          {group.map((x) => (
            <Link
              key={x.slug}
              className="glass-card glass-card-hover p-6 rounded-2xl group"
              to={guidePath(x.slug)}
            >
              <span className="eyebrow">{x.category}</span>
              <h3 className="font-bold text-xl my-3 group-hover:text-primary">
                {x.title} ↗
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {x.intro}
              </p>
            </Link>
          ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="max-w-3xl mt-9">
          {g.slug === 'deadline-calendar' && <Suspense fallback={<p role="status">Loading deadline calendar…</p>}><DeadlineCalendar /></Suspense>}
          {g.slug === 'gpa-calculator' && <Suspense fallback={<p role="status">Loading calculator…</p>}><GpaCalculator /></Suspense>}
          {g.slug === 'scholarship-cost-calculator' && <Suspense fallback={<p role="status">Loading calculator…</p>}><StudyCostCalculator /></Suspense>}
          {g.slug === 'pakistan' && (
            <section className="glass-card rounded-2xl p-6 mb-8">
              <h2 className="font-heading text-xl font-bold">Find your scholarship route</h2>
              <p className="my-3 text-sm">Degree searches include international listings. Confirm Pakistani eligibility with each provider.</p>
              <div className="flex flex-wrap gap-3">
                {pakistanLinks.map(([label, to]) => <Link key={to} to={to} className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary hover:underline">{label} →</Link>)}
              </div>
            </section>
          )}
          {g.slug === 'hungary' && <ApplicationTutorial tutorial={hungaryTutorial} />}
          {g.steps.map(([heading, body], i) => (
            <section className="flex gap-4 py-7 border-t" key={heading}>
              <span className="text-primary font-semibold">0{i + 1}</span>
              <div>
                <h2 className="font-bold text-xl">{heading}</h2>
                <p className="mt-3 leading-7">{body}</p>
              </div>
            </section>
          ))}
          <aside className="glass-card p-6 rounded-2xl">
            <p className="eyebrow">Check the original notice</p>
            <a
              className="inline-block text-primary underline mt-3"
              href={g.source}
            >
              {g.label} ↗
            </a>
            {g.additionalSources?.map(source => (
              <div key={source.url}>
                <a className="inline-block text-primary underline mt-3" href={source.url}>{source.label} ↗</a>
              </div>
            ))}
            {g.checked && <p className="mt-3 text-xs text-muted-foreground">Source notes checked {g.checked}.</p>}
            <p className="mt-2 text-sm text-muted-foreground">
              This guide explains how to evaluate an offer. Confirm the current
              intake, eligible citizenships and closing date with the provider.
            </p>
          </aside>
          <GuideListings guide={g} />
          <nav aria-label="Related guides" className="my-8">
            <h2 className="font-heading text-xl font-bold mb-3">Related guides</h2>
            <ul className="space-y-2 font-semibold text-primary">
              {(g.links || [{ slug: next.slug, label: next.title }]).map((link) => (
                <li key={link.slug}><Link className="hover:underline" to={guidePath(link.slug)}>{link.label} →</Link></li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-5 mt-5 font-semibold text-primary">
              <Link to={'/opportunities?' + g.filter}>Browse listings →</Link>
              <Link to="/opportunities">All opportunities →</Link>
              <Link to="/planner">Plan applications →</Link>
            </div>
          </nav>
          <Link className="underline text-sm" to="/editorial-policy">
            How sources and corrections are handled
          </Link>
        </div>
      )}
    </div>
  );
}
