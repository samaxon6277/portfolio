'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  DollarSign,
  Globe,
  Handshake,
  HelpCircle,
  MessageSquare,
  Percent,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import SEO from '../components/SEO';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import { supabaseService } from '../utils/supabaseService';
import { isSupabaseConfigured } from '../utils/supabase';
import { analytics } from '../utils/analytics';
import { SendButton, SendButtonState } from '../components/ui/SendButton';
import { CustomSlider } from '../components/ui/CustomSlider';
import RollingNumber from '../components/ui/RollingNumber';
import SuccessRewardCard from '../components/ui/SuccessRewardCard';
import SlidingPillTrack from '../components/ui/SlidingPillTrack';
import ScrollReveal from '../components/ui/ScrollReveal';
import CustomSelect from '../components/ui/CustomSelect';
import { Lead } from '../types';
import PageHeroBanner from '../components/ui/PageHeroBanner';

const PARTNER_FAQS = [
  {
    q: 'How and when are referral commissions paid out?',
    a: 'Commissions are settled via UPI, NEFT/IMPS, or international wire within 48 hours of the referred client clearing their project kickoff or milestone invoice. There are no minimum payout thresholds.',
  },
  {
    q: 'Do I have to manage the client or handle technical support after referring?',
    a: 'No. You simply make the warm introduction or submit the referral brief. Our senior engineering team handles the 48-hour live demo, scoping, development, deployment, and ongoing client support.',
  },
  {
    q: 'What types of projects qualify for the 15%–20% commission?',
    a: 'All custom websites, e-commerce storefronts, mobile apps (iOS/Android), custom admin dashboards, and AI/WhatsApp automation workflows starting from ₹15,000 qualify.',
  },
  {
    q: 'Can agencies or consultants white-label SamaXon as their build partner?',
    a: 'Yes. You can either refer clients directly for a flat 15%–20% payout, or partner with us on a confidential white-label basis where we build under your agency umbrella.',
  },
];

const DEAL_PRESETS = [
  { label: 'Starter Site (₹15k)', value: 15000 },
  { label: 'Growth System (₹35k)', value: 35000 },
  { label: 'Custom App / AI (₹80k)', value: 80000 },
  { label: 'Larger Build (₹1.5L)', value: 150000 },
];

const REFERRAL_CHANNELS = [
  'Founders & Business Owners in My Network',
  'Clients From My Agency / Freelance Work',
  'Local Businesses (Clinics, Hotels, Studios)',
  'LinkedIn / Social Media Introductions',
  'Other',
];

