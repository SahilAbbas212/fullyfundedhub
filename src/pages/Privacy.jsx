import LegalPage from '@/components/LegalPage';
import { staticPageMetadata } from '@/content/static-pages';
import { Link } from 'react-router-dom';
export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" description={staticPageMetadata['/privacy'].description}>
      <p className="text-muted-foreground">Policy revision · December 2026</p>
      <p>At FullyFundedHub, we take your privacy seriously. This policy explains what data we collect, why we collect it, and your rights regarding that data.</p>
      <h2>Data we collect</h2>
      <ul>
        <li><strong>Account data:</strong> When you create an account, we store your name and email address. This is used to identify you and provide access to features like saving opportunities.</li>
        <li><strong>Newsletter sign-ups:</strong> If you subscribe to our newsletter, Brevo processes your email address and confirmation status to manage your subscription. Earlier sign-ups may also be stored in our own database.</li>
        <li><strong>Contact form submissions:</strong> When you use our contact form, we store the name, email, and message you provide so our team can respond to your inquiry or review your opportunity submission.</li>
      </ul>
      <h2>How we use your data</h2>
      <ul>
        <li>To create and manage your account.</li>
        <li>To send newsletter emails you've opted into. You can unsubscribe using the link in newsletter emails or request removal through our contact form.</li>
        <li>To respond to contact form inquiries and review submitted opportunities.</li>
        <li>To improve our listings and user experience.</li>
      </ul>
      <h2>How we share information</h2>
      <p>We <strong>do not sell</strong> your personal data to anyone. Advertising is off at launch. Any future ad integration requires a separate disclosure and permission before sharing information. Your information is used solely to operate FullyFundedHub and communicate with you about our services.</p>
      <h2>Data retention</h2>
      <p>We retain your account data for as long as your account is active. Newsletter sign-ups and contact form submissions are retained until you request deletion.</p>
      <h2>Requesting data or account deletion</h2>
      <p>You have the right to request deletion of your account and all associated data at any time. To do so, simply <Link to="/contact" className="text-primary hover:underline">contact us</Link> from the email associated with your account and request deletion. We will process your request and remove your data within 30 days.</p>
      <h2>Service providers and preferences</h2>
      <p>Vercel hosts the site and Supabase provides account and database services. Infrastructure providers may process request metadata, including IP addresses, to deliver and protect the service. Brevo hosts our newsletter sign-up form and provides email delivery and subscription management. When you open its form or use the newsletter, Brevo may also process technical information. See <a href="https://www.brevo.com/legal/privacypolicy/" className="text-primary hover:underline">Brevo’s privacy policy</a>. External provider links have their own privacy policies.</p>
      <p>Planner choices and theme settings are stored on this device. Anyone sharing this browser may see local plans. Clear site storage to remove them. Clearing storage does not delete an account or cloud saves.</p>
      <p>Optional page measurement is disabled by default. When enabled with permission, the site sends a page category without a user ID, URL, search terms, referrer or credentials. Infrastructure logs can still contain technical request data. <Link to="/advertising">Manage preferences</Link>.</p>
      <h2>Cookies</h2>
      <p>For information about how we use cookies, please see our <Link to="/cookie-policy" className="text-primary hover:underline">Cookie Policy</Link>.</p>
      <h2>Contact</h2>
      <p>If you have any questions about this Privacy Policy, please <Link to="/contact" className="text-primary hover:underline">reach out to us</Link>.</p>
    </LegalPage>
  );
}
