import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  ArrowUpRight
} from 'lucide-react';
import SEO from '../components/SEO';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import { supabaseService } from '../utils/supabaseService';
import { Lead } from '../types';

const PROJECT_TYPES = [
  'Custom Business Website',
  'Web / Mobile App',
  'AI & Workflow Automation',
  'Website Redesign'
];

const BUDGET_RANGES = ['₹15k–₹30k', '₹35k–₹75k', '₹80k+', 'Not sure yet'];

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.05c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.83-.12-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.23-5.01-4.43-.15-.2-1.2-1.59-1.2-3.04 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.31 2.38 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.49.22.57.35.07.12.07.72-.17 1.4z" />
    </svg>
  );
}

export default function Contact() {
  const [searchParams] = useSearchParams();

  const [name, setName] = useState('');
  const [businessOrWebsite, setBusinessOrWebsite] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[0]);
  const [whatsappOrContact, setWhatsappOrContact] = useState('');
  const [goalDetails, setGoalDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const serviceParam = searchParams.get('service');
    const budgetParam = searchParams.get('budget');
    const projectParam = searchParams.get('project');

    if (serviceParam) {
      const matched = PROJECT_TYPES.find(
        (t) => t.toLowerCase().includes(serviceParam.toLowerCase()) || serviceParam.toLowerCase().includes(t.toLowerCase())
      );
      if (matched) setProjectType(matched);
    }

    if (budgetParam && BUDGET_RANGES.includes(budgetParam)) {
      setBudgetRange(budgetParam);
    }

    if (projectParam) {
      setGoalDetails(`Interested in a 48h live demo similar to "${projectParam}".`);
    }
  }, [searchParams]);

  const buildWhatsAppSummaryUrl = () => {
    const summary = [
      `Hello SamaXon, I just submitted a 48h demo brief.`,
      `Name: ${name || 'Not provided'}`,
      businessOrWebsite ? `Business/Website: ${businessOrWebsite}` : '',
      `Project Type: ${projectType}`,
      `Budget Range: ${budgetRange}`,
      whatsappOrContact ? `Contact: ${whatsappOrContact}` : '',
      goalDetails ? `Goal: ${goalDetails}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    return getWhatsAppInquiryUrl(summary);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !whatsappOrContact.trim()) {
      setErrorMessage('Please enter your name and WhatsApp number or email so we can reply.');
      return;
    }

    setSubmitting(true);

    const leadPayload: Lead = {
      id: `lead-${Date.now()}`,
      name: name.trim(),
      businessName: businessOrWebsite.trim() || 'Direct Studio Brief',
      phone: whatsappOrContact.trim(),
      email: whatsappOrContact.includes('@') ? whatsappOrContact.trim() : '',
      city: 'Delhi-NCR',
      serviceNeeded: projectType,
      currentProblem: goalDetails.trim() || 'Requested a 48-hour live demo via Contact page.',
      desiredTimeline: '48-Hour Live Demo',
      budgetRange,
      message: goalDetails.trim() || 'Requested a 48-hour live demo via Contact page.',
      status: 'new',
      createdAt: new Date().toISOString()
    };

    try {
      // Submit to live backend endpoint if available
      await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadPayload.name,
          business: leadPayload.businessName,
          phone: leadPayload.phone,
          email: leadPayload.email,
          service: leadPayload.serviceNeeded,
          budget: leadPayload.budgetRange,
          details: leadPayload.currentProblem,
          source: 'contact_soft3d_form'
        })
      }).catch(() => null);

      // Persist in Supabase / local fallback service
      await supabaseService.upsertLead(leadPayload).catch(() => false);

      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const directWhatsAppUrl = getWhatsAppInquiryUrl(
    'Hello SamaXon, I would like to request a 48-hour live demo for my project.'
  );

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pt-24 sm:pt-28 pb-12" id="contact-page">
      <SEO
        title="Contact & Request 48h Live Demo | SamaXon Digital Solutions"
        description="Start a short project brief or message SamaXon directly on WhatsApp (+91 80768 74034). Founder-led digital engineering in Delhi-NCR, India."
        canonicalPath="/contact"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header */}
        <section className="text-left space-y-3 max-w-2xl px-1">
          <span className="section-eyebrow block">Start a Brief</span>
          <h1 className="text-[32px] sm:text-[44px] font-bold text-[#161922] leading-[1.12]">
            Request your free 48-hour live demo.
          </h1>
          <p className="text-[15.5px] sm:text-[16.5px] text-[#5A6475] leading-relaxed">
            Tell us a little about what you are building. No pushy sales calls — we review your brief and respond directly with next steps.
          </p>
        </section>

        {/* 2-Column Soft-3D Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column: Clean 4-Field Form */}
          <section className="lg:col-span-7 bento-surface p-6 sm:p-8 text-left">
            {submitted ? (
              <div className="soft-card p-7 sm:p-9 text-center space-y-5">
                <div
                  className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center text-white"
                  style={{
                    background: 'var(--accent-mint)',
                    boxShadow: 'var(--shadow-accent-mint)'
                  }}
                >
                  <CheckCircle2 className="w-7 h-7" strokeWidth={2} />
                </div>

                <div className="space-y-2">
                  <h2 className="text-[24px] font-bold text-[#161922]">
                    Brief received — we are on it.
                  </h2>
                  <p className="text-[15px] text-[#5A6475] max-w-md mx-auto leading-relaxed">
                    Thank you, {name}. We usually reply within 2 hours during IST business hours (10 AM – 8 PM). Want an even faster response? Send your brief directly to our WhatsApp below.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsAppSummaryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soft-cta-indigo px-6 py-3 text-[14.5px]"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Open Pre-Filled WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setBusinessOrWebsite('');
                      setWhatsappOrContact('');
                      setGoalDetails('');
                    }}
                    className="soft-pill px-5 py-3 text-[14px]"
                  >
                    Send Another Brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Field 1: Your Name */}
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-[13.5px] font-semibold text-[#161922]">
                    1. Your Name <span className="text-[#5B7CFA]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="soft-input"
                  />
                </div>

                {/* Field 2: Business Name / Website (Optional) */}
                <div className="space-y-2">
                  <label htmlFor="contact-business" className="block text-[13.5px] font-semibold text-[#161922]">
                    2. Business Name or Website <span className="text-[#8E98A8] font-normal">(optional)</span>
                  </label>
                  <input
                    id="contact-business"
                    type="text"
                    value={businessOrWebsite}
                    onChange={(e) => setBusinessOrWebsite(e.target.value)}
                    placeholder="e.g. Meridian Clinic or yourdomain.com"
                    className="soft-input"
                  />
                </div>

                {/* Field 3: Project Type & Budget Range Pills */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="block text-[13.5px] font-semibold text-[#161922]">
                      3. What are you looking to build?
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PROJECT_TYPES.map((type) => {
                        const active = projectType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setProjectType(type)}
                            className={`px-4 py-2 rounded-full text-[13px] font-semibold leading-5 border transition-colors duration-150 cursor-pointer select-none ${
                              active
                                ? 'bg-[#161922] text-white border-transparent shadow-[var(--shadow-dark-cta)]'
                                : 'bg-white text-[#5A6475] border-slate-900/[0.06] shadow-[var(--shadow-pill-raised)] hover:text-[#161922]'
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-[13.5px] font-semibold text-[#161922]">
                      Estimated Budget Range
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {BUDGET_RANGES.map((range) => {
                        const active = budgetRange === range;
                        return (
                          <button
                            key={range}
                            type="button"
                            onClick={() => setBudgetRange(range)}
                            className={`px-4 py-2 rounded-full text-[13px] font-semibold leading-5 border transition-colors duration-150 cursor-pointer select-none ${
                              active
                                ? 'text-white border-transparent shadow-[var(--shadow-accent-indigo)]'
                                : 'bg-[#EAECEF] text-[#5A6475] border-slate-900/[0.06] shadow-[var(--shadow-inset)] hover:text-[#161922]'
                            }`}
                            style={active ? { background: 'var(--accent-indigo)' } : undefined}
                          >
                            {range}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Field 4: WhatsApp Number + Brief Goal */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="contact-whatsapp" className="block text-[13.5px] font-semibold text-[#161922]">
                      4. WhatsApp Number or Email <span className="text-[#5B7CFA]">*</span>
                    </label>
                    <input
                      id="contact-whatsapp"
                      type="text"
                      required
                      value={whatsappOrContact}
                      onChange={(e) => setWhatsappOrContact(e.target.value)}
                      placeholder="e.g. +91 98XXX XXXXX or name@company.com"
                      className="soft-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contact-goal" className="block text-[13.5px] font-semibold text-[#161922]">
                      Brief Goal <span className="text-[#8E98A8] font-normal">(2–3 lines is plenty)</span>
                    </label>
                    <textarea
                      id="contact-goal"
                      rows={3}
                      value={goalDetails}
                      onChange={(e) => setGoalDetails(e.target.value)}
                      placeholder="Tell us what you need — e.g., a fast website for our clinic with appointment booking and WhatsApp alerts."
                      className="soft-input resize-none"
                    />
                  </div>
                </div>

                {errorMessage && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-[13.5px] text-rose-700 font-medium">
                    {errorMessage}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="soft-cta-dark px-7 py-3.5 text-[14.5px] disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" strokeWidth={1.75} />
                    <span>{submitting ? 'Sending Brief...' : 'Request 48h Live Demo'}</span>
                  </button>

                  <a
                    href={buildWhatsAppSummaryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="soft-pill px-5 py-3.5 text-[14px]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#10B981]/15 text-[#059669] inline-flex items-center justify-center shrink-0">
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                    </span>
                    <span>Send via WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </section>

          {/* Right Column: Direct Contact Card */}
          <aside className="lg:col-span-5 space-y-5 text-left">
            <div className="bento-surface p-6 sm:p-8 space-y-6 relative overflow-hidden">
              <div
                className="soft-orb w-28 h-28 absolute -top-10 -right-8 opacity-80 pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-2">
                <span className="section-eyebrow block">Direct Contact</span>
                <h2 className="text-[22px] font-bold text-[#161922]">
                  Prefer a direct conversation?
                </h2>
                <p className="text-[14.5px] text-[#5A6475] leading-relaxed">
                  Reach the studio directly on WhatsApp or email. No automated ticketing queues.
                </p>
              </div>

              <div className="relative z-10 space-y-3">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="soft-card soft-card-hover p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-10 h-10 rounded-[14px] flex items-center justify-center text-white shrink-0"
                      style={{
                        background: 'var(--accent-mint)',
                        boxShadow: 'var(--shadow-accent-mint)'
                      }}
                    >
                      <WhatsAppIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[12px] font-medium text-[#8E98A8]">WhatsApp &amp; Phone</div>
                      <div className="text-[15px] font-semibold text-[#161922]">{SITE_CONFIG.phoneWhatsapp}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#8E98A8]" strokeWidth={1.75} />
                </a>

                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="soft-card soft-card-hover p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-[14px] flex items-center justify-center text-white shrink-0"
                      style={{
                        background: 'var(--accent-indigo)',
                        boxShadow: 'var(--shadow-accent-indigo)'
                      }}
                    >
                      <Mail className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-[#8E98A8]">Email</div>
                      <div className="text-[14.5px] font-semibold text-[#161922] truncate">
                        {SITE_CONFIG.contactEmail}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#8E98A8] shrink-0" strokeWidth={1.75} />
                </a>

                <div className="soft-card p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.06] flex items-center justify-center text-[#5B7CFA] shrink-0">
                    <MapPin className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-[#8E98A8]">Location</div>
                    <div className="text-[15px] font-semibold text-[#161922]">Delhi-NCR, India</div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 rounded-2xl bg-white/80 border border-slate-900/[0.06] px-4 py-3.5 flex items-center gap-2.5 text-[13.5px] text-[#5A6475]">
                <Clock className="w-4 h-4 text-[#5B7CFA] shrink-0" strokeWidth={1.75} />
                <span>Usually replies within 2 hours (10 AM – 8 PM IST).</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
