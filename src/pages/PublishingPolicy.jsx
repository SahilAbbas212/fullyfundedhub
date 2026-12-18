import { Link, useLocation } from 'react-router-dom';
import LegalPage from '@/components/LegalPage';
import { Preferences } from '@/components/Preferences';

export default function PublishingPolicy() {
  const ad = useLocation().pathname.replace(/\/$/, '') === '/advertising';
  return ad ? (
    <LegalPage
      title="Advertising and partnerships"
      description="How FullyFundedHub separates editorial decisions from paid placements and handles optional measurement."
    >
      <h2>Free access</h2>
      <p>
        Searching, comparing, planning and following official application links
        are free. An advertisement cannot improve an application or guarantee a
        place. Never pay someone claiming to reserve a scholarship through this
        site.
      </p>
      <h2>Editorial independence</h2>
      <p>
        Paid placements must be marked “Advertisement” or “Sponsored”. Sponsors
        cannot buy verification, preferential matching or editorial approval. A
        sponsored listing must pass the same source review as any other listing.
        We disclose any commission next to an affiliate link before you follow
        it. Official application links stay separate.
      </p>
      <h2>Privacy choices</h2>
      <p>
        Optional measurement is off by default. Refusing it does not limit
        access. If advertising is enabled, the advertising consent manager must
        obtain permission before any advertising request. You can withdraw
        preferences at any time.
      </p>
      <Preferences />
      <p>
        <Link to="/privacy">Privacy policy</Link> ·{' '}
        <Link to="/contact">Report an advertisement</Link>
      </p>
    </LegalPage>
  ) : (
    <LegalPage
      title="Editorial policy"
      description="How scholarship leads are checked, what review dates mean and how to request a correction."
    >
      <h2>From discovery to publication</h2>
      <p>
        We monitor selected university and provider pages for changes, new links
        and approaching deadlines. A detected change is a lead. An editor checks
        the intake, degree, eligible nationalities, costs, funding exclusions,
        application steps and deadline against the official call. A review
        decision never publishes a listing automatically.
      </p>
      <h2>What a review date means</h2>
      <p>
        “Last reviewed” refers to a recorded editorial check. A successful link
        scan, a blog publication date and a database update are not evidence of
        a new verification. If the date is unavailable, check the provider
        before relying on the listing. Archived rounds may remain visible for
        reference.
      </p>
      <h2>Funding and eligibility</h2>
      <p>
        Full tuition does not imply housing or a stipend. Need-based awards
        depend on an assessment. Matching helps you shortlist options. Only the
        provider can confirm eligibility, payment amounts and a final award.
      </p>
      <h2>Corrections</h2>
      <p>
        Send the listing URL, disputed statement and official source through{' '}
        <Link to="/contact">Contact</Link>. Please omit passport numbers,
        account details and private documents. We compare the notice with the
        listing and review corrections or withdrawal.{' '}
        <Link to="/advertising">Commercial relationships</Link> cannot override
        this process.
      </p>
    </LegalPage>
  );
}
