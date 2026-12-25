import { supabase } from '@/api/supabaseClient';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Globe2,
  ShieldCheck,
  Clock3,
  MessageSquare,
  MessageCircle,
  ArrowRight,
  Instagram,
  Check,
} from 'lucide-react';



const trustSignals = [
  {
    icon: ShieldCheck,
    title: 'Provider details',
    text: 'Check eligibility and confirm the award terms on the provider’s website.',
  },
  {
    icon: Clock3,
    title: 'Deadline reminders',
    text: 'Add deadlines to your calendar and track applications in your planner.',
  },
  {
    icon: MessageSquare,
    title: 'Report a change',
    text: "Let us know if a date, funding amount or application link has changed.",
  },
];

const socialLinks = [
  { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/fullyfundedhub01' },
  { icon: MessageCircle, label: 'WhatsApp Channel', href: 'https://whatsapp.com/channel/0029Vb8RJU01yT28RJJ6vF0L' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const [pending, setPending] = useState(false);
  const handleSubscribe = async (e) => {
    e.preventDefault();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!isValid) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    if (pending) return;
    setPending(true);
    try {
      const { error: issue } = await supabase.from('newsletter_signups').insert({ email: email.trim() });
      if (issue) throw issue;
      setSubscribed(true);
      setEmail('');
    } catch {
      setError('Could not subscribe. Check your address or try again later.');
    } finally { setPending(false); }
  };

  return (
    <footer className="relative border-t border-white/5 bg-background overflow-hidden">

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-10 border-b border-white/5"
        >
          {trustSignals.map(({ icon: Icon, title, text }) => (
            <div key={title} className="glass-card rounded-2xl p-5 flex gap-3.5 items-start">
              <div className="shrink-0 w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Icon className="w-4.5 h-4.5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">{title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-5 gap-10 py-14"
        >
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <img src="/mark.svg" alt="FullyFundedHub logo" className="w-9 h-9 rounded-lg object-cover object-left" />
              <span className="font-heading text-xl font-bold">
                FullyFunded<span className="gradient-text">Hub</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed mb-6">
              International scholarships and internships for students who want to
              study and work abroad.
            </p>

            <form onSubmit={handleSubscribe} className="max-w-sm">
              <label htmlFor="footer-newsletter" className="text-xs font-semibold text-foreground/80 mb-2 block">
                Sign up for email updates
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => {setEmail(e.target.value);setSubscribed(false);}}
                    placeholder="you@example.com"
                    className="input-premium !pl-10"
                  />
                </div>
                <button
                  type="submit"
                  disabled={pending} aria-label="Subscribe to newsletter"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl px-4 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  {subscribed ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Email schedule not yet confirmed. By subscribing, you agree to receive scholarship updates. <Link className="underline" to="/privacy">Privacy policy</Link> · <Link className="underline" to="/contact">Request removal</Link></p>
              <div className="min-h-5 mt-1.5" role="status">
                {error && <p className="text-xs text-destructive">{error}</p>}
                {subscribed && !error && (
                  <p className="text-xs text-primary">Your email has been added to the list.</p>
                )}
              </div>
            </form>

            <div className="flex items-center gap-2 mt-2">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-1">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Explore</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/opportunities" className="hover:text-primary transition-colors">Opportunities</Link></li>
              <li><Link to="/guides" className="hover:text-primary">Scholarship guides</Link></li>
              <li><Link to="/blog"  className="hover:text-primary transition-colors">Blog</Link></li>
              <li><Link to="/about" className="hover:text-primary transition-colors">About</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div className="md:col-span-1">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Submit</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/contact" className="hover:text-primary transition-colors">Submit an opportunity</Link></li>
              <li><Link to="/register" className="hover:text-primary transition-colors">Create account</Link></li>
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div className="md:col-span-1">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Legal</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/editorial-policy" className="legal-link">Editorial policy</Link></li>
              <li><Link to="/advertising" className="legal-link">Advertising &amp; privacy choices</Link></li>
              <li><Link to="/privacy"  className="legal-link">Privacy Policy</Link></li>
              <li><Link to="/terms" className="legal-link">Terms &amp; Conditions</Link></li>
              <li><Link to="/disclaimer" className="legal-link">Disclaimer</Link></li>
              <li><Link to="/cookie-policy" className="legal-link">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="py-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} FullyFundedHub. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5" /> Built by a student, for students.
          </p>
        </div>
      </div>
    </footer>
  );
}