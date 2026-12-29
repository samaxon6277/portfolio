'use client';

import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { SITE_CONFIG } from '../config/siteConfig';

interface LegalPagesProps {
  type: 'privacy' | 'terms' | 'refund';
}

export default function LegalPages({ type }: LegalPagesProps) {
  const EFFECTIVE_DATE = 'December 27, 2026';

  return (
    <div className="bg-[#EEF0F4] min-h-screen pb-8 sm:pb-10 text-left text-[#161922] overflow-x-clip" id={`legal-page-${type}`}>
      {type === 'privacy' && (
        <>
          <SEO
            title="Privacy Policy | SamaXon Digital Solutions"
            description="How SamaXon Digital Solutions handles inquiry details, browser tools, server-side page fetches, AI features, local storage, and data deletion requests."
            canonicalPath="/privacy"
          />
          <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Privacy Policy</h1>
            <p className="text-sm text-[#C7D7FF]">
              SamaXon Digital Solutions — Delhi-NCR, India · Effective date: {EFFECTIVE_DATE}
            </p>
          </PageHeroBanner>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
            <div className="bento-surface p-7 sm:p-10 space-y-8">
              <div className="space-y-6 text-[15px] text-[#4B5565] leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">1. Inquiry, Partner &amp; Contact Information</h2>
                  <p>
                    When you submit a project brief, partner registration, job application, or contact form, we collect only the details you enter — such as your name, business name, website URL, WhatsApp/phone number, email address, and project goals. We use this information solely to respond to you, prepare a preview or quote, and manage active project inquiries.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">2. WhatsApp &amp; Direct Messaging</h2>
                  <p>
                    If you choose to message us on WhatsApp, your phone number, profile name, and message contents are handled through WhatsApp under Meta&rsquo;s privacy terms as well as our internal inquiry records. We do not sell, rent, or share your contact details with marketing brokers.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">3. Free Browser Tools (Local Processing)</h2>
                  <p>
                    Most image, PDF, formatting, QR, calculator, and text tools run directly inside your web browser. Files and text you place into those browser-only tools are processed on your device and are not uploaded to SamaXon servers.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">4. Website-Checking Tools (Server Fetch)</h2>
                  <p>
                    Tools that inspect a live web address — including Website Analyzer, Website SEO Audit, SEO / GEO / AEO Content Analyzer, Website Launch Readiness, Website Speed Checker, and Open Graph Preview Designer — send the public web address you enter to our server so it can fetch the page HTML or request speed measurements from an external measurement service. We do not require sign-in and do not store your scanned page content in a public profile.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">5. AI-Powered Features</h2>
                  <p>
                    When an AI-powered feature or assistant is enabled and you actively submit a prompt or image (for example, the Ask Desk chat helper or an optional image-processing tool when activated), your submitted input is sent over HTTPS to our server and forwarded to the configured AI service provider (such as Google Gemini or an image API) solely to generate your requested response. Do not submit sensitive personal, medical, or payment secrets into chat or AI tools.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">6. Browser Storage (Snapshots &amp; Saved Progress)</h2>
                  <p>
                    Certain tools store optional preferences, checklists, or snapshots in your own browser&rsquo;s local storage so your work stays available when you revisit on the same device (for example, Website Launch Readiness checklist progress or saved Website Analyzer snapshots you explicitly create). You can clear this data anytime using the tool&rsquo;s clear button or your browser settings.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">7. Basic Analytics &amp; Operational Logs</h2>
                  <p>
                    We collect privacy-respecting usage counts (such as page visits and tool form submission events) and standard server logs (IP address, request time, error codes) to keep the site fast, diagnose errors, and prevent abuse.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">8. Retention, Security &amp; Deletion Requests</h2>
                  <p>
                    Project inquiries are kept only as long as needed to handle your request or ongoing project. You may request access to, correction of, or deletion of your submitted inquiry or application records at any time by emailing{' '}
                    <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[#5146D6] font-medium hover:underline">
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
            description="Project terms, 48-hour live preview scope, source code ownership, partner terms, and free tool usage terms for SamaXon Digital Solutions."
            canonicalPath="/terms"
          />
          <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Terms of Service</h1>
            <p className="text-sm text-[#C7D7FF]">
              SamaXon Digital Solutions — Delhi-NCR, India · Effective date: {EFFECTIVE_DATE}
            </p>
          </PageHeroBanner>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
            <div className="bento-surface p-7 sm:p-10 space-y-8">
              <div className="space-y-6 text-[15px] text-[#4B5565] leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">1. 48-Hour Live Demo Scope</h2>
                  <p>
                    Our 48-hour live demo provides a clickable visual and structural preview based on the brief you submit. The 48-hour window starts once we confirm your brief, goals, and key content direction.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">2. Milestone Delivery &amp; Scope Changes</h2>
                  <p>
                    Full project builds follow an itemized written scope agreed before kickoff. Payments follow agreed milestones (typically 40% kickoff, 40% staging review, 20% launch and handover). Additions outside the agreed scope are quoted transparently before work starts.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">3. Code, Assets &amp; Domain Ownership</h2>
                  <p>
                    Upon final invoice settlement, clients receive full ownership of the custom project source code, repository access, and deployment configuration created for their project. Client domains remain registered directly under the client&rsquo;s own registrar account.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">4. Free Browser Tools &amp; Accuracy</h2>
                  <p>
                    Our free web, SEO, PDF, image, and business tools are provided &ldquo;as is&rdquo; for general assistance and planning. Outputs such as estimates, checklists, generated documents, name ideas, or visual signature stamps do not constitute legal, tax, trademark, or certified compliance advice. Always verify critical information independently.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">5. Referral Partner Program Terms</h2>
                  <p>
                    Registered partners earn 15% on qualifying website and app projects and 20% on qualifying AI and automation projects (starting from ₹15,000), settled via UPI, NEFT/IMPS, or international wire within 48 hours of the referred client clearing their project kickoff or milestone invoice. Self-referrals or duplicate leads already in active discussion do not qualify.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">6. Contact</h2>
                  <p>
                    Questions about these terms may be sent to{' '}
                    <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[#5146D6] font-medium hover:underline">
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

      {type === 'refund' && (
        <>
          <SEO
            title="Refund Policy | SamaXon Digital Solutions"
            description="Demo-first protection and transparent milestone refund terms at SamaXon Digital Solutions."
            canonicalPath="/refund-policy"
          />
          <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              Legal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Refund Policy</h1>
            <p className="text-sm text-[#C7D7FF]">
              SamaXon Digital Solutions — Delhi-NCR, India · Effective date: {EFFECTIVE_DATE}
            </p>
          </PageHeroBanner>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10">
            <div className="bento-surface p-7 sm:p-10 space-y-8">
              <div className="space-y-6 text-[15px] text-[#4B5565] leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">1. Demo-First Protection</h2>
                  <p>
                    We share a clickable live preview before requesting project kickoff payment. If you choose not to proceed after reviewing the preview, you owe nothing.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">2. Milestone Fairness</h2>
                  <p>
                    Our standard payment split is 40% kickoff, 40% staging review, and 20% launch and handover. The 40% kickoff milestone covers dedicated engineering time once approved build work begins and is non-refundable once kickoff deliverables are underway; however, if you cancel before kickoff work begins or if we cannot deliver the agreed written deliverables within scope and cannot resolve the shortfall after review, the unfulfilled milestone payment (including up to the full 40% kickoff payment if not yet started) is refunded.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">3. Third-Party Costs</h2>
                  <p>
                    Domain registrations, paid fonts, stock assets, or cloud hosting billed directly by third-party providers are governed by those providers&rsquo; own refund rules.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-semibold text-[#161922]">4. Questions &amp; Requests</h2>
                  <p>
                    For any billing or refund question, email{' '}
                    <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[#5146D6] font-medium hover:underline">
                      {SITE_CONFIG.contactEmail}
                    </a>{' '}
                    or message WhatsApp {SITE_CONFIG.phoneWhatsapp}.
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
