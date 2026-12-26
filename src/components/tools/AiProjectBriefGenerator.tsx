import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle2, Copy, Check, Download, 
  Printer, ArrowUpRight, MessageCircle, 
  Cpu, Target, Users, RefreshCw, AlertCircle, BookmarkPlus
} from 'lucide-react';
import { getWhatsAppInquiryUrl } from '../../config/siteConfig';
import CustomSelect from '../CustomSelect';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

interface BriefResult {
  executiveSummary: string;
  targetPersonas: Array<{
    title: string;
    needs: string;
    journey: string;
  }>;
  sitemap: Array<{
    page: string;
    path: string;
    purpose: string;
    keyElements: string[];
  }>;
  techStack: {
    frontend: string;
    styling: string;
    backend: string;
    database: string;
    hosting: string;
    security: string;
  };
  features: Array<{
    name: string;
    priority: 'Must Have' | 'Recommended' | 'Nice to Have';
    description: string;
  }>;
  designGuidelines: {
    styleName: string;
    colorPalette: string[];
    typography: string;
    layoutPrinciples: string[];
  };
  milestones: Array<{
    phase: string;
    timeline: string;
    deliverables: string[];
  }>;
  conversionStrategy: string[];
}

interface ApiResponse {
  success: boolean;
  businessName: string;
  industry: string;
  projectType: string;
  generatedAt: string;
  brief: BriefResult;
  rawMarkdown: string;
}

const INDUSTRIES = [
  'Luxury Real Estate & Architects',
  'Hospitality, Resorts & Banquet Halls',
  'Healthcare, Clinics & Specialists',
  'SaaS & High-Tech Startups',
  'Legal, Financial & Consulting',
  'Boutique eCommerce & Fashion',
  'Education & Training Institutes',
  'Interior Design & Home Decor',
  'Creative Agency & Media'
];

const PROJECT_TYPES = [
  'Custom High-Conversion Website',
  'Luxury Brand Portal & Showcase',
  'Lead Generation & Booking Platform',
  'SaaS Web Application Interface',
  'Enterprise Multi-Page Corporate Site'
];

const GOAL_OPTIONS = [
  'Increase Inbound Leads & Inquiries',
  'Strengthen Brand Credibility',
  'Streamline WhatsApp & Email Inquiries',
  'Improve Search Visibility (SEO)',
  'Simplify Client Booking & Intake',
  'Improve Page Load Speed'
];

const FEATURE_OPTIONS = [
  'Direct WhatsApp Inquiry Links',
  'Interactive Pricing / Quote Calculator',
  'Client Testimonial & Case Study Sections',
  'Multi-Step Contact & Intake Form',
  'Fast loading pages (performance optimized)',
  'Structured data markup for search engines',
  'Mobile quick-contact bar',
  'Instant Email / Alert Notifications'
];

const AESTHETICS = [
  'Soft Light Bento Layout',
  'Minimalist Off-White & Charcoal',
  'Clean Business SaaS Layout',
  'Warm Editorial with Serif Headings'
];

