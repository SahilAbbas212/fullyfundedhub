import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';

import OpportunityCard from '@/components/OpportunityCard';
import SEO from '@/components/SEO';
import { Search, ArrowRight, Globe2, Mail, Compass, FileCheck, Send, Loader2 } from 'lucide-react';

import CatalogError from '@/components/CatalogError';
import { useCatalog } from '@/hooks/useCatalog';
import { shortcuts, summarize } from '@/lib/catalog';

function Reveal({ children, className = '' }) {
  return (
    <div
      className={'reveal ' + className}
    >
      {children}
    </div>
  );
}

export default function Home() {

  const { data, isPending: loading, isError, refetch } = useCatalog(true);
  const { featured, count, countries } = useMemo(() => summarize(data || []), [data]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/opportunities?q=${encodeURIComponent(e.currentTarget.elements.keyword.value.trim())}`);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    setNewsletterLoading(true);
    setNewsletterError('');
    try {
      const { error } = await supabase
        .from('newsletter_signups')
        .insert({ email: newsletterEmail.trim() });
      if (error) throw error;
      setNewsletterSent(true);
      setNewsletterEmail('');
    } catch {
      setNewsletterError('Something went wrong. Please try again.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  const stats = [
    { value: data ? count : '—', label: 'Active opportunities' },
    { value: data ? countries : '—', label: 'Countries covered' },
  ];

  const steps = [
    { icon: Compass, title: 'Discover', desc: 'Search and filter through verified scholarships and internships tailored to your goals.', accent: 'primary' },
    { icon: FileCheck, title: 'Verify', desc: 'Read the eligibility checklist and confirm the closing date with the official provider.', accent: 'accent' },
    { icon: Send, title: 'Apply', desc: 'Click through to the official application and track your deadlines in your dashboard.', accent: 'primary' },
  ];

  return (
    <div className="overflow-hidden">
      <SEO title="Fully Funded Scholarships & Study Abroad | FullyFundedHub" description="Find fully funded and partial scholarships, compare tuition and living costs, check official eligibility and deadlines, and plan your study abroad applications." />

      <section className="atlas-hero">
        <div className="atlas-grid">
        <div className="relative z-10 min-w-0">
          <p className="eyebrow flex items-center gap-2"><Globe2 size={17}/> Global scholarship directory</p>
          <h1>Find funding.<br/><em>Go further.</em></h1>
          <p className="text-lg leading-relaxed max-w-lg">Explore fully funded and partial scholarships and internships worldwide. Compare what’s covered and keep every deadline in one place.</p>
          <form onSubmit={handleSearch} className="mt-7 max-w-xl" style={{ animationDelay: '0.2s' }}>
            <div className="relative glass-card rounded-2xl p-2 flex items-center gap-2 shadow-2xl shadow-black/40">
              <Search className="w-5 h-5 text-muted-foreground ml-3 flex-shrink-0" />
              <input
                type="text" aria-label="Search opportunities"
                name="keyword"
                placeholder="Search subjects or countries"
                className="min-w-0 flex-1 bg-transparent border-0 outline-none text-sm py-2.5 placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/25"
              >
                Search
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap gap-2" style={{ animationDelay: '0.3s' }}>
            {Object.keys(shortcuts).map((tag) => (
              <Link
                key={tag}
                to={`/opportunities?${new URLSearchParams([shortcuts[tag]])}`}
                className="px-4 py-1.5 rounded-full glass-card text-xs font-medium text-muted-foreground hover:text-primary hover:border-primary/30 transition-all"
              >
                {tag}
              </Link>
            ))}
          </div>
          <a href="https://whatsapp.com/channel/0029Vb8RJU01yT28RJJ6vF0L"
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-5 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80">
            Join our WhatsApp channel <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="atlas-art">
          <picture>
            <source media="(max-width: 900px)" srcSet="/orbit.svg"/>
            <img src="/atlas.svg" width="640" height="640" alt="" fetchPriority="high" />
          </picture>
          <Link className="atlas-pass" to="/planner">
            <span className="pass-icon"><Compass size={23}/></span>
            <span><small>STUDENT PLANNER</small>Match &amp; compare</span><ArrowRight size={18}/>
          </Link>
        </div>
        </div>
        <div className="atlas-strip">
          {stats.map(stat=><div key={stat.label}><strong>{stat.value}</strong>{stat.label}</div>)}
          <Link to="/planner">Build my shortlist <ArrowRight size={17}/></Link>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Reveal>
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold">Trending opportunities</h2>
              <p className="text-muted-foreground mt-2">Featured first, then the nearest deadlines.</p>
            </div>
            <Link to="/opportunities" className="hidden sm:flex items-center gap-2 text-sm font-medium text-primary hover:gap-3 transition-all">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>

        {isError ? <CatalogError retry={refetch} label="opportunities and statistics" /> : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl glass-card animate-pulse" />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-12">No active opportunities right now — check back soon.</p>
        )}

        <div className="sm:hidden mt-8">
          <Link to="/opportunities" className="flex items-center justify-center gap-2 text-sm font-medium text-primary">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface-1 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Reveal>
            <div className="text-center mb-14">
              <h2 className="font-heading text-3xl sm:text-4xl font-bold">How it works</h2>
              <p className="text-muted-foreground mt-2">Three simple steps to your next opportunity.</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <Reveal key={i}>
                <div className="glass-card rounded-2xl p-8 text-center relative h-full">
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                    {i + 1}
                  </div>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 mt-2 ${step.accent === 'accent' ? 'bg-accent/10' : 'bg-primary/10'}`}>
                    <step.icon className={`w-7 h-7 ${step.accent === 'accent' ? 'text-accent' : 'text-primary'}`} />
                  </div>
                  <h3 className="font-heading text-xl font-bold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial imagery — Global graduates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <div className="relative rounded-3xl overflow-hidden h-[420px] sm:h-[480px] border border-white/10 group">
            <img
              sizes="(max-width: 800px) 100vw, 1200px"
              srcSet="https://images.unsplash.com/photo-1658235081452-c2ded30b8d9f?w=600&q=70&auto=format&fit=crop 600w, https://images.unsplash.com/photo-1658235081452-c2ded30b8d9f?w=1200&q=75&auto=format&fit=crop 1200w"
              src="https://images.unsplash.com/photo-1658235081452-c2ded30b8d9f?w=1200&h=800&q=75&auto=format&fit=crop"
              decoding="async" width="1200" height="800" alt="International graduates celebrating, holding their graduation caps up together"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-8 sm:p-12">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs font-medium text-primary mb-4">
                Real graduates, real opportunities
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold max-w-xl leading-tight">
                Students from every country, one shared goal
              </h2>
              <p className="text-muted-foreground mt-3 max-w-md">
                Every opportunity we list opens a door for someone, somewhere, to get here.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Practical guides */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-labelledby="funding-guides">
        <h2 id="funding-guides" className="font-heading text-3xl font-bold">Plan your study abroad funding</h2>
        <p className="text-muted-foreground mt-3 max-w-2xl">A full tuition award may still leave housing, travel and visa costs. Use these guides to check requirements and compare the real cost before applying.</p>
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <Link className="glass-card rounded-2xl p-5 font-semibold text-primary hover:underline" to="/guides/full-funding">Understand full scholarship coverage <ArrowRight className="inline w-4 h-4" aria-hidden="true" /></Link>
          <Link className="glass-card rounded-2xl p-5 font-semibold text-primary hover:underline" to="/guides/pakistan">Applying from Pakistan <ArrowRight className="inline w-4 h-4" aria-hidden="true" /></Link>
          <Link className="glass-card rounded-2xl p-5 font-semibold text-primary hover:underline" to="/guides">Explore all scholarship guides <ArrowRight className="inline w-4 h-4" aria-hidden="true" /></Link>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <Reveal>
          <div className="glass-card rounded-3xl p-10 sm:p-16 text-center relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8 text-accent" />
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold">Get new opportunities in your inbox</h2>
              <p className="text-muted-foreground mt-3 max-w-md mx-auto">
                Sign up for scholarship email updates. The delivery schedule is not confirmed yet.
              </p>
              {newsletterSent ? (
                <div
                  className="mt-8 max-w-md mx-auto p-4 rounded-xl bg-accent/15 text-emerald-400 text-sm font-medium"
                >
                  ✓ Your email has been added to the list. The delivery schedule is not confirmed yet.
                </div>
              ) : (
                <form onSubmit={handleNewsletter} className="mt-8 max-w-md mx-auto">
                  {newsletterError && (
                    <p className="text-destructive text-sm mb-3 text-center">{newsletterError}</p>
                  )}
                  <div className="flex gap-3">
                    <input
                      type="email"
                      aria-label="Email address for scholarship updates"
                      autoComplete="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 px-4 py-3 rounded-xl bg-background/60 border border-white/10 outline-none text-sm focus:border-primary/50 transition-colors"
                    />
                    <button type="submit" disabled={newsletterLoading} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 disabled:opacity-50 flex items-center gap-2">
                      {newsletterLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Subscribing…</> : 'Subscribe'}
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">By subscribing, you agree to receive scholarship updates. <Link className="underline" to="/privacy">Privacy policy</Link> · <Link className="underline" to="/contact">Request removal</Link></p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}




