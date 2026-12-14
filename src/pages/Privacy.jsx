import { Reveal, SplitHeading } from '../components/motion';

export default function Privacy() {
  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container" style={{ maxWidth: 820 }}>
        <Reveal>
          <span className="eyebrow">Privacy, Data &amp; Assay Assurance</span>
          <SplitHeading
            as="h1"
            text="Privacy &amp; *Customer* *Trust* Policy"
            className="display-lg"
          />
        </Reveal>

        <div className="card" style={{ padding: 'clamp(22px, 4vw, 36px)', marginTop: 28, display: 'grid', gap: 18 }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>1. Local Theme &amp; City Preferences</h2>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              This application stores only your preferred theme (Dark Obsidian or Light Ivory) and
              selected city gold-rate desk locally in your browser’s <code>localStorage</code>. No
              third-party ad tracking cookies are deployed.
            </p>
          </div>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>2. Appointment &amp; Video Concierge Details</h2>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Information entered in appointment or concierge forms is formatted strictly for your
              explicit submission via WhatsApp or email to coordinate bridal try-ons, custom sizing,
              or showroom visits.
            </p>
          </div>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>3. Statutory BIS &amp; KYC Compliance</h2>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              In-store bullion purchases, Golden Eleven plan enrolments, and old gold buybacks
              follow Reserve Bank of India (RBI), BIS HUID hallmarking, and Indian tax invoicing
              standards, with PAN verification required only where mandated by law.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
