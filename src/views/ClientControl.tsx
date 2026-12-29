'use client';

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  Globe,
  Layers,
  Lock,
  MessageSquare,
  Sliders,
  Sparkles,
} from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';

const SANDBOX_MILESTONES = [
  {
    id: 'm1',
    title: '01. Interactive 48-Hour Live UI Preview',
    dateRange: 'Day 1 – Day 2 · Staging URL Delivered',
    status: '• Example: Approved',
    pillClass: 'soft-pill-indigo',
    detail: 'Responsive homepage, core service flows, and design direction preview.',
  },
  {
    id: 'm2',
    title: '02. Database, Lead Forms & WhatsApp Routing',
    dateRange: 'Week 1 – Week 2 · Setup & Integration',
    status: '• Example: In Progress',
    pillClass: 'soft-pill-sky',
    detail: 'Cloud database storage, instant WhatsApp alerts, and spam protection.',
  },
  {
    id: 'm3',
    title: '03. Production Domain, SEO Setup & Handover',
    dateRange: 'Typical launch: 7–10d Starter · 2–3w Growth · 3–6w App',
    status: '• Example: Scheduled',
    pillClass: 'soft-pill-mint',
    detail: 'Custom domain SSL, search metadata, and full repository handover.',
  },
];

const SAMPLE_LEADS = [
  {
    id: 'LD-409',
    name: 'Aarav Mehta',
    company: 'Apex Diagnostics NCR',
    inquiry: 'Patient Booking Portal + WhatsApp Lab Reports',
    budget: '₹65,000',
    stage: 'Qualified',
  },
  {
    id: 'LD-408',
    name: 'Neha Kapoor',
    company: 'Verve Hospitality',
    inquiry: 'Direct Banquet & Room Reservation Engine',
    budget: '₹85,000',
    stage: '48h Demo Sent',
  },
  {
    id: 'LD-407',
    name: 'Vikramaditya Rao',
    company: 'FinEdge Advisory',
    inquiry: 'Corporate Web Platform + SEO Calculator Suite',
    budget: '₹35,000',
    stage: 'Approved',
  },
];

