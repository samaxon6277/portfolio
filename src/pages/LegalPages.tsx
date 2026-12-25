import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { SITE_CONFIG } from '../config/siteConfig';

interface LegalPagesProps {
  type: 'privacy' | 'terms' | 'refund';
}

export default function LegalPages({ type }: LegalPagesProps) {
  return (
    <div className="bg-[#EEF0F4] min-h-screen pb-8 sm:pb-10 text-left text-[#161922] overflow-x-clip" id={`legal-page-${type}`}>
      {type === 'privacy' && (
        <>
          <SEO
            title="Privacy Policy | SamaXon Digital Solutions"
            description="How SamaXon Digital Solutions collects, uses, and protects your inquiry details and project information."
            canonicalPath="/privacy"
          />
          <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Privacy Policy</h1>
            <p className="text-sm text-[#C7D7FF]">SamaXon Digital Solutions — Delhi-NCR, India</p>
          </PageHeroBanner>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
            <div className="bento-surface p-7 sm:p-10 space-y-8">

              <div className="space-y-6 text-[15px] text-[#5A6475] leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">1. Information We Collect</h2>
                  <p>
                    When you submit a project brief or contact inquiry, we collect only the details you choose to share — such as your name, business name, website URL, WhatsApp number or email, and project goals.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">2. How We Use Your Data</h2>
                  <p>
                    Your inquiry details are used solely to review your requirements, prepare your 48-hour live demo, and communicate with you directly. We never sell, rent, or share client contact details with third-party marketing lists.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">3. Browser Tools &amp; Local Privacy</h2>
                  <p>
                    Our free browser utilities process files and inputs locally in your browser wherever possible. We do not store uploaded images, PDFs, or text snippets from client-side utilities on external servers.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">4. Data Deletion Requests</h2>
                  <p>
                    To request removal of any submitted inquiry or project record, email us at{' '}
                    <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[#5B7CFA] font-medium hover:underline">
                      {SITE_CONFIG.contactEmail}
                    </a>
                    .
                  </p>
                </section>
              </div>
            </div>
          </div>
        </>
      )}

      {type === 'terms' && (
        <>
          <SEO
            title="Terms of Service | SamaXon Digital Solutions"
            description="Clear project terms, 48-hour demo scope, and source code ownership terms for SamaXon Digital Solutions."
            canonicalPath="/terms"
          />
          <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Terms of Service</h1>
            <p className="text-sm text-[#C7D7FF]">SamaXon Digital Solutions — Delhi-NCR, India</p>
          </PageHeroBanner>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
            <div className="bento-surface p-7 sm:p-10 space-y-8">

              <div className="space-y-6 text-[15px] text-[#5A6475] leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">1. 48-Hour Live Demo Scope</h2>
                  <p>
                    Our 48-hour live demo provides a clickable visual and structural preview based on the project brief you submit. The demo timeframe begins once we confirm your brief and key goals.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">2. Milestone Delivery &amp; Scope Changes</h2>
                  <p>
                    Full project builds follow an itemized scope agreed in writing before kickoff. Significant feature additions requested mid-build are estimated transparently as separate milestones.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">3. Full Code &amp; Domain Ownership</h2>
                  <p>
                    Upon completion of final project milestones, clients receive 100% ownership of their custom source code, repository access, and deployment setup. Client domains remain registered directly under the client&rsquo;s own account.
                  </p>
                </section>
              </div>
            </div>
          </div>
        </>
      )}

      {type === 'refund' && (
        <>
          <SEO
            title="Refund Policy | SamaXon Digital Solutions"
            description="Demo-first protection and transparent milestone refund terms at SamaXon Digital Solutions."
            canonicalPath="/refund"
          />
          <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Refund Policy</h1>
            <p className="text-sm text-[#C7D7FF]">SamaXon Digital Solutions — Delhi-NCR, India</p>
          </PageHeroBanner>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
            <div className="bento-surface p-7 sm:p-10 space-y-8">

              <div className="space-y-6 text-[15px] text-[#5A6475] leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">1. Demo-First Protection</h2>
                  <p>
                    We show you a clickable live preview before requesting project kickoff payment. If you decide not to move forward after reviewing the demo, you owe nothing.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">2. Milestone Fairness</h2>
                  <p>
                    Kickoff milestones cover dedicated engineering time already started. If we are unable to deliver the agreed written deliverables within the committed scope and cannot resolve the issue after review, any unfulfilled milestone payment is refunded promptly.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">3. Questions &amp; Support</h2>
                  <p>
                    For any billing or milestone question, reach us directly at{' '}
                    <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[#5B7CFA] font-medium hover:underline">
                      {SITE_CONFIG.contactEmail}
                    </a>{' '}
                    or WhatsApp {SITE_CONFIG.phoneWhatsapp}.
                  </p>
                </section>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
