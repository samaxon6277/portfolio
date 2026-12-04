import { Link } from 'react-router-dom';
import {
  Globe,
  Smartphone,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Code2
} from 'lucide-react';
import SEO from '../components/SEO';

const SERVICE_PILLARS = [
  {
    id: 'custom-websites',
    number: '01',
    icon: Globe,
    title: 'Custom Business Websites',
    bestFor:
      'Founders, clinics, hospitality venues, architecture studios, and B2B service firms outgrowing slow templates.',
    summary:
      'Hand-crafted, fast-loading websites tailored around your brand positioning, mobile readability, and direct inquiry conversion.',
    included: [
      'Custom responsive UI tailored to your brand',
      'Clean technical SEO, semantic headings, and Schema.org markup',
      'Direct lead forms + WhatsApp inquiry routing',
      'Fast static or edge deployment with 100% code ownership'
    ],
    timeline: '48h live demo · 1–2 weeks to full launch',
    ctaLabel: 'Request Website Demo',
    ctaService: 'Custom Business Website',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)'
  },
  {
    id: 'web-mobile-apps',
    number: '02',
    icon: Smartphone,
    title: 'Web & Mobile App Development',
    bestFor:
      'Growing teams needing custom booking engines, client dashboards, internal tools, or customer-facing SaaS MVPs.',
    summary:
      'Full-stack React, TypeScript, Node.js, and mobile-ready web applications engineered with clean architecture and real authentication.',
    included: [
      'Interactive dashboards, booking calendars, or customer portals',
      'Secure database schemas & role-based access control',
      'Payment gateway, API, and cloud backend integrations',
      'Scalable modular codebase documented for your team'
    ],
    timeline: '48h interactive prototype · 3–6 weeks to production',
    ctaLabel: 'Discuss Your App Scope',
    ctaService: 'Web / Mobile App',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)'
  },
  {
    id: 'ai-automation',
    number: '03',
    icon: Cpu,
    title: 'AI & Workflow Automation',
    bestFor:
      'Sales-driven businesses losing leads to slow manual follow-ups, scattered spreadsheets, or repetitive admin work.',
    summary:
      'Practical workflow automations connecting your website forms, CRM, Google Sheets, WhatsApp/Telegram alerts, and AI assistants.',
    included: [
      'Instant WhatsApp & Telegram lead notifications',
      'Automated CRM, email, and Google Sheets synchronization',
      'Custom AI inquiry qualifiers & knowledge assistants',
      'Reliable webhook monitoring with zero recurring agency markup'
    ],
    timeline: '48h workflow proof · 1–2 weeks to live deployment',
    ctaLabel: 'Plan Your Automation',
    ctaService: 'AI & Workflow Automation',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)'
  }
];

export default function Services() {
  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pt-24 sm:pt-28 pb-12" id="services-page">
      <SEO
        title="Services | Custom Websites, Apps & AI Automation — SamaXon"
        description="Focused digital engineering for growing businesses: custom business websites, web & mobile app development, and AI workflow automation in Delhi-NCR, India."
        canonicalPath="/services"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Hero Header */}
        <section className="bento-surface p-7 sm:p-10 lg:p-12 text-left space-y-4">
          <span className="section-eyebrow block">Services</span>
          <h1 className="text-[32px] sm:text-[44px] font-bold text-[#161922] leading-[1.12] max-w-3xl">
            Focused digital engineering for growing businesses.
          </h1>
          <p className="text-[15.5px] sm:text-[16.5px] text-[#5A6475] leading-relaxed max-w-2xl">
            We do not spread ourselves thin across dozens of unrelated agency offerings. We focus deeply on three core disciplines — shipping clean code you own completely.
          </p>
        </section>

        {/* 3 Core Pillar Bento Cards */}
        <section aria-label="Core service pillars" className="space-y-6">
          {SERVICE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.id}
                id={pillar.id}
                className="bento-surface p-6 sm:p-8 lg:p-10 text-left"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Summary */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="w-12 h-12 rounded-[16px] flex items-center justify-center text-white shrink-0"
                        style={{ background: pillar.accent, boxShadow: pillar.shadow }}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#8E98A8] uppercase tracking-wider">
                          Pillar {pillar.number}
                        </span>
                        <h2 className="text-[22px] sm:text-[26px] font-bold text-[#161922] leading-tight">
                          {pillar.title}
                        </h2>
                      </div>
                    </div>

                    <p className="text-[15px] text-[#5A6475] leading-relaxed">
                      {pillar.summary}
                    </p>

                    <div className="soft-card p-4 space-y-1">
                      <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#8E98A8]">
                        Best For
                      </div>
                      <p className="text-[14px] text-[#161922] leading-relaxed">
                        {pillar.bestFor}
                      </p>
                    </div>
                  </div>

                  {/* Right Inclusions + Timeline + CTA */}
                  <div className="lg:col-span-6 soft-card p-6 space-y-5">
                    <div className="space-y-3">
                      <div className="text-[12px] font-semibold uppercase tracking-wider text-[#8E98A8]">
                        What&rsquo;s Included
                      </div>
                      <ul className="space-y-2.5">
                        {pillar.included.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#161922]">
                            <CheckCircle2 className="w-4 h-4 text-[#27C393] shrink-0 mt-0.5" strokeWidth={1.75} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-900/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-[13.5px] text-[#5A6475] font-medium">
                        <Clock className="w-4 h-4 text-[#5B7CFA] shrink-0" strokeWidth={1.75} />
                        <span>{pillar.timeline}</span>
                      </div>

                      <Link
                        to={`/contact?service=${encodeURIComponent(pillar.ctaService)}`}
                        className="soft-cta-dark px-5 py-2.5 text-[13.5px] shrink-0 self-start sm:self-auto"
                      >
                        <span>{pillar.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Engineering Guarantees Strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <div className="soft-card p-6 flex items-start gap-4">
            <div className="w-10 h-10 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.06] flex items-center justify-center text-[#5B7CFA] shrink-0">
              <Code2 className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h3 className="text-[17px] font-semibold text-[#161922]">100% Source Code &amp; Domain Ownership</h3>
              <p className="text-[14px] text-[#5A6475] leading-relaxed">
                Your domain stays in your account, your repository transfers directly to you, and there are zero forced monthly lock-in fees.
              </p>
            </div>
          </div>

          <div className="soft-card p-6 flex items-start gap-4">
            <div className="w-10 h-10 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.06] flex items-center justify-center text-[#27C393] shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h3 className="text-[17px] font-semibold text-[#161922]">Transparent Pricing Before We Code</h3>
              <p className="text-[14px] text-[#5A6475] leading-relaxed">
                Review clear starting tiers and itemized deliverables before approving your build. No surprise add-on fees for basic SEO or responsive mobile polish.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