export default function ClientControl() {
  const [activeTab, setActiveTab] = useState<'milestones' | 'leads' | 'controls'>('milestones');
  const [whatsappRoutingEnabled, setWhatsappRoutingEnabled] = useState(true);
  const [instantBookingBanner, setInstantBookingBanner] = useState(true);
  const [maintenanceGuard, setMaintenanceGuard] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('LD-409');

  const selectedLead = SAMPLE_LEADS.find((l) => l.id === selectedLeadId) || SAMPLE_LEADS[0];

  return (
    <div
      className="min-h-screen bg-[#EEF0F4] text-[#171A24] pb-8 sm:pb-10 space-y-12 text-left overflow-x-clip"
      id="client-control-page"
    >
      <SEO
        title="Client Control Sandbox & Handover Overview | SamaXon Digital Solutions"
        description="Explore the interactive Client Control Sandbox included with custom SamaXon web and software builds."
        canonicalPath="/control"
        noindex={true}
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-7xl" innerClassName="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-white/[0.14] border border-white/[0.18] text-white text-[12px] font-semibold inline-flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
              <span>Interactive Client Control Sandbox</span>
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.14] text-[12px] font-semibold text-[#D6E3FF]">
              100% Source Code &amp; Admin Handover
            </span>
          </div>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#F1F5FF] text-[#0B1736] font-bold px-5 py-2.5 text-[13.5px] transition-colors"
          >
            <span>Request Your Custom Build</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-[-0.03em] leading-[1.12] max-w-3xl">
          Manage your website, leads, and settings without developer lock-in.
        </h1>

        <p className="text-[16px] text-[#C7D7FF] leading-relaxed max-w-3xl">
          Every custom platform we deliver comes with clean administrative controls and complete repository ownership. Test-drive the interactive client workspace below to see how you track milestones, inspect incoming leads, and toggle live site features.
        </p>
      </PageHeroBanner>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">

        {/* 2. Interactive Soft-3D Client Workspace Sandbox */}
        <section className="bento-surface p-5 sm:p-8 lg:p-10 space-y-6">
          {/* Top Sandbox Navigation Bar (Matching Reference Image Header) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-900/[0.06]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full soft-orb flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" strokeWidth={2} />
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#171A24]">
                  Client Workspace Preview
                </div>
                <div className="text-[12px] text-[#5B6475]">
                  Interactive Sandbox · Click tabs and toggles below
                </div>
              </div>
            </div>

            {/* Pill Tab Selector */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'milestones', label: 'Sprint Milestones' },
                  { id: 'leads', label: 'Lead Inbox (3)' },
                  { id: 'controls', label: 'Live Site Controls' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer ${
                      active
                        ? 'soft-inset-active text-[#171A24]'
                        : 'soft-pill text-[#5B6475] hover:text-[#171A24]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sandbox Body Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Primary Interactive Panel */}
            <div className="lg:col-span-8 space-y-4">
              {activeTab === 'milestones' && (
                <div className="soft-card p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#8C96A8] block">
                        Fixed-Scope Delivery Schedule
                      </span>
                      <h2 className="text-xl font-bold text-[#171A24] mt-0.5">
                        Sprint Timeline &amp; Staging Approvals
                      </h2>
                    </div>
                    <span className="soft-pill-inset px-3.5 py-1.5 text-[12px] font-semibold text-[#5146D6]">
                      48h Demo First
                    </span>
                  </div>

                  {/* Pillowy Pastel Gradient Bars with Crisp White Status Badges (Reference UI Pattern) */}
                  <div className="space-y-3.5">
                    {SANDBOX_MILESTONES.map((m) => (
                      <div
                        key={m.id}
                        className={`${m.pillClass} rounded-[18px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                      >
                        <div className="space-y-1">
                          <div className="text-[14.5px] font-bold">{m.title}</div>
                          <div className="text-[12.5px] opacity-90">{m.detail}</div>
                          <div className="text-[11.5px] font-mono opacity-80 pt-0.5">
                            {m.dateRange}
                          </div>
                        </div>
                        <span className="px-3.5 py-1.5 rounded-full bg-white text-[#171A24] text-[12px] font-bold shrink-0 self-start sm:self-center shadow-xs">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="soft-card p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#8C96A8] block">
                        Sample / Demo Data — Not Real Client Inquiries
                      </span>
                      <h2 className="text-xl font-bold text-[#171A24] mt-0.5">
                        Example Lead Inbox Preview
                      </h2>
                    </div>
                    <span className="soft-pill-inset px-3.5 py-1 rounded-full text-[12px] font-semibold text-[#5146D6]">
                      Sample Data Only
                    </span>
                  </div>

                  <div className="space-y-3">
                    {SAMPLE_LEADS.map((lead) => {
                      const active = lead.id === selectedLead.id;
                      return (
                        <div
                          key={lead.id}
                          onClick={() => setSelectedLeadId(lead.id)}
                          className={`p-4 rounded-[16px] border transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            active
                              ? 'bg-[#F6F7FA] border-[#5146D6]/40 shadow-xs'
                              : 'bg-white border-slate-900/[0.06] hover:bg-[#FAFBFD]'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-[#5146D6]">
                                {lead.id}
                              </span>
                              <span className="text-[14.5px] font-bold text-[#171A24]">
                                {lead.name}
                              </span>
                              <span className="text-xs text-[#8C96A8]">· {lead.company}</span>
                            </div>
                            <p className="text-[13px] text-[#5B6475]">{lead.inquiry}</p>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="soft-pill-inset px-3 py-1 text-[12px] font-semibold text-[#171A24]">
                              {lead.budget}
                            </span>
                            <span className="soft-pill px-3 py-1 text-[11.5px] font-semibold text-[#10B981]">
                              {lead.stage}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'controls' && (
                <div className="soft-card p-6 sm:p-7 space-y-5">
                  <div>
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#8C96A8] block">
                      Zero-Code Feature Toggles
                    </span>
                    <h2 className="text-xl font-bold text-[#171A24] mt-0.5">
                      Live Website &amp; Notification Controls
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        label: 'Instant WhatsApp Lead Forwarding',
                        desc: 'Forward every website inquiry directly to your sales WhatsApp number.',
                        checked: whatsappRoutingEnabled,
                        toggle: () => setWhatsappRoutingEnabled((v) => !v),
                      },
                      {
                        label: 'Top Promotional / Booking Banner',
                        desc: 'Display seasonal offers or announcement pills across the site header.',
                        checked: instantBookingBanner,
                        toggle: () => setInstantBookingBanner((v) => !v),
                      },
                      {
                        label: 'Scheduled Maintenance Mode',
                        desc: 'Temporarily show a clean maintenance card during major catalog updates.',
                        checked: maintenanceGuard,
                        toggle: () => setMaintenanceGuard((v) => !v),
                      },
                    ].map((ctrl) => (
                      <div
                        key={ctrl.label}
                        className="p-4 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.05] flex items-center justify-between gap-4"
                      >
                        <div className="space-y-0.5">
                          <div className="text-[14px] font-bold text-[#171A24]">{ctrl.label}</div>
                          <div className="text-[12.5px] text-[#5B6475]">{ctrl.desc}</div>
                        </div>

                        <button
                          type="button"
                          onClick={ctrl.toggle}
                          className={`px-4 py-1.5 rounded-full text-[12px] font-bold transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer shrink-0 ${
                            ctrl.checked
                              ? 'soft-pill-mint text-white'
                              : 'soft-inset text-[#5B6475]'
                          }`}
                        >
                          {ctrl.checked ? 'Enabled' : 'Paused'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Summary & Ownership Card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="soft-pill-amber rounded-[22px] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#171A24]/75">
                    Handover Terms
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-[#171A24] text-[11px] font-bold">
                    Full Ownership
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#171A24]">
                  No proprietary platform lock-in.
                </h3>
                <p className="text-[13px] text-[#171A24]/85 leading-relaxed">
                  You receive the complete GitHub repository, environment keys, database admin access, and domain DNS ownership on completion.
                </p>
              </div>

              <div className="soft-card p-6 space-y-4">
                <h3 className="text-[15.5px] font-bold text-[#171A24]">
                  What You Receive at Handover
                </h3>
                <ul className="space-y-2.5">
                  {[
                    'Full React / Next.js / Flutter Source Code',
                    'Custom Admin Panel & Lead Export',
                    'Direct Domain & Cloudflare / Vercel Access',
                    '30-Day Post-Launch Bug Warranty',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#171A24]">
                      <CheckCircle2
                        className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                        strokeWidth={2}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <Link to="/contact" className="soft-cta-indigo w-full py-3 text-[13.5px]">
                    <span>Request Your 48-Hour Demo</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