export default function Partner() {
  const [referralsPerMonth, setReferralsPerMonth] = useState<number>(2);
  const [avgProjectValue, setAvgProjectValue] = useState<number>(35000);
  const [commissionCategory, setCommissionCategory] = useState<'web_app' | 'ai_automation'>('web_app');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Partner Registration Form State
  const [partnerForm, setPartnerForm] = useState({
    fullName: '',
    email: '',
    whatsapp: '',
    roleOrCompany: '',
    city: '',
    referralChannel: 'Founders & Business Owners in My Network',
    notes: '',
  });
  const [sendState, setSendState] = useState<SendButtonState>('idle');
  const [formError, setFormError] = useState('');
  const [submitFailed, setSubmitFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: boolean; whatsapp?: boolean; email?: boolean }>({});
  const [partnerRegistered, setPartnerRegistered] = useState<{
    partnerCode: string;
    name: string;
  } | null>(null);

  const commissionRate = commissionCategory === 'web_app' ? 0.15 : 0.2;
  const payoutPerDeal = Math.round(avgProjectValue * commissionRate);
  const monthlyEarnings = payoutPerDeal * referralsPerMonth;
  const annualEarnings = monthlyEarnings * 12;

  const formatINR = (num: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const missing = {
      fullName: !partnerForm.fullName.trim(),
      whatsapp: !partnerForm.whatsapp.trim(),
      email: !partnerForm.email.trim(),
    };
    setFieldErrors(missing);
    if (missing.fullName || missing.whatsapp || missing.email) {
      setFormError('Please fill in the highlighted required fields: full name, WhatsApp number, and email address.');
      setSendState('error');
      setTimeout(() => setSendState('idle'), 2800);
      return;
    }

    setSendState('processing');
    setSubmitFailed(false);
    const codeSuffix = Math.floor(1000 + Math.random() * 9000);
    const cleanInitials =
      partnerForm.fullName
        .trim()
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 3) || 'SMX';
    const generatedCode = `SMX-PARTNER-${cleanInitials}${codeSuffix}`;

    const leadPayload: Lead = {
      id: `lead-partner-${Date.now()}`,
      name: partnerForm.fullName.trim(),
      businessName: partnerForm.roleOrCompany.trim() || 'Referral Partner',
      phone: partnerForm.whatsapp.trim(),
      email: partnerForm.email.trim(),
      city: partnerForm.city.trim() || 'India',
      serviceNeeded: `Partner Program Registration (${generatedCode})`,
      currentProblem: `Partner Network Channel: ${partnerForm.referralChannel}`,
      desiredTimeline: 'Immediate Partner Onboarding',
      budgetRange: `Est. ${referralsPerMonth} referrals/mo @ ${formatINR(avgProjectValue)}`,
      message: `[PARTNER APPLICATION]
Partner Code: ${generatedCode}
Role / Company: ${partnerForm.roleOrCompany || 'Independent Consultant'}
Primary Network: ${partnerForm.referralChannel}
Notes: ${partnerForm.notes || 'Standard Partner Enrollment'}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    // Success (and the partner code) only when the server or the database
    // confirms the save — a local-only copy is not proof (AuditFixRequest pattern).
    const dbSaved = isSupabaseConfigured
      ? await supabaseService.upsertLead(leadPayload).catch(() => false)
      : false;

    let serverSaved = false;
    try {
      const response = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: leadPayload.id,
          name: leadPayload.name,
          businessName: leadPayload.businessName,
          business: leadPayload.businessName,
          phone: leadPayload.phone,
          email: leadPayload.email,
          city: leadPayload.city,
          serviceNeeded: leadPayload.serviceNeeded,
          budget: leadPayload.budgetRange,
          budgetRange: leadPayload.budgetRange,
          message: leadPayload.message,
          source: 'partner_program',
        }),
      });
      const json = await response.json().catch(() => null);
      serverSaved = response.ok && json?.success === true && json?.dbPersisted !== false;
    } catch {
      serverSaved = false;
    }

    if (!serverSaved && !dbSaved) {
      setSendState('error');
      setSubmitFailed(true);
      setFormError(
        'Sorry, we could not save your partner registration just now — it has not reached us yet, so no partner code has been issued. Please try again, or message the partner desk on WhatsApp below.'
      );
      setTimeout(() => setSendState('idle'), 2800);
      return;
    }

    analytics.trackFormSubmit();
    setSendState('success');
    setTimeout(() => {
      setPartnerRegistered({
        partnerCode: generatedCode,
        name: partnerForm.fullName.trim(),
      });
    }, 600);
  };

  return (
    <div
      className="min-h-screen bg-[#EEF0F4] text-[#171A24] pb-8 sm:pb-10 space-y-12 sm:space-y-14 text-left overflow-x-clip"
      id="partner-program-page"
    >
      <SEO
        title="Partner & Referral Program — Earn 15% to 20% Commission | SamaXon Digital Solutions"
        description="Join the SamaXon Partner Program. Refer businesses needing custom websites, mobile apps, or AI automations and earn 15%–20% direct payout within 48 hours of the referred client clearing their kickoff or milestone invoice."
        canonicalPath="/partner"
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.14] border border-white/[0.18] text-white text-[12px] font-semibold inline-flex items-center gap-1.5">
                <Handshake className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
                <span>Official Referral &amp; Agency Partner Program</span>
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.14] text-[12px] font-semibold text-[#D6E3FF]">
                15% – 20% Direct Payout
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-[-0.03em] leading-[1.12]">
              Turn your business network into{' '}
              <span className="text-[#BDD6FF]">high-trust referral revenue.</span>
            </h1>

            <p className="text-[16px] text-[#C7D7FF] leading-relaxed max-w-2xl">
              Know a founder, clinic, hospitality group, or growing brand looking for a custom website, mobile app, or AI workflow? Introduce them to SamaXon. We build a clickable 48-hour demo to close the deal, and you earn up to 20% commission.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#partner-registration-form"
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#F1F5FF] text-[#0B1736] font-bold px-6 py-3.5 text-[14.5px] transition-colors"
              >
                <span>Become a Referral Partner</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </a>
              <a
                href="#commission-calculator"
                className="inline-flex items-center gap-2 rounded-full bg-white/[0.10] hover:bg-white/[0.16] border border-white/[0.18] text-white font-semibold px-6 py-3.5 text-[14.5px] transition-colors"
              >
                <span>Calculate Your Payout</span>
              </a>
            </div>
          </div>

          {/* Right Commission Tier Summary Cards */}
          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-white/[0.07] p-4 sm:p-5 border border-white/[0.14] space-y-3">
              <div className="soft-pill-indigo rounded-[18px] p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80 block">
                    Custom Websites &amp; Mobile Apps
                  </span>
                  <div className="text-2xl font-bold text-white mt-0.5">15% Commission</div>
                  <span className="text-[12px] text-white/85">
                    Paid within 48h of client kickoff
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-white text-[#171A24] text-[11.5px] font-bold shrink-0">
                  • Active
                </span>
              </div>

              <div className="soft-pill-mint rounded-[18px] p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/85 block">
                    AI Workflows, SaaS &amp; Automations
                  </span>
                  <div className="text-2xl font-bold text-white mt-0.5">20% Commission</div>
                  <span className="text-[12px] text-white/90">
                    Includes recurring expansion milestones
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-white text-[#171A24] text-[11.5px] font-bold shrink-0">
                  • High Yield
                </span>
              </div>

              <div className="rounded-[18px] bg-white/[0.09] border border-white/[0.14] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full soft-orb flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-white" strokeWidth={2} />
                  </div>
                  <div>
                    <div className="text-[13.5px] font-bold text-white">
                      48-Hour Demo Closes Deals Fast
                    </div>
                    <div className="text-[12px] text-[#C7D7FF]">
                      Your referrals see live software before paying
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageHeroBanner>

      {/* =====================================================================
          2. INTERACTIVE SOFT-3D COMMISSION CALCULATOR
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24" id="commission-calculator">
        <div id="commission" className="scroll-mt-24" />
        <ScrollReveal className="bento-surface p-4 sm:p-10 lg:p-12 space-y-6 sm:space-y-8 overflow-x-clip">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Interactive Earnings Estimator</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Calculate your monthly &amp; annual partner payout.
              </h2>
            </div>

            {/* Zero-Glitch Sliding Category Toggle Track */}
            <SlidingPillTrack
              items={[
                {
                  id: 'web_app',
                  ariaLabel: 'Web and Mobile Apps (15% commission)',
                  label: (
                    <>
                      <span className="sm:hidden">Web &amp; Apps (15%)</span>
                      <span className="hidden sm:inline">Web &amp; Mobile Apps (15%)</span>
                    </>
                  ),
                },
                {
                  id: 'ai_automation',
                  ariaLabel: 'AI and Custom SaaS (20% commission)',
                  label: (
                    <>
                      <span className="sm:hidden">AI &amp; SaaS (20%)</span>
                      <span className="hidden sm:inline">AI &amp; Custom SaaS (20%)</span>
                    </>
                  ),
                },
              ]}
              activeId={commissionCategory}
              onChange={(id) => setCommissionCategory(id as 'web_app' | 'ai_automation')}
              ariaLabel="Commission tier category"
              insetY={4}
              trackClassName="soft-inset p-1 rounded-full grid grid-cols-2 sm:inline-flex items-center gap-1 w-full sm:w-auto sm:self-start max-w-full"
              pillClassName="rounded-full bg-white shadow-[0_4px_12px_-2px_rgba(23,26,36,0.12),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
              buttonClassName="min-h-[44px] justify-center px-2.5 sm:px-4 py-2 rounded-full text-[12px] sm:text-[12.5px] font-semibold"
              activeButtonClassName="text-[#171A24] font-bold"
              inactiveButtonClassName="text-[#4B5565] hover:text-[#171A24]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left Controls */}
            <div className="lg:col-span-7 soft-card p-4 sm:p-8 space-y-6 sm:space-y-7 flex flex-col justify-between min-w-0">
              <div className="space-y-6 sm:space-y-7">
                {/* Slider 1: Referrals per month */}
                <div className="space-y-1">
                  <CustomSlider
                    id="partner-referrals-slider"
                    label="Closed Referrals Per Month"
                    min={1}
                    max={15}
                    step={1}
                    value={referralsPerMonth}
                    onChange={setReferralsPerMonth}
                    formatValue={(val) => `${val} ${val === 1 ? 'deal' : 'deals'} / mo`}
                    showTicks={false}
                  />
                  <div className="flex justify-between text-[11.5px] text-[#596273] px-2.5 tabular-nums">
                    <span>
                      <span className="sm:hidden">1/mo</span>
                      <span className="hidden sm:inline">1 referral/mo</span>
                    </span>
                    <span className="hidden sm:inline">5 referrals/mo</span>
                    <span className="hidden sm:inline">10 referrals/mo</span>
                    <span>
                      <span className="sm:hidden">15/mo</span>
                      <span className="hidden sm:inline">15 referrals/mo</span>
                    </span>
                  </div>
                </div>

                {/* Slider 2: Average Project Value */}
                <div className="space-y-3">
                  <CustomSlider
                    id="partner-deal-value-slider"
                    label="Average Client Project Value (INR)"
                    min={15000}
                    max={500000}
                    step={5000}
                    value={avgProjectValue}
                    onChange={setAvgProjectValue}
                    formatValue={(val) => formatINR(val)}
                    minLabel="₹15,000"
                    maxLabel="₹5,00,000"
                    showTicks={false}
                  />

                  {/* Preset Quick Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {DEAL_PRESETS.map((preset) => {
                      const active = avgProjectValue === preset.value;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setAvgProjectValue(preset.value)}
                          className={`min-h-[40px] px-3 sm:px-3.5 py-2 rounded-full text-[12px] font-semibold transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-150 active:scale-[0.97] cursor-pointer ${
                            active
                              ? 'soft-inset-active text-[#5146D6] font-bold'
                              : 'soft-pill text-[#4B5565] hover:text-[#171A24]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-900/[0.06] flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#4B5565]">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0D8A65] shrink-0" strokeWidth={2} />
                  <span>Direct UPI / Bank transfer within 48 hours of client invoice</span>
                </span>
                <span className="font-mono font-semibold text-[#171A24] tabular-nums">
                  {`Rate: ${Math.round(commissionRate * 100)}%`}
                </span>
              </div>
            </div>

            {/* Right Payout Output Bento */}
            <div className="lg:col-span-5 rounded-[24px] bg-[#EEF0F4] p-4 sm:p-5 border border-white/90 shadow-[inset_0_2px_6px_rgba(15,23,42,0.06)] flex flex-col justify-between space-y-4 min-w-0">
              <div className="space-y-3">
                <div className="soft-card p-4 sm:p-5 flex items-center justify-between gap-3 overflow-hidden">
                  <div className="min-w-0">
                    <span className="text-[12px] font-semibold text-[#596273] block">
                      Commission Per Closed Deal
                    </span>
                    <div className="text-[22px] sm:text-2xl font-bold text-[#171A24] mt-0.5 tabular-nums min-w-[7ch] whitespace-nowrap">
                      <RollingNumber value={payoutPerDeal} prefix="₹" durationMs={660} staggerMs={36} />
                    </div>
                  </div>
                  <span className="soft-pill-inset px-3 py-1 text-[12px] font-sans font-semibold tracking-[-0.01em] text-[#5146D6] whitespace-nowrap shrink-0">
                    <RollingNumber value={Math.round(commissionRate * 100)} suffix="% Share" durationMs={520} staggerMs={32} />
                  </span>
                </div>

                <div className="soft-pill-indigo rounded-[20px] p-5 sm:p-6 space-y-1.5 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-wider text-white/85">
                      Estimated Monthly Payout
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#171A24] text-[11.5px] font-sans font-bold tracking-[-0.01em] tabular-nums whitespace-nowrap shrink-0">
                      <RollingNumber
                        value={referralsPerMonth}
                        suffix={referralsPerMonth === 1 ? ' Deal / Mo' : ' Deals / Mo'}
                        durationMs={480}
                        staggerMs={30}
                      />
                    </span>
                  </div>
                  <div className="text-[28px] sm:text-4xl lg:text-[32px] xl:text-4xl font-bold text-white tracking-tight tabular-nums min-w-[8ch] whitespace-nowrap">
                    <RollingNumber value={monthlyEarnings} prefix="₹" durationMs={680} staggerMs={40} />
                  </div>
                  <p className="text-[12.5px] text-white/85">
                    Credited directly to your bank account or UPI ID
                  </p>
                </div>

                <div className="soft-pill-mint rounded-[20px] p-4 sm:p-5 flex items-center justify-between gap-3 overflow-hidden">
                  <div className="min-w-0">
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white/90 block">
                      Projected Annual Partner Income
                    </span>
                    <div className="text-[19px] sm:text-2xl lg:text-[21px] xl:text-2xl font-bold text-white mt-0.5 tabular-nums min-w-[9ch] whitespace-nowrap">
                      <RollingNumber value={annualEarnings} prefix="₹" suffix=" / yr" durationMs={720} staggerMs={38} />
                    </div>
                  </div>
                  <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-white/90 shrink-0" strokeWidth={2} />
                </div>
              </div>

              <a
                href="#partner-registration-form"
                className="soft-cta-dark min-h-[48px] w-full py-3.5 text-[14px]"
              >
                <span>Lock In Your Partner Code</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* =====================================================================
          3. WHO THRIVES AS A SAMAXON PARTNER (3 PILLARS)
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              badge: 'Designers & Marketers',
              title: 'Freelancers & Performance Marketers',
              desc: 'Running Meta/Google ads or branding for clients whose websites convert poorly? Refer them for a 48-hour custom web build and earn 15% while improving your ad ROAS.',
              pill: 'soft-pill-indigo',
              footer: '48h live demos help you close faster',
            },
            {
              badge: 'Consultants & CAs',
              title: 'Business Advisors & IT Consultants',
              desc: 'Advising clinics, hospitality venues, manufacturers, or retail brands in Delhi-NCR? Introduce them to our founder-led engineering team with complete confidence.',
              pill: 'soft-pill-sky',
              footer: 'Zero delivery liability on your shoulders',
            },
            {
              badge: 'Agencies & Studios',
              title: 'Boutique Agencies (White-Label or Direct)',
              desc: 'Overflowing with client work? Partner with us as your reliable React, Next.js, mobile app, and AI automation execution arm.',
              pill: 'soft-pill-amber',
              footer: 'Optional NDA & white-label handover',
            },
          ].map((card) => (
            <div key={card.title} className="bento-surface p-6 sm:p-7 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className={`${card.pill} px-3.5 py-1 rounded-full text-[11.5px] font-semibold inline-block`}>
                  {card.badge}
                </span>
                <h3 className="text-xl font-bold text-[#171A24]">{card.title}</h3>
                <p className="text-[14.5px] text-[#5B6475] leading-relaxed">{card.desc}</p>
              </div>
              <div className="pt-3 border-t border-slate-900/[0.06] flex items-center gap-2 text-[13px] font-semibold text-[#171A24]">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" strokeWidth={2} />
                <span>{card.footer}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. PARTNER REGISTRATION & REFERRAL SUBMISSION FORM + FAQS
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24" id="partner-registration-form">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Registration Form */}
          <div className="lg:col-span-7 bento-surface p-6 sm:p-10 space-y-6">
            <div className="space-y-2">
              <span className="section-eyebrow block">Instant Partner Onboarding</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24]">
                Generate your Partner ID &amp; start referring.
              </h2>
              <p className="text-[14.5px] text-[#5B6475]">
                Register below in 60 seconds. You will receive an instant tracking code and direct WhatsApp partner desk access.
              </p>
            </div>

            {partnerRegistered ? (
              <SuccessRewardCard
                badge="Partner Profile Activated"
                title={`Welcome aboard, ${partnerRegistered.name}!`}
                subtitle="Your official SamaXon Referral Partner Code is ready. Include this code whenever you introduce a client via WhatsApp or email."
                referenceId={partnerRegistered.partnerCode}
                metadataItems={[
                  { label: 'Commission Tier', value: '15% – 20% Direct Payout' },
                  { label: 'Settlement Window', value: 'Within 48h of Client Kickoff' },
                ]}
                primaryAction={{
                  label: 'Activate on WhatsApp Desk',
                  onClick: () => {
                    const waUrl = getWhatsAppInquiryUrl(
                      `Hello SamaXon Team, I just registered as a Referral Partner (Code: ${partnerRegistered.partnerCode}). Let's connect!`
                    );
                    window.location.href = waUrl;
                  },
                }}
                secondaryAction={{
                  label: 'Copy Partner Code',
                  onClick: () => {
                    navigator.clipboard?.writeText(partnerRegistered.partnerCode);
                  },
                }}
              />
            ) : (
              <form onSubmit={handlePartnerSubmit} noValidate className="space-y-4">
                {formError && (
                  <div className="p-3.5 rounded-[14px] bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-medium space-y-2">
                    <p>{formError}</p>
                    {submitFailed && (
                      <a
                        href={getWhatsAppInquiryUrl(
                          `Hello SamaXon, I tried to register as a referral partner on the website but it did not save. My name is ${partnerForm.fullName || '—'}, WhatsApp ${partnerForm.whatsapp || '—'}, email ${partnerForm.email || '—'}. Please register me.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-bold text-[#5146D6] hover:underline"
                      >
                        <span>Register via WhatsApp instead</span>
                      </a>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="partner-name" className="text-[13px] font-semibold text-[#171A24] block">
                      Your Full Name *
                    </label>
                    <input
                      id="partner-name"
                      type="text"
                      required
                      value={partnerForm.fullName}
                      onChange={(e) => {
                        if (formError) setFormError('');
                        if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: false }));
                        setPartnerForm({ ...partnerForm, fullName: e.target.value });
                      }}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      placeholder="e.g. Rohan Verma"
                      className={`soft-input ${fieldErrors.fullName ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="partner-whatsapp" className="text-[13px] font-semibold text-[#171A24] block">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      id="partner-whatsapp"
                      type="tel"
                      required
                      value={partnerForm.whatsapp}
                      onChange={(e) => {
                        if (formError) setFormError('');
                        if (fieldErrors.whatsapp) setFieldErrors((p) => ({ ...p, whatsapp: false }));
                        setPartnerForm({ ...partnerForm, whatsapp: e.target.value });
                      }}
                      aria-invalid={Boolean(fieldErrors.whatsapp)}
                      placeholder="+91 98765 43210"
                      className={`soft-input ${fieldErrors.whatsapp ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="partner-email" className="text-[13px] font-semibold text-[#171A24] block">
                      Email Address *
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      required
                      value={partnerForm.email}
                      onChange={(e) => {
                        if (formError) setFormError('');
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: false }));
                        setPartnerForm({ ...partnerForm, email: e.target.value });
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      placeholder="you@company.com"
                      className={`soft-input ${fieldErrors.email ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="partner-role" className="text-[13px] font-semibold text-[#171A24] block">
                      Your Role / Agency Name
                    </label>
                    <input
                      id="partner-role"
                      type="text"
                      value={partnerForm.roleOrCompany}
                      onChange={(e) => setPartnerForm({ ...partnerForm, roleOrCompany: e.target.value })}
                      placeholder="e.g. Growth Consultant / Studio"
                      className="soft-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="partner-city" className="text-[13px] font-semibold text-[#171A24] block">
                      City / Region
                    </label>
                    <input
                      id="partner-city"
                      type="text"
                      value={partnerForm.city}
                      onChange={(e) => setPartnerForm({ ...partnerForm, city: e.target.value })}
                      placeholder="e.g. Delhi-NCR, Mumbai, Remote"
                      className="soft-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <CustomSelect
                      id="partner-channel"
                      label="How Will You Refer Clients?"
                      value={partnerForm.referralChannel}
                      onChange={(val) =>
                        setPartnerForm({ ...partnerForm, referralChannel: String(val) })
                      }
                      options={REFERRAL_CHANNELS.map((ch) => ({ value: ch, label: ch }))}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="partner-notes" className="text-[13px] font-semibold text-[#171A24] block">
                    Have a Client Lead Ready Now? (Optional Details)
                  </label>
                  <textarea
                    id="partner-notes"
                    rows={3}
                    value={partnerForm.notes}
                    onChange={(e) => setPartnerForm({ ...partnerForm, notes: e.target.value })}
                    placeholder="Share any context about your network or an immediate client project you'd like to refer..."
                    className="soft-input resize-none"
                  />
                </div>

                <p className="text-[12px] text-[#5B6475]">
                  Commission is 15% on website/app builds and 20% on AI/automation projects, paid after the client clears their kickoff invoice. By registering you agree to our{' '}
                  <Link to="/terms" className="text-[#5146D6] font-semibold hover:underline">
                    Terms of Service
                  </Link>
                  .
                </p>

                <div className="pt-1">
                  <SendButton
                    type="submit"
                    state={sendState}
                    idleText="Activate Partner Account & Get Referral Code"
                    processingText="Generating Partner Profile..."
                    successText="Partner Code Generated!"
                    errorText="Please Check Required Fields"
                    size="lg"
                    fullWidth
                  />
                </div>
              </form>
            )}
          </div>

          {/* Right: Partner FAQs */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bento-surface p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <span className="section-eyebrow block">Partner FAQ</span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#171A24]">
                  Clear terms. Zero bureaucracy.
                </h3>
              </div>

              <div className="space-y-3">
                {PARTNER_FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="soft-card overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="text-[14px] font-semibold text-[#171A24]">{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#5B6475] shrink-0 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-180 text-[#5146D6]' : ''
                          }`}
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
                          <div className="px-5 pb-5 pt-3 text-[13.5px] text-[#5B6475] leading-relaxed border-t border-slate-900/[0.05]">
                            {faq.a}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="soft-card p-5 space-y-2.5">
                <div className="text-[13.5px] font-bold text-[#171A24]">
                  Prefer to introduce a client directly on WhatsApp?
                </div>
                <p className="text-[13px] text-[#5B6475]">
                  Message our founder desk directly with the client brief and we will log it under your name immediately.
                </p>
                <a
                  href={getWhatsAppInquiryUrl('Referral Partner Introduction')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="soft-pill px-4 py-2.5 text-[13px] w-full"
                >
                  <MessageSquare className="w-4 h-4 text-[#10B981]" strokeWidth={1.9} />
                  <span>Message Partner Desk on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
