import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, ChevronDown, MessageCircle } from 'lucide-react';
import SEO from '../components/SEO';
import ScrollReveal from '../components/ui/ScrollReveal';
import { StaggerContainer, StaggerItem } from '../components/ui/StaggerContainer';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { useLivePricingPlans } from '../utils/useLiveSiteData';

const PRICING_TIERS = [
  {
    id: 'starter',
    name: 'Starter Business Website',
    price: 'From ₹15,000',
    priceRange: 'Typical range: ₹15,000 – ₹30,000',
    subtitle: 'Ideal for clinics, consultants, studios, and local businesses needing a fast, high-trust online presence.',
    featured: false,
    timeline: '48h live demo · 7–10 days launch',
    features: [
      'Up to 5 custom-designed responsive pages',
      'Mobile-first UI built on React & Tailwind CSS',
      'Built-in technical SEO, OpenGraph & Schema.org markup',
      'Direct contact form + one-tap WhatsApp routing',
      'Domain connection, SSL & 100% source code handover'
    ],
    ctaLabel: 'Request Starter Demo',
    budgetParam: '₹15k–₹30k'
  },
  {
    id: 'growth',
    name: 'Growth / Custom Web System',
    price: 'From ₹35,000',
    priceRange: 'Typical range: ₹35,000 – ₹75,000',
    subtitle: 'Designed for hospitality brands, multi-service companies, and teams needing interactive booking or lead systems.',
    featured: true,
    timeline: '48h live demo · 2–3 weeks launch',
    features: [
      'Up to 12 custom pages & dynamic showcase sections',
      'Interactive estimators, slot selectors, or custom inquiry flows',
      'Automated lead alerts to WhatsApp, Telegram, or Google Sheets',
      'Clean admin content controls or CMS integration',
      'Core Web Vitals speed tuning + 30 days post-launch support'
    ],
    ctaLabel: 'Request Growth Demo',
    budgetParam: '₹35k–₹75k'
  },
  {
    id: 'custom-app',
    name: 'Web App / Mobile App / AI Automation',
    price: 'From ₹80,000',
    priceRange: 'Typical range: ₹80,000 – ₹2,00,000+',
    subtitle: 'For founders building SaaS MVPs, customer dashboards, mobile apps, or custom AI workflow pipelines.',
    featured: false,
    timeline: '48h clickable prototype · 4–6 weeks',
    features: [
      'Custom React / TypeScript web or cross-platform mobile apps',
      'Database design, authentication & role-based dashboards',
      'Payment gateways, API integrations & AI automation agents',
      'Milestone-based delivery with full repository access from Day 1',
      'Direct engineering communication — zero agency markups'
    ],
    ctaLabel: 'Discuss Custom Scope',
    budgetParam: '₹80k+'
  }
];

const PRICING_FAQS = [
  {
    q: 'Is the 48-hour live demo really free?',
    a: 'Yes. Share a quick brief and we prepare a clickable preview showing your layout direction, typography, and mobile polish within 48 hours. You only pay if you choose to proceed with the full build.'
  },
  {
    q: 'Are there any hidden monthly maintenance or SEO schema charges?',
    a: 'No. Technical SEO basics, clean semantic HTML, OpenGraph metadata, and Schema.org structured data are included in every build. You own 100% of your code and domain, with no mandatory monthly retainer.'
  },
  {
    q: 'What are the hosting and domain costs after launch?',
    a: 'Most marketing websites deploy on free or low-cost tiers (Vercel, Cloudflare Pages, or Netlify), meaning your ongoing cost is usually just your annual domain renewal (~₹800–₹1,200/year). For database-backed apps, we help you set up hosting directly under your own account.'
  },
  {
    q: 'How are project payments structured?',
    a: 'We keep payments simple and milestone-based: after you approve the 48-hour demo and itemized scope, we take a 40% kickoff milestone, 40% upon staging review, and the final 20% at launch and code handover.'
  },
  {
    q: 'Can you upgrade an existing website instead of starting from scratch?',
    a: 'Yes. We can modernize your existing site into a faster, cleaner codebase while preserving your domain authority, URL structure, and existing SEO rankings through clean 301 redirects.'
  }
];