export default function AiProjectBriefGenerator() {
  // Form State — starts neutral with no pre-selected industry niche
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [projectType, setProjectType] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [targetAudience, setTargetAudience] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [designAesthetic, setDesignAesthetic] = useState('');
  const [timeline, setTimeline] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [referenceWebsites, setReferenceWebsites] = useState('');
  const [specialRequirements] = useState('');

  // Generation State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [data, setData] = useState<ApiResponse | null>(null);

  // Copy & Action states
  const [copiedMd, setCopiedMd] = useState(false);
  const [activeTab, setActiveTab] = useState<'architecture' | 'sitemap' | 'features' | 'roadmap' | 'markdown'>('architecture');

  const toggleGoal = (g: string) => {
    setSelectedGoals(prev =>
      prev.includes(g) ? prev.filter(item => item !== g) : [...prev, g]
    );
    if (fieldErrors.goals) {
      setFieldErrors(prev => ({ ...prev, goals: '' }));
    }
  };

  const toggleFeature = (f: string) => {
    setSelectedFeatures(prev =>
      prev.includes(f) ? prev.filter(item => item !== f) : [...prev, f]
    );
  };

  const handleGenerateBrief = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!businessName.trim()) {
      nextErrors.businessName = 'Please enter a business or project name.';
    }
    if (!industry) {
      nextErrors.industry = 'Please select an industry.';
    }
    if (!projectType) {
      nextErrors.projectType = 'Please select a project type.';
    }
    if (selectedGoals.length === 0) {
      nextErrors.goals = 'Please select at least one primary goal.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError('Please complete the highlighted required fields before generating your brief.');
      return;
    }

    setFieldErrors({});
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/tools/generate-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          industry,
          projectType,
          projectGoals: selectedGoals,
          targetAudience: targetAudience.trim(),
          keyFeatures: selectedFeatures,
          designAesthetic,
          referenceWebsites: referenceWebsites.trim(),
          timeline,
          budgetRange,
          specialRequirements
        })
      });

      const parsed = await safeParseJsonResponse<ApiResponse>(
        res,
        'We could not generate the project brief right now. Please try again in a moment.'
      );
      if (!parsed.ok || !parsed.data?.success) {
        throw new Error(parsed.error || 'We could not generate the project brief right now. Please try again in a moment.');
      }

      setData(parsed.data);
      setActiveTab('architecture');
    } catch (err: unknown) {
      setError(
        toFriendlyErrorMessage(
          err,
          'We could not generate the project brief right now. Please try again in a moment.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMarkdown = () => {
    if (!data?.rawMarkdown) return;
    navigator.clipboard.writeText(data.rawMarkdown);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2500);
  };

  const handleDownloadMarkdown = () => {
    if (!data?.rawMarkdown) return;
    const blob = new Blob([data.rawMarkdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${data.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-project-brief.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="ai-project-brief-generator-app" className="w-full max-w-7xl mx-auto space-y-8 text-left">
      {/* 1. Header Box */}
      <div className="soft-bento-card p-6 sm:p-8 md:p-10 space-y-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/70 text-[#6355E8] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#6355E8]" />
            Structured Brief Template
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#141720]">
            Website Project Brief Builder
          </h2>
          <p className="text-[#5C6475] text-sm sm:text-base leading-relaxed">
            Turn your answers into a clean, ready-to-share website brief template covering goals, suggested pages, features, design notes, and milestone stages.
          </p>
        </div>

        {/* Questionnaire Form */}
        <form 
          id="project-brief-form"
          noValidate
          onSubmit={handleGenerateBrief} 
          className="space-y-6 pt-2"
        >
          {/* Row 1: Business Name, Industry, Project Scope */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="brief-business-name" className="block text-xs font-bold text-[#141720] mb-1.5">
                Business / Brand Name *
              </label>
              <input
                id="brief-business-name"
                type="text"
                placeholder="e.g. Your Business Name"
                value={businessName}
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  if (fieldErrors.businessName) {
                    setFieldErrors(prev => ({ ...prev, businessName: '' }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.businessName)}
                className={`soft-input w-full px-4 py-3 text-[#141720] text-sm font-medium ${
                  fieldErrors.businessName ? 'border-rose-400 bg-rose-50/30' : ''
                }`}
              />
              {fieldErrors.businessName && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {fieldErrors.businessName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Industry *
              </label>
              <CustomSelect
                value={industry}
                onChange={(val) => {
                  setIndustry(String(val));
                  if (fieldErrors.industry) {
                    setFieldErrors(prev => ({ ...prev, industry: '' }));
                  }
                }}
                options={INDUSTRIES}
                placeholder="Select Industry"
              />
              {fieldErrors.industry && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {fieldErrors.industry}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Project Type *
              </label>
              <CustomSelect
                value={projectType}
                onChange={(val) => {
                  setProjectType(String(val));
                  if (fieldErrors.projectType) {
                    setFieldErrors(prev => ({ ...prev, projectType: '' }));
                  }
                }}
                options={PROJECT_TYPES}
                placeholder="Select Project Type"
              />
              {fieldErrors.projectType && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {fieldErrors.projectType}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Target Audience & Reference Sites */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Target Audience & Ideal Buyer
              </label>
              <input
                type="text"
                placeholder="e.g. Ultra-high-net-worth investors, commercial buyers, wedding planners"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="soft-input w-full px-4 py-3 text-[#141720] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Reference / Competitor Websites (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. stripe.com, apple.com/vision, competitor.com"
                value={referenceWebsites}
                onChange={(e) => setReferenceWebsites(e.target.value)}
                className="soft-input w-full px-4 py-3 text-[#141720] text-sm font-mono"
              />
            </div>
          </div>

          {/* Row 3: Strategic Goals (Multi-select Chips) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#141720]">
              Primary Goals * (Select 1 or more)
            </label>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map(g => {
                const isSelected = selectedGoals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleGoal(g)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#6355E8] text-white shadow-xs'
                        : 'bg-white text-[#5C6475] hover:border-indigo-300 border border-slate-200/80'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{g}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.goals && (
              <p className="text-xs font-medium text-rose-600" role="alert">
                {fieldErrors.goals}
              </p>
            )}
          </div>

          {/* Row 4: Essential Features (Multi-select Chips) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#141720]">
              Essential Functional Modules & Deliverables
            </label>
            <div className="flex flex-wrap gap-2">
              {FEATURE_OPTIONS.map(f => {
                const isSelected = selectedFeatures.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleFeature(f)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#6355E8] text-white shadow-xs'
                        : 'bg-white text-[#5C6475] hover:border-indigo-300 border border-slate-200/80'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{f}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 5: Aesthetic & Timeline Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Design Tone & Aesthetics
              </label>
              <CustomSelect
                value={designAesthetic}
                onChange={(val) => setDesignAesthetic(String(val))}
                options={AESTHETICS}
                placeholder="Select Aesthetic"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Timeline Target
              </label>
              <CustomSelect
                value={timeline}
                onChange={(val) => setTimeline(String(val))}
                options={[
                  { value: 'Under 48 Hours Rapid Prototype', label: 'Under 48 Hours (SamaXon Rapid Delivery)' },
                  { value: '1–2 Weeks Full Production', label: '1–2 Weeks (Production Polish)' },
                  { value: '3–4 Weeks Complex System', label: '3–4 Weeks (Enterprise Modules)' }
                ]}
                placeholder="Select Timeline"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141720] mb-1.5">
                Investment Tier
              </label>
              <CustomSelect
                value={budgetRange}
                onChange={(val) => setBudgetRange(String(val))}
                options={[
                  'Startup / Essential Tier',
                  'Professional Growth Tier',
                  'Enterprise Custom Architecture'
                ]}
                placeholder="Select Tier"
              />
            </div>
          </div>

          {/* Row 6: Submit Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#8C94A6]">
              Your details are sent to our server to build a structured brief template based only on your selections.
            </p>

            <button
              id="generate-brief-submit-btn"
              type="submit"
              disabled={loading}
              className="soft-pill-primary w-full sm:w-auto px-10 py-4 font-bold flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer text-base"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Building Your Brief...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Project Brief</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-800 text-sm" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Could not generate brief</p>
                <p className="text-rose-700 mt-0.5">{error}</p>
              </div>
            </div>
            {businessName.trim() && industry && projectType && selectedGoals.length > 0 && (
              <button
                type="button"
                onClick={(e) => handleGenerateBrief(e as unknown as React.FormEvent)}
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="soft-card-elevated p-10 text-center space-y-4">
          <div className="inline-block p-4 rounded-2xl bg-indigo-50 border border-indigo-200/70 animate-pulse">
            <Sparkles className="w-8 h-8 text-[#6355E8] animate-spin" />
          </div>
          <h3 className="text-lg font-bold text-[#141720]">Preparing Your Project Brief...</h3>
          <p className="text-sm text-[#5C6475] max-w-md mx-auto">
            Organizing your selected goals, suggested pages, features, and milestone stages.
          </p>
        </div>
      )}

      {/* 2. Results Presentation */}
      {data && !loading && (
        <div id="project-brief-results" className="space-y-8 animate-fadeIn">
          {/* Header Action Bar */}
          <div className="soft-card-elevated p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#6355E8]">Project Specification Brief</span>
                <span className="text-xs text-[#8C94A6]">• Generated {new Date(data.generatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#141720]">
                {data.businessName}
              </h3>
              <p className="text-xs text-[#8C94A6]">
                Industry: <span className="text-[#141720] font-medium">{data.industry}</span> • Scope: <span className="text-[#141720] font-medium">{data.projectType}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <button
                id="copy-brief-markdown-btn"
                onClick={handleCopyMarkdown}
                className="soft-pill-secondary flex-1 md:flex-none px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedMd ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#6355E8]" />}
                <span>{copiedMd ? 'Copied Markdown!' : 'Copy Markdown'}</span>
              </button>
              <button
                id="download-brief-btn"
                onClick={handleDownloadMarkdown}
                className="soft-pill-secondary flex-1 md:flex-none px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#6355E8]" />
                <span>Export .MD</span>
              </button>
              <button
                onClick={() => window.print()}
                className="soft-pill-secondary flex-1 md:flex-none px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#6355E8]" />
                <span>Print Brief</span>
              </button>
              <a
                href={getWhatsAppInquiryUrl(`Hi SamaXon, I generated a project brief for "${data.businessName}" (${data.industry}). Let's start the 48-hour prototype.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="soft-pill-primary w-full md:w-auto px-5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Build in 48 Hours</span>
              </a>
            </div>
          </div>

          {/* Navigation Subtabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200/70 pb-3">
            {[
              { id: 'architecture', label: 'Executive & Strategy' },
              { id: 'sitemap', label: `Sitemap Architecture (${data.brief.sitemap.length} Pages)` },
              { id: 'features', label: `Features & Tech Stack (${data.brief.features.length})` },
              { id: 'roadmap', label: 'Roadmap & Milestones' },
              { id: 'markdown', label: 'Raw Markdown View' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#6355E8] text-white shadow-xs'
                    : 'bg-white text-[#5C6475] hover:text-[#141720] border border-slate-200/80'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: EXECUTIVE & STRATEGY */}
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              {/* Executive Summary */}
              <div className="soft-card-elevated p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#6355E8] uppercase tracking-wider">
                  <BookmarkPlus className="w-4 h-4 text-[#6355E8]" />
                  <span>1. Executive Summary & Conversion Mandate</span>
                </div>
                <div className="text-sm text-[#5C6475] leading-relaxed whitespace-pre-line">
                  {data.brief.executiveSummary}
                </div>
              </div>

              {/* Target Personas & Journeys */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.brief.targetPersonas.map((persona, i) => (
                  <div key={i} className="soft-card-elevated p-6 space-y-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#6355E8]" />
                      <h4 className="text-sm font-bold text-[#141720]">{persona.title}</h4>
                    </div>
                    <div className="space-y-2 text-xs text-[#5C6475]">
                      <div className="p-3 bg-[#F6F7FA] rounded-xl border border-slate-200/80">
                        <span className="font-semibold text-[#141720] block mb-1">Core Needs & Pain Points:</span>
                        <p>{persona.needs}</p>
                      </div>
                      <div className="p-3 bg-[#F6F7FA] rounded-xl border border-slate-200/80">
                        <span className="font-semibold text-[#141720] block mb-1">Optimal Conversion Journey:</span>
                        <p>{persona.journey}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Conversion Strategy */}
              <div className="soft-card-elevated p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#6355E8] uppercase tracking-wider">
                  <Target className="w-4 h-4 text-[#6355E8]" />
                  <span>Conversion Mechanics</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {data.brief.conversionStrategy.map((strat, i) => (
                    <div key={i} className="p-4 bg-[#F6F7FA] rounded-2xl border border-slate-200/80 text-xs text-[#5C6475] leading-relaxed flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#6355E8] shrink-0 mt-0.5" />
                      <span>{strat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SITEMAP ARCHITECTURE */}
          {activeTab === 'sitemap' && (
            <div className="space-y-4">
              <h4 className="text-base font-bold text-[#141720]">Recommended Page Sitemap & Wireframe Objectives</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.brief.sitemap.map((page, i) => (
                  <div key={i} className="soft-card-elevated p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-[#141720] text-sm">{page.page}</h5>
                      <code className="text-xs px-2.5 py-0.5 rounded-lg bg-indigo-50 text-[#6355E8] border border-indigo-200/70 font-mono">
                        {page.path}
                      </code>
                    </div>
                    <p className="text-xs text-[#5C6475] leading-relaxed">
                      {page.purpose}
                    </p>
                    <div className="pt-2 border-t border-slate-200/70">
                      <span className="text-[11px] font-semibold text-[#8C94A6] block mb-1.5">Key Components:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {page.keyElements.map((el, j) => (
                          <span key={j} className="text-[11px] px-2 py-0.5 bg-[#F6F7FA] text-[#5C6475] border border-slate-200/80 rounded-md">
                            {el}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: FEATURES & TECH STACK */}
          {activeTab === 'features' && (
            <div className="space-y-6">
              {/* Technical Stack Architecture */}
              <div className="soft-bento-card p-6 sm:p-8 md:p-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-[#6355E8] font-semibold">Production Architecture</span>
                    <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141720]">Recommended Technology Blueprint</h4>
                  </div>
                  <Cpu className="w-8 h-8 text-[#6355E8]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="p-4 bg-white rounded-2xl border border-slate-200/80 space-y-1">
                    <span className="text-[#8C94A6] block font-sans">Frontend Platform:</span>
                    <span className="text-[#141720] font-bold">{data.brief.techStack.frontend}</span>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200/80 space-y-1">
                    <span className="text-[#8C94A6] block font-sans">CSS & Micro-Interactions:</span>
                    <span className="text-[#141720] font-bold">{data.brief.techStack.styling}</span>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200/80 space-y-1">
                    <span className="text-[#8C94A6] block font-sans">Microservice Backend:</span>
                    <span className="text-[#141720] font-bold">{data.brief.techStack.backend}</span>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200/80 space-y-1">
                    <span className="text-[#8C94A6] block font-sans">Database Engine:</span>
                    <span className="text-[#141720] font-bold">{data.brief.techStack.database}</span>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200/80 space-y-1">
                    <span className="text-[#8C94A6] block font-sans">Edge CDN Hosting:</span>
                    <span className="text-[#141720] font-bold">{data.brief.techStack.hosting}</span>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200/80 space-y-1">
                    <span className="text-[#8C94A6] block font-sans">Security & SSL:</span>
                    <span className="text-[#141720] font-bold">{data.brief.techStack.security}</span>
                  </div>
                </div>
              </div>

              {/* Functional Modules List */}
              <div className="space-y-3">
                <h4 className="text-base font-bold text-[#141720]">Key Functional Modules</h4>
                <div className="space-y-2.5">
                  {data.brief.features.map((feat, i) => (
                    <div key={i} className="p-4 soft-card-elevated flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg border ${
                            feat.priority === 'Must Have' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {feat.priority}
                          </span>
                          <h5 className="font-bold text-[#141720] text-sm">{feat.name}</h5>
                        </div>
                        <p className="text-xs text-[#5C6475] mt-1">{feat.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ROADMAP & MILESTONES */}
          {activeTab === 'roadmap' && (
            <div className="space-y-6">
              <div className="soft-card-elevated p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-[#141720]">Rapid Phased Delivery Schedule</h4>
                  <span className="text-xs px-3 py-1 rounded-full bg-indigo-50 text-[#6355E8] border border-indigo-200/70 font-mono font-bold">
                    {timeline}
                  </span>
                </div>

                <div className="space-y-4">
                  {data.brief.milestones.map((m, i) => (
                    <div key={i} className="p-5 bg-[#F6F7FA] rounded-2xl border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-[#141720] text-sm">{m.phase}</h5>
                        <span className="text-xs font-mono font-bold text-[#6355E8] bg-white px-2.5 py-1 rounded-lg border border-slate-200/80">
                          {m.timeline}
                        </span>
                      </div>
                      <div className="pt-2 space-y-1">
                        {m.deliverables.map((d, j) => (
                          <div key={j} className="flex items-center gap-2 text-xs text-[#5C6475]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{d}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: RAW MARKDOWN */}
          {activeTab === 'markdown' && (
            <div className="soft-card-elevated p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#6355E8]">project-specification-brief.md</span>
                <button
                  onClick={handleCopyMarkdown}
                  className="soft-pill-secondary px-3 py-1.5 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#6355E8]" />}
                  <span>{copiedMd ? 'Copied!' : 'Copy Raw'}</span>
                </button>
              </div>
              <pre
                data-lenis-prevent
                className="text-xs font-mono p-4 bg-[#E9ECF1] border border-slate-200/80 rounded-2xl overflow-x-auto whitespace-pre-wrap max-h-96 leading-relaxed text-[#141720]"
              >
                {data.rawMarkdown}
              </pre>
            </div>
          )}

          {/* Bottom Conversion CTA */}
          <div className="soft-bento-card p-8 sm:p-10 relative overflow-hidden">
            <div className="max-w-3xl space-y-4 relative z-10">
              <span className="text-xs font-bold uppercase tracking-widest text-[#6355E8]">Next Step</span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141720]">
                Want to see this brief turned into a live clickable demo?
              </h3>
              <p className="text-[#5C6475] text-sm sm:text-base leading-relaxed">
                Share your brief with SamaXon to review scope, pricing, and timeline for an interactive preview before committing.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href={getWhatsAppInquiryUrl(`Hi SamaXon, here is my project brief for "${data.businessName}". I would like to discuss a 48-hour demo.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="soft-pill-primary px-8 py-3.5 font-bold flex items-center gap-2 text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Discuss on WhatsApp</span>
                </a>
                <a
                  href="/contact"
                  className="soft-pill-secondary px-6 py-3.5 font-semibold text-sm flex items-center gap-2"
                >
                  <span>Request a Quote</span>
                  <ArrowUpRight className="w-4 h-4 text-[#6355E8]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

