'use client';

import { Link } from 'react-router-dom';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';

const ENGINEERING_STANDARDS = [
  {
    icon: Sparkles,
    title: 'Clean UI',
    description:
      'Interfaces designed for calm readability, clear visual hierarchy, and effortless navigation — never cluttered with popups or template noise.',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)'
  },
  {
    icon: Zap,
    title: 'Fast Load Times',
    description:
      'Lean React & TypeScript bundles, optimized assets, and clean static pre-rendering so pages feel responsive even on congested mobile networks.',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)'
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Ownership',
    description:
      'Your domain stays in your own registrar, your code transfers cleanly to your repository, and you are never trapped in recurring platform rent.',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)'
  },
  {
    icon: MessageSquare,
    title: 'Direct Communication',
    description:
      'You speak directly with the founder and engineers building your project on WhatsApp or call — clear timelines, honest tradeoffs, zero sales scripts.',
    accent: 'var(--accent-amber)',
    shadow: '0 8px 20px -4px rgba(245, 158, 11, 0.34)'
  }
];

const QUALITY_CHECKLIST = [
  'Checked across common mobile, tablet, and desktop screen sizes before launch',
  'Search-friendly titles, headings, and structured data configured (search rankings vary by site and competition)',
  'User sign-in, form checks, and database permissions configured for web apps',
  'Source code repository and domain ownership transferred to your accounts at launch'
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pb-12 overflow-x-clip" id="about-page">
      <SEO
        title="About SamaXon Digital Solutions | Founder-Led Studio in Delhi-NCR"
        description="Learn how SamaXon Digital Solutions in Delhi-NCR builds fast custom websites, web apps, and AI workflow automations with direct founder execution and 48-hour live demos."
        canonicalPath="/about"
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.10] border border-white/[0.16] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#D6E3FF]">
              <MapPin className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
              <span>Delhi-NCR, India</span>
            </div>

            <h1 className="text-[32px] sm:text-[44px] font-bold text-white leading-[1.12]">
              A founder-led studio built on speed and honest craft.
            </h1>

            <p className="text-[15.5px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed">
              SamaXon Digital Solutions started with a simple frustration: small and growing businesses were forced to choose between slow, generic templates or overpriced agency timelines that took weeks just to show a static mockup.
            </p>

            <p className="text-[15.5px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed">
              We flipped that workflow. Instead of pitch decks and padded estimates, we build a clickable staging demo in 48 hours so you can judge our UI craft and engineering quality firsthand before committing.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-[22px] bg-white/[0.08] border border-white/[0.14] p-6 sm:p-7 space-y-5">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
              How We Operate
            </span>
            <h2 className="text-[20px] font-semibold text-white leading-snug">
              Founder-led. Direct accountability.
            </h2>
            <p className="text-[14.5px] text-[#C7D7FF] leading-relaxed">
              Based in Delhi-NCR, we work directly with founders, clinics, hospitality venues, and local businesses. Every project is led by the founder, bringing in remote specialists when a project calls for extra capacity.
            </p>
            <div className="pt-3 border-t border-white/[0.12] grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              <span className="rounded-full bg-white/[0.10] border border-white/[0.14] px-3 py-1.5 text-[12px] font-semibold text-white text-center whitespace-nowrap">
                Demo-First Workflow
              </span>
              <span className="rounded-full bg-white/[0.10] border border-white/[0.14] px-3 py-1.5 text-[12px] font-semibold text-white text-center whitespace-nowrap">
                Direct Founder Access
              </span>
              <span className="rounded-full bg-white/[0.10] border border-white/[0.14] px-3 py-1.5 text-[12px] font-semibold text-white text-center whitespace-nowrap">
                100% Code Ownership
              </span>
            </div>
          </div>
        </div>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-12">

        {/* 4 Engineering Standards */}
        <section aria-label="Engineering standards" className="space-y-6">
          <div className="text-left space-y-1.5 max-w-xl">
            <span className="section-eyebrow block">Engineering Standards</span>
            <h2 className="text-[26px] sm:text-[34px] font-bold text-[#161922]">
              Four principles behind every build.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ENGINEERING_STANDARDS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="soft-card soft-card-hover p-6 space-y-4 text-left">
                  <div
                    className="w-11 h-11 rounded-[14px] flex items-center justify-center text-white"
                    style={{ background: item.accent, boxShadow: item.shadow }}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[17px] font-semibold text-[#161922]">{item.title}</h3>
                    <p className="text-[14px] text-[#5A6475] leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quality Checklist */}
        <section aria-label="Quality checklist" className="bento-surface p-7 sm:p-10 text-left space-y-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="section-eyebrow block">Before Every Launch</span>
            <h2 className="text-[24px] sm:text-[30px] font-bold text-[#161922]">
              Quality Checklist
            </h2>
            <p className="text-[15px] text-[#5A6475]">
              Every website and application passes a practical engineering review before it goes live on your domain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {QUALITY_CHECKLIST.map((point) => (
              <div key={point} className="soft-card p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#27C393] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span className="text-[14.5px] text-[#161922] leading-relaxed">{point}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="soft-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-[#161922]">
              Have a project in mind? Let&rsquo;s build your 48-hour preview.
            </h2>
            <p className="text-[15px] text-[#5A6475]">
              Share a short brief and see what your new site or web app can look like in two days.
            </p>
          </div>
          <Link to="/contact" className="soft-cta-dark px-6 py-3.5 text-[14.5px] shrink-0 self-start md:self-center">
            <span>Start a Brief</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </section>
      </div>
    </div>
  );
}