export default function Pricing() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const livePricingPlans = useLivePricingPlans();
  const whatsappUrl = getWhatsAppInquiryUrl(
    'Hello SamaXon, I reviewed your pricing tiers and would like an itemized quote for my project.'
  );

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pb-12 overflow-x-clip" id="pricing-page">
      <SEO
        title="Pricing | Transparent Website & App Tiers — SamaXon"
        description="Transparent INR starting tiers for custom business websites (From ₹15,000), custom web systems (From ₹35,000), and web/mobile apps & AI automation (From ₹80,000). Zero hidden fees."
        canonicalPath="/pricing"
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-4">
        <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
          Pricing
        </span>
        <h1 className="text-[32px] sm:text-[44px] font-bold text-white leading-[1.12] max-w-3xl">
          Transparent starting tiers. Zero hidden fees.
        </h1>
        <p className="text-[15.5px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed max-w-2xl">
          Every build includes responsive mobile engineering, built-in technical SEO, and 100% source code ownership — with no forced monthly agency retainers.
        </p>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-14">

        {/* 3 Pricing Tiers Grid (2 cols on tablet, 3 cols on desktop) */}
        <section aria-label="Pricing tiers">
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch">
            {livePricingPlans.map((plan) => {
              const nameLower = (plan.name || '').toLowerCase();
              const staticMatch =
                plan.id === 'price-custom' || plan.category === 'app' || nameLower.includes('app') || nameLower.includes('ai')
                  ? PRICING_TIERS[2]
                  : plan.id === 'price-growth' || plan.popular || nameLower.includes('growth')
                  ? PRICING_TIERS[1]
                  : PRICING_TIERS[0];
              const priceRange = staticMatch.priceRange;
              const budgetParam = staticMatch.budgetParam;
              const ctaLabel = staticMatch.ctaLabel;
              return (
                <StaggerItem key={plan.id} className="h-full">
                  <article
                    className={`rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-7 text-left h-full soft-card-hover ${
                      plan.popular
                        ? 'bg-white border-2 border-[#5146D6]/30 shadow-[0_18px_38px_-14px_rgba(81,70,214,0.2),0_2px_6px_rgba(15,23,42,0.04)] lg:-translate-y-2'
                        : 'bento-surface'
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-semibold text-[#4B5565]">{plan.deliveryTime}</span>
                        {plan.popular && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#5146D6]/12 text-[#5146D6] border border-[#5146D6]/20 text-[11px] font-bold whitespace-nowrap">
                            Most Popular
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 pt-1">
                        <h2 className="text-[20px] font-bold text-[#171A24] leading-snug">
                          {plan.name}
                        </h2>
                        <div className="text-[28px] sm:text-[30px] font-bold text-[#171A24] tracking-tight tabular-nums">
                          {plan.price}
                        </div>
                        <div className="text-[12.5px] font-semibold text-[#5146D6]">
                          {priceRange}
                        </div>
                        <p className="text-[14.5px] text-[#4B5565] leading-relaxed">
                          {plan.subtitle}
                        </p>
                      </div>

                      <ul className="space-y-2.5 pt-4 border-t border-slate-900/[0.07]">
                        {(plan.features || []).map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5 text-[14px] text-[#171A24]">
                            <CheckCircle2 className="w-4 h-4 text-[#0D8A65] shrink-0 mt-0.5" strokeWidth={1.9} />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to={`/contact?service=${encodeURIComponent(plan.name)}&budget=${encodeURIComponent(budgetParam)}`}
                      className={`mt-auto min-h-[48px] w-full py-3 px-5 text-[14.5px] whitespace-nowrap ${
                        plan.popular ? 'soft-cta-indigo' : 'soft-cta-dark'
                      }`}
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                    </Link>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </section>

        {/* Clean FAQ Accordion in Soft-3D White Cards */}
        <section aria-label="Pricing frequently asked questions" className="space-y-6">
          <div className="text-left space-y-1.5 max-w-xl">
            <span className="section-eyebrow block">Common Questions</span>
            <h2 className="text-[26px] sm:text-[32px] font-bold text-[#161922]">
              Straight answers before you spend a rupee.
            </h2>
          </div>

          <div className="space-y-3">
            {PRICING_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.q} className="soft-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-[16px] font-semibold text-[#161922] leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#5A6475] shrink-0 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180 text-[#5B7CFA]' : ''
                      }`}
                      strokeWidth={1.75}
                    />
                  </button>
                  <div
                    className={`grid ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                    style={{
                      transition: isOpen
                        ? 'grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease 20ms'
                        : 'grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease',
                    }}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-5 pt-0 text-[14.5px] text-[#5A6475] leading-relaxed border-t border-slate-900/[0.04]">
                        <div className="pt-3.5">{faq.a}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Direct WhatsApp Clarification Strip */}
        <ScrollReveal>
          <section className="soft-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-left">
            <div className="space-y-1">
              <h3 className="text-[19px] font-semibold text-[#171A24]">
                Unsure which tier fits your requirement?
              </h3>
              <p className="text-[14.5px] text-[#4B5565]">
                Send us a quick voice note or message on WhatsApp and we will reply with an honest scope estimate.
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-pill min-h-[44px] px-5 py-2.5 text-[14px] font-semibold text-[#171A24] shrink-0 self-start sm:self-center inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <span className="w-7 h-7 rounded-full bg-emerald-500/15 text-[#0D8A65] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-[#0D8A65]" strokeWidth={2} />
              </span>
              <span>{`WhatsApp ${SITE_CONFIG.phoneWhatsapp}`}</span>
            </a>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
