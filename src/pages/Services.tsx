import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Code2,
} from 'lucide-react';
import SEO from '../components/SEO';
import ScrollReveal from '../components/ui/ScrollReveal';
import ServiceImage from '../components/ui/ServiceImage';
import { useLiveServices } from '../utils/useLiveSiteData';
import PageHeroBanner from '../components/ui/PageHeroBanner';

export default function Services() {
  const { hash } = useLocation();
  const liveServices = useLiveServices();

  // Smoothly scroll to the targeted service card when arriving via /services#<id>
  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pb-8 sm:pb-10 overflow-x-clip" id="services-page">
      <SEO
        title="Services | Websites, Apps, AI, Bots, SEO, GBP, Audits & Graphic Design — SamaXon"
        description="Complete end-to-end digital services from SamaXon in Delhi-NCR: custom websites, web & mobile apps, AI automation, WhatsApp & Telegram bots, SEO, booking systems, Google Business Profile setup & audit, website audits, and graphic design."
        canonicalPath="/services"
      />

      {/* Full-Bleed Deep-Blue Hero Header + Quick Jump Index */}
      <PageHeroBanner maxWidthClass="max-w-7xl" innerClassName="space-y-6">
        <div className="space-y-4">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
            {`Everything Digital · ${liveServices.length} Services`}
          </span>
          <h1 className="text-[30px] sm:text-[42px] lg:text-[46px] font-bold text-white leading-[1.12] max-w-4xl">
            Complete digital engineering, automation, growth &amp; design — under one roof.
          </h1>
          <p className="text-[15px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed max-w-3xl">
            Whether you need a fast business website, a custom mobile app, WhatsApp &amp; Telegram bots, SEO, Google Business Profile setup or audit, website audit, or cohesive graphic design, we deliver clean work you own 100%.
          </p>
        </div>

        {/* Clean High-Contrast Jump Links */}
        <div className="pt-2 flex flex-wrap gap-2">
          {liveServices.map((service) => (
            <a
              key={service.id}
              href={`#${service.id}`}
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/[0.10] hover:bg-white hover:text-[#0B1736] border border-white/[0.16] text-[12.5px] font-semibold text-white transition-colors inline-flex items-center whitespace-nowrap"
            >
              {service.shortTitle}
            </a>
          ))}
        </div>
      </PageHeroBanner>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-10 sm:space-y-12">

        {/* All 11 Service Bento Cards with Matched Deep-Blue Agency Visuals */}
        <section aria-label="All digital services" className="space-y-6">
          {liveServices.map((service, idx) => {
            const Icon = service.icon;
            return (
              <ScrollReveal key={service.id} delay={Math.min(idx * 0.03, 0.12)}>
                <article
                  id={service.id}
                  className="scroll-mt-24 bento-surface soft-card-hover p-5 sm:p-8 lg:p-9 text-left"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                    {/* Left Visual + Overview */}
                    <div className="lg:col-span-6 flex flex-col gap-5">
                      <div className="overflow-hidden rounded-[18px] bg-[#06132E] aspect-[16/9] w-full shrink-0">
                        <ServiceImage
                          src={service.image}
                          fallbackSrc={`/images/services/${service.id}.webp`}
                          alt={service.imageAlt}
                          title={service.shortTitle}
                          icon={Icon}
                          loading={idx < 2 ? 'eager' : 'lazy'}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-11 h-11 rounded-[14px] flex items-center justify-center text-white shrink-0"
                              style={{ background: service.accent, boxShadow: service.shadow }}
                            >
                              <Icon className="w-5 h-5" strokeWidth={1.85} />
                            </div>
                            <div className="min-w-0">
                              <span className="text-[11.5px] font-semibold text-[#64748B] uppercase tracking-wider block">
                                {`Service ${service.number} · ${service.category}`}
                              </span>
                              <h2 className="text-[20px] sm:text-[24px] font-bold text-[#161922] leading-tight">
                                {service.title}
                              </h2>
                            </div>
                          </div>

                          <div className="text-left sm:text-right shrink-0">
                            <span className="text-[14.5px] font-bold text-[#5146D6] whitespace-nowrap tabular-nums block">
                              {service.priceLabel}
                            </span>
                            {service.priceNote && (
                              <span className="text-[11.5px] text-[#64748B] block">
                                {service.priceNote}
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-[14.5px] sm:text-[15px] text-[#4B5565] leading-relaxed">
                          {service.summary}
                        </p>
                      </div>
                    </div>

                    {/* Right Inclusions + Best For + Timeline + CTAs */}
                    <div className="lg:col-span-6 soft-card p-5 sm:p-6 flex flex-col justify-between gap-5">
                      <div className="space-y-5">
                        <div className="space-y-3">
                          <div className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
                            What&rsquo;s Included
                          </div>
                          <ul className="space-y-2.5">
                            {service.included.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-[14px] sm:text-[14.5px] text-[#161922] leading-snug"
                              >
                                <CheckCircle2
                                  className="w-4 h-4 text-[#0D8A65] shrink-0 mt-0.5"
                                  strokeWidth={1.9}
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.06] space-y-1">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                            Best For
                          </div>
                          <p className="text-[13.5px] text-[#161922] leading-relaxed">
                            {service.bestFor}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-900/[0.07] space-y-4">
                        <div className="flex items-center gap-2 text-[13px] sm:text-[13.5px] text-[#5A6475] font-medium">
                          <Clock className="w-4 h-4 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                          <span>{service.timeline}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <Link
                            to={`/contact?service=${encodeURIComponent(service.ctaService)}`}
                            className="soft-cta-dark min-h-[44px] px-5 py-2.5 text-[13.5px] shrink-0 whitespace-nowrap"
                          >
                            <span>{service.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                          </Link>

                          {service.secondaryLink && (
                            <Link
                              to={service.secondaryLink.to}
                              className="soft-pill min-h-[44px] px-5 py-2.5 text-[13.5px] shrink-0 whitespace-nowrap"
                            >
                              <span>{service.secondaryLink.label}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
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
              <h3 className="text-[17px] font-semibold text-[#161922]">100% Source Code &amp; Asset Ownership</h3>
              <p className="text-[14px] text-[#5A6475] leading-relaxed">
                Your domain, repositories, bot accounts, design files, and profiles transfer directly to you with zero forced lock-in fees.
              </p>
            </div>
          </div>

          <div className="soft-card p-6 flex items-start gap-4">
            <div className="w-10 h-10 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.06] flex items-center justify-center text-[#27C393] shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h3 className="text-[17px] font-semibold text-[#161922]">Transparent Pricing &amp; Custom Quotes</h3>
              <p className="text-[14px] text-[#5A6475] leading-relaxed">
                Clear package starting prices for websites and apps, and honest itemized custom quotes for bots, SEO, audits, GBP, and graphic design.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
