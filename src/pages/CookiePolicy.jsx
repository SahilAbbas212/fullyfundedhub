import LegalPage from '@/components/LegalPage';
import { staticPageMetadata } from '@/content/static-pages';
import { Link } from 'react-router-dom';

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy" description={staticPageMetadata['/cookie-policy'].description}>
      <p className="text-muted-foreground">Policy revision · December 2026</p>
      <h2>What are cookies?</h2>
      <p>Cookies are small text files stored on your device when you visit a website. They help the site function properly and can improve your browsing experience.</p>
      <h2>How we use cookies</h2>
      <p>FullyFundedHub currently uses cookies for <strong>basic site functionality</strong> — for example, keeping you logged into your account and remembering your preferences.</p>
      <h2>Analytics</h2>
      <p>Local storage remembers theme, planner entries, account sessions and optional measurement choices. Optional first-party page counts require opt-in. <Link to="/advertising">Change your choices</Link>.</p>
      <h2>Advertising controls</h2>
      <p>Advertising is off by default. Any future advertising cookies require a separate consent decision. You can continue to read without agreeing.</p>
      <h2>Managing cookies</h2>
      <p>You can control and delete cookies through your browser settings. Disabling cookies may affect some site functionality, such as staying logged in.</p>
      <h2>Contact</h2>
      <p>If you have questions about our use of cookies, please <Link to="/contact" className="text-primary hover:underline">contact us</Link>.</p>
    </LegalPage>
  );
}
