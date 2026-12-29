'use client';

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  Clock,
  Check,
  Globe,
  MessageSquare,
} from 'lucide-react';
import { supabaseService } from '../utils/supabaseService';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import { WebsiteAuditLead } from '../types';
import { SendButton, SendButtonState } from '../components/ui/SendButton';
import SuccessRewardCard from '../components/ui/SuccessRewardCard';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';

export default function AuditFixRequest() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [auditData] = useState<any>(() => {
    if (location.state?.report) return location.state.report;
    try {
      const stored = sessionStorage.getItem('samaxon_last_audit');
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return null;
  });

  const targetUrl =
    location.state?.url ||
    auditData?.url ||
    auditData?.hostname ||
    searchParams.get('url') ||
    '';
  const initialScore =
    location.state?.score ??
    auditData?.scores?.overall ??
    auditData?.overallScore ??
    auditData?.score ??
    Number(searchParams.get('score')) ??
    0;
  const scoreDevice: string | undefined = location.state?.device;

  const stateTopIssues = Array.isArray(location.state?.topIssues) ? location.state.topIssues : [];
  const criticalIssues = auditData?.issues?.critical || [];
  const warningIssues = auditData?.issues?.warning || [];
  const findingIssues = Array.isArray(auditData?.findings)
    ? auditData.findings
        .filter((f: any) => f && f.severity && f.severity !== 'passed' && f.severity !== 'info')
        .slice(0, 8)
        .map((f: any) => ({
          category: f.category || 'technical',
          severity: f.severity === 'critical' || f.severity === 'high' ? 'critical' : 'warning',
          title: f.title,
          description: f.description || f.whyItMatters || '',
          recommendation: f.recommendation || f.howToFix || '',
        }))
    : [];

  const rawIssues =
    stateTopIssues.length > 0
      ? stateTopIssues
      : criticalIssues.length + warningIssues.length > 0
      ? [...criticalIssues, ...warningIssues]
      : findingIssues;

  const defaultTopIssues =
    rawIssues.length > 0
      ? rawIssues
      : [
          {
            category: 'security',
            severity: 'critical',
            title: 'Missing Content Security Policy & Security Headers',
            description:
              'Host lacks CSP and HSTS headers, exposing user sessions to XSS and clickjacking.',
            recommendation: 'Deploy strict Content-Security-Policy and HSTS headers.',
          },
          {
            category: 'code',
            severity: 'warning',
            title: 'CSS Animation Jank & Layout Shifts',
            description:
              'Non-composited layout animations trigger browser reflows on mobile screens.',
            recommendation:
              'Replace layout animations with GPU transform & opacity; add prefers-reduced-motion.',
          },
          {
            category: 'performance',
            severity: 'critical',
            title: 'Slow Server Response Latency (TTFB)',
            description:
              'Server Time to First Byte exceeds optimal thresholds, hurting Core Web Vitals.',
            recommendation: 'Enable edge caching, image compression, and Brotli delivery.',
          },
          {
            category: 'seo',
            severity: 'warning',
            title: 'Missing JSON-LD Structured Data Schema',
            description:
              'Lacks schema.org structured markup for rich search engine & AI answer citations.',
            recommendation: 'Implement Organization, WebSite, and FAQPage schema markup.',
          },
        ];

  const preselectedTitle = location.state?.preselectedIssue;
  const [selectedIssues, setSelectedIssues] = useState<string[]>(() => {
    if (preselectedTitle) {
      return [preselectedTitle];
    }
    return defaultTopIssues.map((i: any) => i.title);
  });

  const [clientName, setClientName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(targetUrl);
  const [auditType, setAuditType] = useState<string>('Full SEO, Speed & Security Audit');
  const [priority, setPriority] = useState<'urgent_48h' | 'high' | 'standard'>('urgent_48h');
  const [clientNotes, setClientNotes] = useState('');

  const [sendButtonState, setSendButtonState] = useState<SendButtonState>('idle');
  const [submitError, setSubmitError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketNumber: string;
    leadId: string;
    websiteUrl: string;
    auditType: string;
    createdAt: string;
  } | null>(null);

  useEffect(() => {
    if (targetUrl && !websiteUrl) {
      setWebsiteUrl(targetUrl);
    }
  }, [targetUrl, websiteUrl]);

  const toggleIssue = (title: string) => {
    setSelectedIssues((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const selectAllIssues = () => {
    setSelectedIssues(defaultTopIssues.map((i: any) => i.title));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!clientName.trim() || !email.trim() || !phone.trim() || !websiteUrl.trim()) {
      setSubmitError('Please fill in your name, email, phone/WhatsApp, and target website URL.');
      setSendButtonState('error');
      setTimeout(() => setSendButtonState('idle'), 3000);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setSubmitError('Please enter a valid email address.');
      setSendButtonState('error');
      setTimeout(() => setSendButtonState('idle'), 3000);
      return;
    }

    const normalizedUrl = websiteUrl.trim().match(/^https?:\/\//i)
      ? websiteUrl.trim()
      : `https://${websiteUrl.trim()}`;

    try {
      const parsed = new URL(normalizedUrl);
      if (!parsed.hostname || !parsed.hostname.includes('.')) {
        throw new Error('Invalid domain');
      }
    } catch {
      setSubmitError('Please enter a valid website URL (e.g. https://yourwebsite.com).');
      setSendButtonState('error');
      setTimeout(() => setSendButtonState('idle'), 3000);
      return;
    }

    setSendButtonState('processing');

    const issuesToFix = defaultTopIssues.filter((i: any) => selectedIssues.includes(i.title));
    const randomTicket = `AUDIT-${Math.floor(100000 + Math.random() * 900000)}`;
    const newId = `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const createdAtIso = new Date().toISOString();

    const leadRecord: WebsiteAuditLead = {
      id: newId,
      ticketNumber: randomTicket,
      clientName: clientName.trim(),
      businessName: businessName.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      websiteUrl: normalizedUrl,
      auditType,
      overallScore: auditData?.scores?.overall || initialScore,
      securityScore: auditData?.scores?.security || 60,
      seoScore: auditData?.scores?.seo || 65,
      codeScore: auditData?.scores?.code || 55,
      performanceScore: auditData?.scores?.performance || 50,
      criticalIssuesCount: auditData?.issues?.critical?.length || 1,
      warningIssuesCount: auditData?.issues?.warning?.length || 3,
      topIssues: issuesToFix,
      missingKeywords: auditData?.keywords?.missingKeywords || [],
      animationIssues: auditData?.animationAnalysis?.nonCompositedFound || [],
      internalPages: auditData?.internalPages || [],
      clientNotes:
        clientNotes.trim() || `Requested remediation for ${selectedIssues.length} identified issues.`,
      priority,
      status: 'new',
      createdAt: createdAtIso,
    };

    let serverSaved = false;
    try {
      const res = await fetch('/api/submit-audit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadRecord),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        serverSaved = true;
        if (json.ticketNumber) leadRecord.ticketNumber = json.ticketNumber;
        if (json.leadId) leadRecord.id = json.leadId;
      }
    } catch {
      // Server unavailable — Supabase direct upsert below handles persistence
    }

    const dbSaved = await supabaseService.upsertWebsiteAuditLead(leadRecord).catch(() => false);

    if (!serverSaved && !dbSaved) {
      setSendButtonState('idle');
      setSubmitError(
        'Could not save your audit request to the server right now. Please check your connection or message us on WhatsApp so we can fix it immediately.'
      );
      return;
    }

    setSendButtonState('success');
    setTimeout(() => {
      setSubmittedTicket({
        ticketNumber: leadRecord.ticketNumber,
        leadId: leadRecord.id,
        websiteUrl: leadRecord.websiteUrl,
        auditType: leadRecord.auditType || auditType,
        createdAt: leadRecord.createdAt,
      });
    }, 500);
  };

  const waLink = getWhatsAppInquiryUrl(
    `Audit Fix Request Ticket #${submittedTicket?.ticketNumber || 'NEW'} for ${websiteUrl}`
  );

  return (
    <div className="min-h-screen bg-[#EEF0F4] pb-8 sm:pb-10 text-[#171A24] text-left overflow-x-clip">
      <SEO
        title="48-Hour Website Audit Fix & Remediation Request | SamaXon Digital Solutions"
        description="Submit your website audit findings for 48-hour technical SEO, speed, security, and Core Web Vitals remediation by SamaXon Digital Solutions."
        canonicalPath="/audit-fix-request"
        noindex={true}
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-4xl" innerClassName="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.10] hover:bg-white/[0.18] border border-white/[0.16] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Audit Report</span>
          </button>

          <span className="px-3.5 py-1.5 rounded-full bg-white/[0.14] border border-white/[0.18] text-white text-[12px] font-semibold">
            SamaXon 48-Hour Remediation Desk
          </span>
        </div>

        <div className="space-y-4">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
            Technical SEO, Speed &amp; Security Remediation
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold text-white">
            Fix detected website issues in 48 hours.
          </h1>
          <p className="text-[15px] text-[#C7D7FF] leading-relaxed max-w-2xl">
            Select the audit findings you want resolved below. Our senior engineers will inspect your domain, patch security and Core Web Vitals bottlenecks, and deploy verified fixes.
          </p>

          {!submittedTicket && (
            <div className="rounded-[20px] bg-white/[0.08] border border-white/[0.14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9EC1FF] block">
                  Target Domain Under Review
                </span>
                <div className="flex items-center gap-2 text-lg font-bold text-white break-all">
                  <Globe className="w-4 h-4 text-[#9EC1FF] shrink-0" />
                  <span>{websiteUrl || 'Enter your website URL below'}</span>
                </div>
                <div className="text-xs text-[#C7D7FF] flex flex-wrap items-center gap-3 pt-0.5">
                  <span>
                    {scoreDevice ? `${scoreDevice} Speed Score` : 'Audit Score'}: <strong className="text-white">{initialScore}/100</strong>
                  </span>
                  <span>&middot;</span>
                  <span className="text-rose-200 font-semibold">
                    {defaultTopIssues.filter((i: any) => i.severity === 'critical').length} Critical
                  </span>
                  <span>&middot;</span>
                  <span className="text-amber-200 font-semibold">
                    {defaultTopIssues.filter((i: any) => i.severity !== 'critical').length} Warnings
                  </span>
                </div>
              </div>

              <div className="bg-white/[0.10] border border-white/[0.14] px-4 py-2.5 rounded-[14px] shrink-0">
                <span className="text-[11px] font-semibold text-[#C7D7FF] block">
                  Turnaround SLA
                </span>
                <span className="text-[13.5px] font-bold text-white flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#9EC1FF]" />
                  <span>Under 48 Hours</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </PageHeroBanner>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {!submittedTicket ? (
          <div className="space-y-6">

            {/* Detected Issues Checklist */}
            <div className="bento-surface p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-900/[0.06]">
                <div>
                  <h2 className="text-lg font-bold text-[#171A24]">
                    Select Issues to Resolve ({selectedIssues.length} Selected)
                  </h2>
                  <p className="text-[13px] text-[#5B6475]">
                    Check the items you want our engineering team to fix on your website.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={selectAllIssues}
                  className="soft-pill px-4 py-2 text-[12px] text-[#5146D6] self-start sm:self-auto cursor-pointer"
                >
                  ✓ Select All Issues
                </button>
              </div>

              <div className="space-y-3">
                {defaultTopIssues.length > 0 ? (
                  defaultTopIssues.map((issue: any, idx: number) => {
                    const isChecked = selectedIssues.includes(issue.title);
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleIssue(issue.title)}
                        className={`p-4 rounded-[18px] border transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer flex items-start gap-3.5 ${
                          isChecked
                            ? 'bg-white border-[#5146D6]/40 shadow-[var(--elev-card)]'
                            : 'bg-[#F6F7FA] border-slate-900/[0.05] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-[#5146D6] text-white'
                              : 'bg-[#E9ECF1] border border-slate-900/10'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-[14.5px] text-[#171A24]">
                              {issue.title}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                                issue.severity === 'critical'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {issue.severity}
                            </span>
                            <span className="text-[11px] font-mono uppercase text-[#8C96A8]">
                              {issue.category}
                            </span>
                          </div>
                          <p className="text-[13px] text-[#5B6475] leading-relaxed">
                            {issue.description}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="soft-card p-6 text-center space-y-1">
                    <div className="font-bold text-sm text-[#171A24]">
                      No Critical Issues Pre-Loaded
                    </div>
                    <p className="text-xs text-[#5B6475]">
                      Describe your custom optimization, speed, or SEO requirements in the notes below.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Contact & Remediation Submission Form */}
            <form onSubmit={handleSubmit} noValidate className="bento-surface p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-900/[0.06] pb-4">
                <h2 className="text-xl font-bold text-[#171A24]">
                  Your Contact &amp; Website Details
                </h2>
                <p className="text-[13.5px] text-[#5B6475]">
                  Where should we send your technical remediation plan and staging preview?
                </p>
              </div>

              {submitError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-[13px] rounded-[14px] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-[#171A24] block">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => {
                      if (submitError) setSubmitError('');
                      setClientName(e.target.value);
                    }}
                    placeholder="e.g. Rahul Sharma"
                    className="soft-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-[#171A24] block">
                    Business / Company Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Acme Corporation"
                    className="soft-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-[#171A24] block">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      if (submitError) setSubmitError('');
                      setEmail(e.target.value);
                    }}
                    placeholder="name@company.com"
                    className="soft-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-[#171A24] block">
                    WhatsApp / Direct Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      if (submitError) setSubmitError('');
                      setPhone(e.target.value);
                    }}
                    placeholder="+91 98765 43210"
                    className="soft-input"
                  />
                </div>

                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[#171A24] block">
                      Website URL to Fix *
                    </label>
                    <input
                      type="text"
                      required
                      value={websiteUrl}
                      onChange={(e) => {
                        if (submitError) setSubmitError('');
                        setWebsiteUrl(e.target.value);
                      }}
                      placeholder="https://yourwebsite.com"
                      className="soft-input font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[#171A24] block">
                      Audit Type *
                    </label>
                    <select
                      value={auditType}
                      onChange={(e) => setAuditType(e.target.value)}
                      className="soft-input bg-white cursor-pointer"
                    >
                      <option value="Full SEO, Speed & Security Audit">Full SEO, Speed &amp; Security Audit</option>
                      <option value="Technical SEO Audit">Technical SEO Audit</option>
                      <option value="Speed & Core Web Vitals">Speed &amp; Core Web Vitals</option>
                      <option value="Security Headers & HTTPS">Security Headers &amp; HTTPS</option>
                      <option value="Google Business Profile Audit">Google Business Profile Audit</option>
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[13px] font-semibold text-[#171A24] block">
                    Desired Fix Timeline
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'urgent_48h', label: 'Express (Under 48h)', tag: 'Priority Sprint' },
                      { id: 'high', label: 'High Priority (3–4 Days)', tag: 'Standard Sprint' },
                      { id: 'standard', label: 'Regular Fix (1 Week)', tag: 'Planned Queue' },
                    ].map((p) => {
                      const active = priority === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPriority(p.id as any)}
                          className={`p-3.5 rounded-[16px] text-left transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer ${
                            active
                              ? 'soft-inset-active text-[#171A24]'
                              : 'soft-card text-[#5B6475]'
                          }`}
                        >
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5146D6] block">
                            {p.tag}
                          </span>
                          <span className="font-bold text-[13.5px] text-[#171A24] block mt-0.5">
                            {p.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[13px] font-semibold text-[#171A24] block">
                    Additional Context or Tech Stack Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="Share your current stack (WordPress, Next.js, Shopify, custom) or any specific bugs noticed..."
                    className="soft-input resize-none"
                  />
                </div>
              </div>

              <SendButton
                type="submit"
                state={sendButtonState}
                idleText="Submit Website for 48-Hour Engineering Fix"
                processingText="Creating Remediation Ticket..."
                successText="Remediation Ticket Created!"
                errorText="Please Check Required Fields"
                size="lg"
                fullWidth
                id="audit-fix-submit-button"
              />

              <div className="flex flex-wrap items-center justify-center gap-6 text-[12px] text-[#5B6475] pt-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#10B981]" />
                  <span>NDA &amp; Source Code Protected</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#5146D6]" />
                  <span>Zero-Downtime Deployment</span>
                </span>
              </div>
            </form>
          </div>
        ) : (
          /* Peak-End Rule Success Reward Card */
          <SuccessRewardCard
            badge="Remediation Ticket Active"
            title="Your 48-hour remediation ticket is active."
            subtitle={`We have assigned ticket #${submittedTicket.ticketNumber} for ${submittedTicket.websiteUrl}. Our engineering desk is reviewing your selected diagnostic findings.`}
            referenceId={`#${submittedTicket.ticketNumber}`}
            metadataItems={[
              { label: 'Target Website', value: submittedTicket.websiteUrl },
              { label: 'Audit Type', value: submittedTicket.auditType },
              { label: 'Priority SLA', value: priority.replace('_', ' ').toUpperCase() },
              { label: 'Status', value: 'New · Queued' },
              {
                label: 'Submitted',
                value: new Date(submittedTicket.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }),
              },
            ]}
            primaryAction={{
              label: `Chat on WhatsApp (${SITE_CONFIG.phoneWhatsapp})`,
              onClick: () => {
                window.location.href = waLink;
              },
            }}
            secondaryAction={{
              label: 'Run Another Website Audit',
              onClick: () => navigate('/tools/analyzer'),
            }}
          />
        )}
      </div>
    </div>
  );
}
