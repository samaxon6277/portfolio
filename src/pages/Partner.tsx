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
import { analytics } from '../utils/analytics';
import { SendButton, SendButtonState } from '../components/ui/SendButton';
import { CustomSlider } from '../components/ui/CustomSlider';
import { Lead } from '../types';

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
  { label: 'Business Site (₹35k)', value: 35000 },
  { label: 'Growth App / Store (₹75k)', value: 75000 },
  { label: 'Custom SaaS / AI (₹1.5L)', value: 150000 },
  { label: 'Enterprise Build (₹3L)', value: 300000 },
];

export default function Partner() {
  const [referralsPerMonth, setReferralsPerMonth] = useState<number>(3);
  const [avgProjectValue, setAvgProjectValue] = useState<number>(75000);
  const [commissionCategory, setCommissionCategory] = useState<'web_app' | 'ai_automation'>('web_app');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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

    if (!partnerForm.fullName.trim() || !partnerForm.whatsapp.trim() || !partnerForm.email.trim()) {
      setFormError('Please provide your full name, WhatsApp number, and email address.');
      setSendState('error');
      setTimeout(() => setSendState('idle'), 2800);
      return;
    }

    setSendState('processing');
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

    try {
      await supabaseService.upsertLead(leadPayload);
      analytics.trackFormSubmit();
    } catch {
      // Fallback handled below
    }

    try {
      const response = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadPayload.name,
          businessName: leadPayload.businessName,
          phone: leadPayload.phone,
          email: leadPayload.email,
          serviceNeeded: leadPayload.serviceNeeded,
          budgetRange: leadPayload.budgetRange,
          message: leadPayload.message,
        }),
      });
      await response.json().catch(() => null);
    } catch {
      // Safe offline fallback
    }

    try {
      const existing = JSON.parse(localStorage.getItem('samaxon_leads') || '[]');
      localStorage.setItem('samaxon_leads', JSON.stringify([leadPayload, ...existing]));
    } catch {
      // Ignore storage quota errors
    }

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
      className="min-h-screen bg-[#EEF0F4] text-[#171A24] pt-24 sm:pt-28 pb-20 space-y-12 sm:space-y-16 text-left"
      id="partner-program-page"
    >
      <SEO
        title="Partner & Referral Program — Earn 15% to 20% Commission | SamaXon Digital Solutions"
        description="Join the SamaXon Partner Program. Refer businesses needing custom websites, mobile apps, or AI automations and earn 15%–20% direct payout within 48 hours of deal closure."
        canonicalPath="/partner"
      />

      {/* =====================================================================
          1. HERO SECTION — TACTILE SOFT-3D BENTO LIGHT UI
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bento-surface p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="soft-pill-mint px-3.5 py-1.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5">
                  <Handshake className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Official Referral &amp; Agency Partner Program</span>
                </span>
                <span className="soft-pill-inset px-3.5 py-1.5 text-[12px] font-semibold text-[#171A24]">
                  15% – 20% Direct Payout
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold text-[#171A24] tracking-[-0.03em] leading-[1.12]">
                Turn your business network into{' '}
                <span className="text-[#6355E8]">high-trust referral revenue.</span>
              </h1>

              <p className="text-[16px] text-[#5B6475] leading-relaxed max-w-2xl">
                Know a founder, clinic, hospitality group, or growing brand looking for a custom website, mobile app, or AI workflow? Introduce them to SamaXon. We build a clickable 48-hour demo to close the deal, and you earn up to 20% commission.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#partner-registration-form"
                  className="soft-cta-dark px-6 py-3.5 text-[14.5px]"
                >
                  <span>Become a Referral Partner</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </a>
                <a
                  href="#commission-calculator"
                  className="soft-pill px-6 py-3.5 text-[14.5px]"
                >
                  <span>Calculate Your Payout</span>
                </a>
              </div>
            </div>

            {/* Right Soft-3D Commission Tier Summary Cards */}
            <div className="lg:col-span-5">
              <div className="rounded-[24px] bg-[#EEF0F4] p-4 sm:p-5 border border-white/90 shadow-[inset_0_2px_6px_rgba(15,23,42,0.06),0_1px_0_rgba(255,255,255,0.95)] space-y-3">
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

                <div className="soft-card p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full soft-orb flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4 text-white" strokeWidth={2} />
                    </div>
                    <div>
                      <div className="text-[13.5px] font-bold text-[#171A24]">
                        48-Hour Demo Closes Deals Fast
                      </div>
                      <div className="text-[12px] text-[#5B6475]">
                        Your referrals see live software before paying
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. INTERACTIVE SOFT-3D COMMISSION CALCULATOR
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24" id="commission-calculator">
        <div id="commission" className="scroll-mt-24" />
        <div className="bento-surface p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Interactive Earnings Estimator</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Calculate your monthly &amp; annual partner payout.
              </h2>
            </div>

            {/* Category Toggle Track */}
            <div className="soft-inset p-1.5 rounded-full inline-flex items-center gap-1.5 self-start">
              <button
                type="button"
                onClick={() => setCommissionCategory('web_app')}
                className={`px-4 py-2 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                  commissionCategory === 'web_app'
                    ? 'soft-inset-active text-[#171A24]'
                    : 'soft-pill text-[#5B6475]'
                }`}
              >
                Web &amp; Mobile Apps (15%)
              </button>
              <button
                type="button"
                onClick={() => setCommissionCategory('ai_automation')}
                className={`px-4 py-2 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                  commissionCategory === 'ai_automation'
                    ? 'soft-inset-active text-[#171A24]'
                    : 'soft-pill text-[#5B6475]'
                }`}
              >
                AI &amp; Custom SaaS (20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Controls */}
            <div className="lg:col-span-7 soft-card p-6 sm:p-8 space-y-7 flex flex-col justify-between">
              <div className="space-y-6">
                {/* Slider 1: Referrals per month */}
                <div className="space-y-2">
                  <CustomSlider
                    label="Closed Referrals Per Month"
                    min={1}
                    max={15}
                    step={1}
                    value={referralsPerMonth}
                    onChange={setReferralsPerMonth}
                    valueSuffix=" deals / mo"
                  />
                  <div className="flex justify-between text-[11.5px] text-[#8C96A8]">
                    <span>1 referral/mo</span>
                    <span>5 referrals/mo</span>
                    <span>10 referrals/mo</span>
                    <span>15 referrals/mo</span>
                  </div>
                </div>

                {/* Slider 2: Average Project Value */}
                <div className="space-y-3">
                  <CustomSlider
                    label="Average Client Project Value (INR)"
                    min={15000}
                    max={500000}
                    step={5000}
                    value={avgProjectValue}
                    onChange={setAvgProjectValue}
                    formatValue={(val) => formatINR(val)}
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
                          className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                            active
                              ? 'soft-inset-active text-[#6355E8]'
                              : 'soft-pill text-[#5B6475] hover:text-[#171A24]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-900/[0.06] flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#5B6475]">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#10B981]" strokeWidth={2} />
                  <span>Direct UPI / Bank transfer within 48 hours of client invoice</span>
                </span>
                <span className="font-mono font-semibold text-[#171A24]">
                  Rate: {Math.round(commissionRate * 100)}%
                </span>
              </div>
            </div>

            {/* Right Payout Output Bento */}
            <div className="lg:col-span-5 rounded-[24px] bg-[#EEF0F4] p-5 border border-white/90 shadow-[inset_0_2px_6px_rgba(15,23,42,0.06)] flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="soft-card p-5 flex items-center justify-between">
                  <div>
                    <span className="text-[12px] font-semibold text-[#8C96A8] block">
                      Commission Per Closed Deal
                    </span>
                    <div className="text-2xl font-bold text-[#171A24] mt-0.5">
                      {formatINR(payoutPerDeal)}
                    </div>
                  </div>
                  <span className="soft-pill-inset px-3 py-1 text-[12px] font-semibold text-[#6355E8]">
                    {Math.round(commissionRate * 100)}% Share
                  </span>
                </div>

                <div className="soft-pill-indigo rounded-[20px] p-6 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-white/85">
                      Estimated Monthly Payout
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#171A24] text-[11px] font-bold">
                      {referralsPerMonth} {referralsPerMonth === 1 ? 'Deal' : 'Deals'} / Mo
                    </span>
                  </div>
                  <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                    {formatINR(monthlyEarnings)}
                  </div>
                  <p className="text-[12.5px] text-white/85">
                    Credited directly to your bank account or UPI ID
                  </p>
                </div>

                <div className="soft-pill-mint rounded-[20px] p-5 flex items-center justify-between">
                  <div>
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white/90 block">
                      Projected Annual Partner Income
                    </span>
                    <div className="text-2xl font-bold text-white mt-0.5">
                      {formatINR(annualEarnings)} / yr
                    </div>
                  </div>
                  <TrendingUp className="w-7 h-7 text-white/90" strokeWidth={2} />
                </div>
              </div>

              <a
                href="#partner-registration-form"
                className="soft-cta-dark w-full py-3.5 text-[14px]"
              >
                <span>Lock In Your Partner Code</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </a>
            </div>
          </div>
        </div>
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
            },
            {
              badge: 'Consultants & CAs',
              title: 'Business Advisors & IT Consultants',
              desc: 'Advising clinics, hospitality venues, manufacturers, or retail brands in Delhi-NCR? Introduce them to our founder-led engineering team with complete confidence.',
              pill: 'soft-pill-sky',
            },
            {
              badge: 'Agencies & Studios',
              title: 'Boutique Agencies (White-Label or Direct)',
              desc: 'Overflowing with client work? Partner with us as your reliable React, Next.js, mobile app, and AI automation execution arm.',
              pill: 'soft-pill-amber',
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
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" strokeWidth={2} />
                <span>Zero delivery liability on your shoulders</span>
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
              <div className="soft-card p-6 sm:p-8 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 soft-pill-mint px-3.5 py-1.5 rounded-full text-[12px] font-semibold">
                  <Check className="w-4 h-4" strokeWidth={2.2} />
                  <span>Partner Profile Activated</span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-[#171A24]">
                    Welcome aboard, {partnerRegistered.name}!
                  </h3>
                  <p className="text-[14.5px] text-[#5B6475]">
                    Your official SamaXon Referral Partner Code is ready. Include this code whenever you introduce a client via WhatsApp or email.
                  </p>
                </div>

                <div className="soft-inset p-4 rounded-[16px] flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C96A8] block">
                      Your Unique Partner Code
                    </span>
                    <span className="font-mono text-lg sm:text-xl font-bold text-[#6355E8]">
                      {partnerRegistered.partnerCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(partnerRegistered.partnerCode);
                    }}
                    className="soft-pill px-4 py-2 text-[12.5px] cursor-pointer"
                  >
                    Copy Code
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={getWhatsAppInquiryUrl(
                      `Hello SamaXon Team, I just registered as a Referral Partner (Code: ${partnerRegistered.partnerCode}). Let's connect!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soft-cta-indigo px-6 py-3 text-[14px]"
                  >
                    <MessageSquare className="w-4 h-4" strokeWidth={2} />
                    <span>Activate on WhatsApp Desk</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setPartnerRegistered(null);
                      setSendState('idle');
                    }}
                    className="soft-pill px-5 py-3 text-[13.5px] cursor-pointer"
                  >
                    Register Another Partner
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} noValidate className="space-y-4">
                {formError && (
                  <div className="p-3.5 rounded-[14px] bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-medium">
                    {formError}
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
                      onChange={(e) => setPartnerForm({ ...partnerForm, fullName: e.target.value })}
                      placeholder="e.g. Rohan Verma"
                      className="soft-input"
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
                      onChange={(e) => setPartnerForm({ ...partnerForm, whatsapp: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="soft-input"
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
                      onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
                      placeholder="you@company.com"
                      className="soft-input"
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
                    <label htmlFor="partner-channel" className="text-[13px] font-semibold text-[#171A24] block">
                      How Will You Refer Clients?
                    </label>
                    <input
                      id="partner-channel"
                      type="text"
                      value={partnerForm.referralChannel}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, referralChannel: e.target.value })
                      }
                      placeholder="e.g. Direct warm intros, agency overflow"
                      className="soft-input"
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

                <div className="pt-2">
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
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="text-[14px] font-semibold text-[#171A24]">{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#5B6475] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-180 text-[#6355E8]' : ''
                          }`}
                        />
                      </button>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 pb-4 pt-2 text-[13.5px] text-[#5B6475] leading-relaxed border-t border-slate-900/[0.05]">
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
