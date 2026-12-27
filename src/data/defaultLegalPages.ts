export interface LegalPageEntry {
  key: 'privacy' | 'terms' | 'refund';
  title: string;
  lastUpdated: string;
  content: string;
}

export const LEGAL_EFFECTIVE_DATE = 'December 27, 2026';

export const DEFAULT_LEGAL_PAGES: Record<'privacy' | 'terms' | 'refund', LegalPageEntry> = {
  privacy: {
    key: 'privacy',
    title: 'Privacy Policy',
    lastUpdated: LEGAL_EFFECTIVE_DATE,
    content: `SamaXon Digital Solutions — Delhi-NCR, India · Effective date: ${LEGAL_EFFECTIVE_DATE}

1. Inquiry, Partner & Contact Information
When you submit a project brief, partner registration, job application, or contact form, we collect only the details you enter — such as your name, business name, website URL, WhatsApp/phone number, email address, and project goals. We use this information solely to respond to you, prepare a preview or quote, and manage active project inquiries.

2. WhatsApp & Direct Messaging
If you choose to message us on WhatsApp, your phone number, profile name, and message contents are handled through WhatsApp under Meta's privacy terms as well as our internal inquiry records. We do not sell, rent, or share your contact details with marketing brokers.

3. Free Browser Tools (Local Processing)
Most image, PDF, formatting, QR, calculator, and text tools run directly inside your web browser. Files and text you place into those browser-only tools are processed on your device and are not uploaded to SamaXon servers.

4. Website-Checking Tools (Server Fetch)
Tools that inspect a live web address — including Website Analyzer, Website SEO Audit, SEO / GEO / AEO Content Analyzer, Website Launch Readiness, Website Speed Checker, and Open Graph Preview Designer — send the public web address you enter to our server so it can fetch the page HTML or request speed measurements from an external measurement service. We do not require sign-in and do not store your scanned page content in a public profile.

5. AI-Powered Features
When an AI-powered feature or assistant is enabled and you actively submit a prompt or image (for example, the Ask Desk chat helper or an optional image-processing tool when activated), your submitted input is sent over HTTPS to our server and forwarded to the configured AI service provider (such as Google Gemini or an image API) solely to generate your requested response. Do not submit sensitive personal, medical, or payment secrets into chat or AI tools.

6. Browser Storage (Snapshots & Saved Progress)
Certain tools store optional preferences, checklists, or snapshots in your own browser's local storage so your work stays available when you revisit on the same device (for example, Website Launch Readiness checklist progress or saved Website Analyzer snapshots you explicitly create). You can clear this data anytime using the tool's clear button or your browser settings.

7. Basic Analytics & Operational Logs
We collect privacy-respecting usage counts (such as page visits and tool form submission events) and standard server logs (IP address, request time, error codes) to keep the site fast, diagnose errors, and prevent abuse.

8. Retention, Security & Deletion Requests
Project inquiries are kept only as long as needed to handle your request or ongoing project. You may request access to, correction of, or deletion of your submitted inquiry or application records at any time by emailing samaxonofficial@gmail.com.`,
  },
  terms: {
    key: 'terms',
    title: 'Terms of Service',
    lastUpdated: LEGAL_EFFECTIVE_DATE,
    content: `SamaXon Digital Solutions — Delhi-NCR, India · Effective date: ${LEGAL_EFFECTIVE_DATE}

1. 48-Hour Live Demo Scope
Our 48-hour live demo provides a clickable visual and structural preview based on the brief you submit. The 48-hour window starts once we confirm your brief, goals, and key content direction.

2. Milestone Delivery & Scope Changes
Full project builds follow an itemized written scope agreed before kickoff. Payments follow agreed milestones (typically 40% kickoff, 40% staging review, 20% launch and handover). Additions outside the agreed scope are quoted transparently before work starts.

3. Code, Assets & Domain Ownership
Upon final invoice settlement, clients receive full ownership of the custom project source code, repository access, and deployment configuration created for their project. Client domains remain registered directly under the client's own registrar account.

4. Free Browser Tools & Accuracy
Our free web, SEO, PDF, image, and business tools are provided "as is" for general assistance and planning. Outputs such as estimates, checklists, generated documents, name ideas, or visual signature stamps do not constitute legal, tax, trademark, or certified compliance advice. Always verify critical information independently.

5. Referral Partner Program Terms
Registered partners earn 15% on qualifying website and app projects and 20% on qualifying AI and automation projects (starting from ₹15,000), settled via UPI, NEFT/IMPS, or international wire within 48 hours of the referred client clearing their project kickoff or milestone invoice. Self-referrals or duplicate leads already in active discussion do not qualify.

6. Contact
Questions about these terms may be sent to samaxonofficial@gmail.com.`,
  },
  refund: {
    key: 'refund',
    title: 'Refund Policy',
    lastUpdated: LEGAL_EFFECTIVE_DATE,
    content: `SamaXon Digital Solutions — Delhi-NCR, India · Effective date: ${LEGAL_EFFECTIVE_DATE}

1. Demo-First Protection
We share a clickable live preview before requesting project kickoff payment. If you choose not to proceed after reviewing the preview, you owe nothing.

2. Milestone Fairness
Our standard payment split is 40% kickoff, 40% staging review, and 20% launch and handover. The 40% kickoff milestone covers dedicated engineering time once approved build work begins and is non-refundable once kickoff deliverables are underway; however, if you cancel before kickoff work begins or if we cannot deliver the agreed written deliverables within scope and cannot resolve the shortfall after review, the unfulfilled milestone payment (including up to the full 40% kickoff payment if not yet started) is refunded.

3. Third-Party Costs
Domain registrations, paid fonts, stock assets, or cloud hosting billed directly by third-party providers are governed by those providers' own refund rules.

4. Questions & Requests
For any billing or refund question, email samaxonofficial@gmail.com or message WhatsApp +91 80768 74034.`,
  },
};
