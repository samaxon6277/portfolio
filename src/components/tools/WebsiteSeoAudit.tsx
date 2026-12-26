import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  Globe,
  Shield,
  Zap,
  FileText,
  Download,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Share2,
  Eye,
  Code2,
  ListChecks,
  Sparkles,
  ArrowUpRight,
  MessageCircle,
  BookOpen,
  Layers,
  Award,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import { trackToolUsage } from '../../utils/analytics';
import { getWhatsAppInquiryUrl } from '../../config/siteConfig';
import { useAnimatedCounter } from '../../utils/motion';
import RollingNumber from '../ui/RollingNumber';
import SlidingPillTrack from '../ui/SlidingPillTrack';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

interface SeoIssue {
  category: 'onpage' | 'technical' | 'social' | 'content' | 'links';
  severity: 'critical' | 'warning' | 'passed';
  title: string;
  description: string;
  recommendation: string;
  fixCode?: string;
}

interface KeywordItem {
  word: string;
  count: number;
  density: string;
}

interface SeoAuditReport {
  url: string;
  finalUrl: string;
  hostname: string;
  statusCode: number;
  responseTimeMs: number;
  htmlSizeKb: number;
  timestamp: string;
  grade: string;
  verdict: string;
  scores: {
    overall: number;
    onPage: number;
    technical: number;
    social: number;
    content: number;
    links: number;
  };
  serpPreview: {
    title: string;
    description: string;
    displayUrl: string;
    faviconUrl: string;
  };
  metadata: {
    title: string;
    titleLength: number;
    metaDescription: string;
    metaDescriptionLength: number;
    metaKeywords: string;
    canonical: string;
    robotsMeta: string;
    viewport: string;
    lang: string;
    charset: string;
    author: string;
    themeColor: string;
    hasFavicon: boolean;
    hasAppleTouchIcon: boolean;
  };
  headings: {
    h1Count: number;
    h2Count: number;
    h3Count: number;
    h4Count: number;
    h5Count: number;
    h6Count: number;
    h1Texts: string[];
    h2Texts: string[];
    h3Texts: string[];
  };
  contentMetrics: {
    wordCount: number;
    paragraphCount: number;
    estimatedReadingTimeMin: number;
    textToHtmlRatio: number;
    topKeywords: KeywordItem[];
  };
  linksAndMedia: {
    internalLinksCount: number;
    externalLinksCount: number;
    nofollowLinksCount: number;
    totalImages: number;
    imagesWithoutAlt: number;
    imagesWithEmptyAlt: number;
    lazyImagesCount: number;
    nextGenImagesCount: number;
  };
  socialAndSchema: {
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    ogType: string;
    ogUrl: string;
    ogSiteName: string;
    twitterCard: string;
    twitterTitle: string;
    twitterDescription: string;
    twitterImage: string;
    hasSchemaOrg: boolean;
    schemaTypes: string[];
  };
  technicalSignals: {
    isHttps: boolean;
    hasRobotsTxt: boolean;
    robotsUrl?: string;
    hasSitemapXml: boolean;
    sitemapUrl?: string;
    hasHreflang: boolean;
    hreflangLanguages?: string[];
    compression: string;
    cacheControl: string;
    server: string;
    xRobotsTag: string;
    hasHsts: boolean;
  };
  issues: {
    critical: SeoIssue[];
    warning: SeoIssue[];
    passed: SeoIssue[];
  };
}

function SeoScoreRing({ score, grade, size = 128 }: { score: number; grade: string; size?: number }) {
  const animatedScore = useAnimatedCounter(score, 1100);
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, animatedScore)) / 100) * circumference;
  const color = score >= 85 ? '#10B981' : score >= 65 ? '#F59E0B' : '#EF5B5B';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E9ECF1"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-display font-bold text-[#171A24] tabular-nums leading-none">
          <RollingNumber value={score} animateOnMount durationMs={720} staggerMs={45} />
        </span>
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#6355E8] mt-1 font-bold">
          Grade {grade}
        </span>
      </div>
    </div>
  );
}

export default function WebsiteSeoAudit() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [error, setError] = useState('');
  const [data, setData] = useState<SeoAuditReport | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'serp' | 'headings' | 'technical' | 'fixes'>('overview');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'warning' | 'passed'>('all');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const scanSteps = [
    'Fetching document HTML & inspecting HTTP status...',
    'Checking robots.txt, sitemap.xml & canonical directives...',
    'Analyzing H1-H6 heading hierarchy & keyword density...',
    'Simulating Google SERP & social OpenGraph cards...',
    'Validating JSON-LD Schema.org structured data...',
    'Compiling actionable SEO remediation checklist...',
  ];

  const handleAudit = async (e: React.FormEvent, targetOverride?: string) => {
    if (e) e.preventDefault();
    const target = (targetOverride ?? url).trim();
    if (!target) {
      setError('Please enter a website address to check (for example, example.com).');
      return;
    }
    if (/\s/.test(target) || !target.includes('.')) {
      setError('That web address does not look valid. Please enter a full domain like example.com.');
      return;
    }

    if (targetOverride) setUrl(targetOverride);

    setLoading(true);
    setError('');
    setData(null);
    setScanStep(0);

    const stepInterval = setInterval(() => {
      setScanStep((prev) => (prev < scanSteps.length - 1 ? prev + 1 : prev));
    }, 550);

    try {
      const response = await fetch('/api/tools/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });

      const parsed = await safeParseJsonResponse<SeoAuditReport>(
        response,
        'We could not complete the SEO check right now. Please try again in a moment.'
      );
      clearInterval(stepInterval);

      if (!parsed.ok || !parsed.data) {
        throw new Error(parsed.error || 'We could not complete the SEO check right now. Please try again in a moment.');
      }

      setData(parsed.data);
      setActiveTab('overview');
      trackToolUsage('website-seo-audit');
    } catch (err: unknown) {
      clearInterval(stepInterval);
      setError(
        toFriendlyErrorMessage(
          err,
          'Unable to scan this website right now. Please check the URL and try again in a moment.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRequestFixPlan = (preselectedTitle?: string) => {
    if (!data) return;
    const topIssues = [...data.issues.critical, ...data.issues.warning].slice(0, 8);
    try {
      sessionStorage.setItem('samaxon_last_audit', JSON.stringify(data));
    } catch {
      // ignore
    }
    navigate('/audit-fix-request', {
      state: {
        report: data,
        url: data.url,
        score: data.scores.overall,
        topIssues,
        preselectedIssue: preselectedTitle,
      },
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-[#059669] bg-[#10B981]/10 border-[#10B981]/25';
    if (score >= 65) return 'text-[#D97706] bg-[#F59E0B]/10 border-[#F59E0B]/25';
    return 'text-[#DC2626] bg-[#EF5B5B]/10 border-[#EF5B5B]/25';
  };

  const getBarColor = (score: number) => {
    if (score >= 85) return 'bg-[#10B981]';
    if (score >= 65) return 'bg-[#F59E0B]';
    return 'bg-[#EF5B5B]';
  };

  const handleCopyMarkdownReport = () => {
    if (!data) return;
    const lines = [
      `# SamaXon Technical SEO Audit Report — ${data.hostname}`,
      `Scanned URL: ${data.finalUrl}`,
      `Overall SEO Score: ${data.scores.overall}/100 (Grade ${data.grade} — ${data.verdict})`,
      `Response Time: ${data.responseTimeMs}ms | HTML Size: ${data.htmlSizeKb}KB`,
      ``,
      `## Category Scores`,
      `- On-Page SEO: ${data.scores.onPage}/100`,
      `- Technical & Crawlability: ${data.scores.technical}/100`,
      `- Content & Keywords: ${data.scores.content}/100`,
      `- Social & Schema.org: ${data.scores.social}/100`,
      `- Link & Image Signals: ${data.scores.links}/100`,
      ``,
      `## Critical SEO Blockers (${data.issues.critical.length})`,
      ...data.issues.critical.map((i) => `- [CRITICAL] ${i.title}: ${i.description}\n  Fix: ${i.recommendation}`),
      ``,
      `## Optimization Opportunities (${data.issues.warning.length})`,
      ...data.issues.warning.map((i) => `- [WARNING] ${i.title}: ${i.description}\n  Fix: ${i.recommendation}`),
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleDownloadJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `samaxon-seo-audit-${data.hostname}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(dlUrl);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-8 text-[#171A24]" id="seo-audit-tool-container">
      {/* Top Search & Pitch Card */}
      <div className="soft-bento-card p-6 sm:p-10 relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#6355E8] text-[11px] font-mono font-bold uppercase tracking-widest border border-slate-900/[0.06] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]">
            <Sparkles className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>On-Page &amp; Technical Search Engine Optimization Scanner</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-bold text-[#171A24] tracking-tight">
            Comprehensive Website SEO Audit &amp; SERP Simulator
          </h2>
          <p className="text-[#5B6475] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Check page titles, descriptions, headings, keyword focus, robots.txt, sitemap.xml, structured data, and a
            simulated search result preview — based on the page HTML as served before JavaScript runs.
          </p>

          <form onSubmit={(e) => handleAudit(e)} noValidate className="pt-3 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Globe className="w-5 h-5 text-[#6355E8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="seo-audit-url-input"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter website domain or page URL (e.g. samaxon.site)"
                className="soft-input w-full pl-12 pr-4 py-4 text-sm sm:text-base font-medium"
                aria-label="Website URL to check"
              />
            </div>
            <button
              id="seo-audit-submit-btn"
              type="submit"
              disabled={loading}
              className="soft-pill-primary px-8 py-4 font-bold text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shrink-0"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning SEO...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Run SEO Audit</span>
                </>
              )}
            </button>
          </form>

          {/* Sample Domain Triggers */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-[#6B7280]">
            <span className="text-[11px] font-semibold">
              Try a sample (public homepage):
            </span>
            {['samaxon.site', 'example.com'].map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => handleAudit(null as any, domain)}
                className="px-3 py-1 rounded-full bg-white hover:text-[#6355E8] text-[#171A24] font-semibold border border-slate-900/[0.06] shadow-[0_2px_6px_rgba(23,26,36,0.04)] transition-all cursor-pointer"
              >
                {domain}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading Progress State */}
      {loading && (
        <div className="soft-bento-card p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-900/[0.06] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.06)] flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8 text-[#6355E8] animate-spin" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-display font-bold text-[#171A24]">{scanSteps[scanStep]}</h3>
            <p className="text-xs text-[#5B6475]">
              Analyzing live DOM elements, crawlability endpoints, and structured schema graphs...
            </p>
          </div>
          <div className="max-w-md mx-auto h-2.5 bg-[#E9ECF1] rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#6355E8] to-[#38BDF8] rounded-full transition-transform duration-500 origin-left"
              style={{ transform: `scaleX(${((scanStep + 1) / scanSteps.length).toFixed(2)})` }}
            />
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="soft-card-elevated border border-[#EF5B5B]/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#171A24]">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#EF5B5B]/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#EF5B5B]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-sm text-[#171A24]">Could not finish the SEO check</h4>
              <p className="text-xs text-[#5B6475]">{error}</p>
            </div>
          </div>
          {url.trim() && (
            <button
              type="button"
              onClick={() => handleAudit(null as any, url)}
              className="soft-pill-secondary px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      )}

      {/* Full Audit Results */}
      {data && !loading && (
        <div className="space-y-8">
          {/* Executive Summary & Score Banner */}
          <div className="soft-bento-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-900/[0.06]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <SeoScoreRing score={data.scores.overall} grade={data.grade} />

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${getScoreColor(
                        data.scores.overall
                      )}`}
                    >
                      {data.verdict}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-white text-[#171A24] border border-slate-900/[0.06]">
                      HTTP {data.statusCode} • {data.responseTimeMs}ms
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-white text-[#171A24] border border-slate-900/[0.06]">
                      {data.htmlSizeKb} KB HTML
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-[#171A24] flex items-center gap-2 break-all">
                    <span>{data.hostname}</span>
                    <a
                      href={data.finalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open scanned URL in new tab"
                      className="text-[#8C95A6] hover:text-[#6355E8] transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </h3>
                  <p className="text-xs text-[#5B6475]">
                    {data.issues.critical.length} Critical Blockers • {data.issues.warning.length} Optimization
                    Warnings • {data.issues.passed.length} Passed SEO Checks
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                <button
                  type="button"
                  onClick={() => handleRequestFixPlan()}
                  className="soft-pill-primary px-5 py-2.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Request Fix &amp; 48h Action Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  id="seo-audit-copy-summary-btn"
                  type="button"
                  onClick={handleCopyMarkdownReport}
                  className="soft-pill-secondary px-4 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  {copiedSummary ? (
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#6355E8]" />
                  )}
                  <span>{copiedSummary ? 'Copied Markdown!' : 'Copy Report'}</span>
                </button>
                <button
                  id="seo-audit-download-json-btn"
                  type="button"
                  onClick={handleDownloadJson}
                  className="soft-pill-secondary px-4 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#6355E8]" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* 5 Pillar Sub-Scores Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-6">
              {[
                { label: 'On-Page Tags', score: data.scores.onPage, icon: FileText },
                { label: 'Technical & Crawl', score: data.scores.technical, icon: Zap },
                { label: 'Content & Keywords', score: data.scores.content, icon: BookOpen },
                { label: 'Social & Schema', score: data.scores.social, icon: Share2 },
                { label: 'Links & Media Alt', score: data.scores.links, icon: Layers },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.label}
                    className="soft-card-elevated p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5B6475] flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-[#6355E8]" />
                        {pillar.label}
                      </span>
                      <span className="text-sm font-display font-bold text-[#171A24]">{pillar.score}%</span>
                    </div>
                    <div className="h-2 bg-[#E9ECF1] rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full ${getBarColor(pillar.score)} transition-transform duration-700 origin-left`}
                        style={{ transform: `scaleX(${Math.min(1, Math.max(0, pillar.score / 100)).toFixed(2)})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Navigation Tabs with Zero-Glitch Horizontal Sliding Pill */}
          <SlidingPillTrack
            items={[
              { id: 'overview', label: 'Meta & Keyword Overview', icon: Award },
              { id: 'serp', label: 'Google SERP & Social Preview', icon: Eye },
              { id: 'headings', label: 'Heading Tree & Content', icon: FileText },
              { id: 'technical', label: 'Crawlability & Schema.org', icon: Code2 },
              {
                id: 'fixes',
                label: `Actionable Fixes (${data.issues.critical.length + data.issues.warning.length})`,
                icon: ListChecks,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return {
                id: tab.id as any,
                label: tab.label,
                icon: (
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#6355E8]' : 'text-[#8C95A6]'}`} />
                ),
              };
            })}
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as any)}
            ariaLabel="SEO Audit diagnostic tabs"
            insetY={8}
            trackClassName="p-2 rounded-[24px] bg-[#E9ECF1] shadow-[inset_0_2px_5px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.85)] flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            pillClassName="rounded-2xl bg-white shadow-[0_6px_16px_-4px_rgba(23,26,36,0.1),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
            buttonClassName="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold"
            activeButtonClassName="text-[#171A24]"
            inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
          />

          {/* TAB 1: META & KEYWORD OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Core Meta Tag Inspection */}
              <div className="soft-bento-card p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#6355E8]" />
                    <span>On-Page Meta Tag Diagnostic</span>
                  </h4>
                  <span className="text-xs font-mono text-[#8C95A6]">HTML &lt;head&gt;</span>
                </div>

                <div className="space-y-4">
                  {/* Title Tag */}
                  <div className="soft-card-elevated p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5B6475]">Title Tag</span>
                      <span
                        className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          data.metadata.titleLength >= 30 && data.metadata.titleLength <= 60
                            ? 'bg-[#10B981]/10 text-[#059669]'
                            : 'bg-[#F59E0B]/10 text-[#D97706]'
                        }`}
                      >
                        {data.metadata.titleLength} chars (Target: 30–60)
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#171A24] break-words">
                      {data.metadata.title || <span className="text-[#EF5B5B] italic">Missing &lt;title&gt; tag</span>}
                    </p>
                  </div>

                  {/* Meta Description */}
                  <div className="soft-card-elevated p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5B6475]">
                        Meta Description
                      </span>
                      <span
                        className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          data.metadata.metaDescriptionLength >= 120 &&
                          data.metadata.metaDescriptionLength <= 160
                            ? 'bg-[#10B981]/10 text-[#059669]'
                            : 'bg-[#F59E0B]/10 text-[#D97706]'
                        }`}
                      >
                        {data.metadata.metaDescriptionLength} chars (Target: 120–160)
                      </span>
                    </div>
                    <p className="text-xs text-[#5B6475] leading-relaxed break-words">
                      {data.metadata.metaDescription || (
                        <span className="text-[#EF5B5B] italic">Missing meta description</span>
                      )}
                    </p>
                  </div>

                  {/* Canonical & Robots */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="soft-card-elevated p-3.5 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C95A6]">
                        Canonical URL
                      </span>
                      <p className="text-xs font-mono text-[#171A24] truncate">
                        {data.metadata.canonical || <span className="text-[#F59E0B]">Not Set</span>}
                      </p>
                    </div>
                    <div className="soft-card-elevated p-3.5 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C95A6]">
                        Robots Directive
                      </span>
                      <p className="text-xs font-mono text-[#171A24] truncate">{data.metadata.robotsMeta}</p>
                    </div>
                    <div className="soft-card-elevated p-3.5 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C95A6]">
                        HTML Lang &amp; Charset
                      </span>
                      <p className="text-xs font-mono text-[#171A24]">
                        {data.metadata.lang || 'Missing lang'} • {data.metadata.charset}
                      </p>
                    </div>
                    <div className="soft-card-elevated p-3.5 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C95A6]">
                        Favicon &amp; Touch Icon
                      </span>
                      <p className="text-xs font-mono text-[#171A24]">
                        Favicon: {data.metadata.hasFavicon ? 'Yes' : 'No'} • Touch:{' '}
                        {data.metadata.hasAppleTouchIcon ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Top Extracted Keywords & Density */}
              <div className="soft-bento-card p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#6355E8]" />
                    <span>Top Extracted Keywords &amp; Density</span>
                  </h4>
                  <span className="text-xs font-mono text-[#6B7280]">
                    {data.contentMetrics.wordCount} words in initial HTML
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7280] bg-[#F4F6FA] border border-slate-900/[0.06] rounded-xl px-3 py-2">
                  Note: Counts and headings are measured from the page&apos;s HTML as served by the server, before JavaScript runs. Interactive sites built with React/Next.js may show more text and headings in a real browser.
                </p>

                {data.contentMetrics.topKeywords.length > 0 ? (
                  <div className="space-y-2.5">
                    {data.contentMetrics.topKeywords.map((kw, idx) => (
                      <div
                        key={kw.word}
                        className="soft-card-elevated p-3 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-[#6355E8]/10 text-[#6355E8] text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-semibold text-[#171A24]">{kw.word}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-[#5B6475] font-mono">{kw.count} occurrences</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E9ECF1] text-[#171A24] text-xs font-mono font-bold">
                            {kw.density}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="soft-card-elevated p-8 text-center text-xs text-[#8C95A6]">
                    Insufficient body copy detected to compute keyword frequency.
                  </div>
                )}

                {/* Quick Content Stats */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="soft-card-elevated p-3 text-center">
                    <div className="text-lg font-display font-bold text-[#171A24]">
                      {data.contentMetrics.wordCount}
                    </div>
                    <div className="text-[11px] text-[#8C95A6]">Words</div>
                  </div>
                  <div className="soft-card-elevated p-3 text-center">
                    <div className="text-lg font-display font-bold text-[#171A24]">
                      {data.contentMetrics.textToHtmlRatio}%
                    </div>
                    <div className="text-[11px] text-[#8C95A6]">Text-to-HTML</div>
                  </div>
                  <div className="soft-card-elevated p-3 text-center">
                    <div className="text-lg font-display font-bold text-[#171A24]">
                      ~{data.contentMetrics.estimatedReadingTimeMin}m
                    </div>
                    <div className="text-[11px] text-[#8C95A6]">Read Time</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GOOGLE SERP & SOCIAL CARD SIMULATOR */}
          {activeTab === 'serp' && (
            <div className="space-y-6">
              {/* Google SERP Preview Simulator */}
              <div className="soft-bento-card p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                      <Eye className="w-4 h-4 text-[#6355E8]" />
                      <span>Search Result Preview (Simulator)</span>
                    </h4>
                    <p className="text-xs text-[#5B6475]">
                      Simulated preview of how your title and description may look in search results. Search engines may rewrite or shorten snippets.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#E9ECF1] p-1.5 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setSerpDevice('desktop')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        serpDevice === 'desktop'
                          ? 'bg-white text-[#171A24] shadow-sm'
                          : 'text-[#5B6475] hover:text-[#171A24]'
                      }`}
                    >
                      Desktop View
                    </button>
                    <button
                      type="button"
                      onClick={() => setSerpDevice('mobile')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        serpDevice === 'mobile'
                          ? 'bg-white text-[#171A24] shadow-sm'
                          : 'text-[#5B6475] hover:text-[#171A24]'
                      }`}
                    >
                      Mobile View
                    </button>
                  </div>
                </div>

                {/* Simulated Google Result Card */}
                <div
                  className={`soft-card-elevated p-6 ${
                    serpDevice === 'mobile' ? 'max-w-sm mx-auto' : 'max-w-2xl'
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-7 h-7 rounded-full bg-[#E9ECF1] flex items-center justify-center overflow-hidden border border-slate-900/[0.06]">
                      <Globe className="w-4 h-4 text-[#5B6475]" />
                    </div>
                    <div className="leading-tight">
                      <div className="text-xs font-medium text-[#202124]">
                        {data.socialAndSchema.ogSiteName || data.hostname}
                      </div>
                      <div className="text-[11px] text-[#4d5156] truncate max-w-[260px] sm:max-w-md">
                        {data.serpPreview.displayUrl}
                      </div>
                    </div>
                  </div>
                  <h5 className="text-[#1a0dab] text-lg sm:text-xl font-normal hover:underline cursor-pointer leading-snug mb-1">
                    {data.serpPreview.title.slice(0, 62)}
                    {data.serpPreview.title.length > 62 ? '...' : ''}
                  </h5>
                  <p className="text-xs sm:text-sm text-[#4d5156] leading-relaxed">
                    {data.serpPreview.description.slice(0, 158)}
                    {data.serpPreview.description.length > 158 ? '...' : ''}
                  </p>
                </div>
              </div>

              {/* OpenGraph & Twitter Card Social Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="soft-bento-card p-6 space-y-4">
                  <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#6355E8]" />
                    <span>OpenGraph Card (LinkedIn / WhatsApp / Meta)</span>
                  </h4>
                  <div className="rounded-2xl border border-slate-900/[0.06] overflow-hidden bg-white shadow-sm">
                    <div className="h-44 bg-[#E9ECF1] flex items-center justify-center overflow-hidden relative">
                      {data.socialAndSchema.ogImage ? (
                        <img
                          src={data.socialAndSchema.ogImage}
                          alt="OpenGraph Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="text-xs text-[#8C95A6] flex flex-col items-center gap-1">
                          <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
                          <span>No og:image tag detected</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="text-[11px] font-mono uppercase text-[#8C95A6]">{data.hostname}</div>
                      <div className="font-display font-bold text-sm text-[#171A24] line-clamp-1">
                        {data.socialAndSchema.ogTitle || data.metadata.title || 'Untitled Page'}
                      </div>
                      <div className="text-xs text-[#5B6475] line-clamp-2">
                        {data.socialAndSchema.ogDescription ||
                          data.metadata.metaDescription ||
                          'No OpenGraph description provided.'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social Tag Inspection Table */}
                <div className="soft-bento-card p-6 space-y-4">
                  <h4 className="font-display font-bold text-base text-[#171A24]">
                    Social Meta Tags Breakdown
                  </h4>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { label: 'og:title', val: data.socialAndSchema.ogTitle },
                      { label: 'og:description', val: data.socialAndSchema.ogDescription },
                      { label: 'og:image', val: data.socialAndSchema.ogImage },
                      { label: 'og:type', val: data.socialAndSchema.ogType },
                      { label: 'twitter:card', val: data.socialAndSchema.twitterCard },
                      { label: 'twitter:title', val: data.socialAndSchema.twitterTitle },
                      { label: 'twitter:image', val: data.socialAndSchema.twitterImage },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="soft-card-elevated p-3 flex items-center justify-between gap-4"
                      >
                        <span className="font-mono font-bold text-[#6355E8] shrink-0">{row.label}</span>
                        <span className="text-[#171A24] truncate text-right font-mono">
                          {row.val || <span className="text-[#EF5B5B] italic">Missing</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HEADING TREE & CONTENT */}
          {activeTab === 'headings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Heading Distribution & Texts */}
              <div className="soft-bento-card p-6 space-y-5">
                <h4 className="font-display font-bold text-base text-[#171A24]">
                  Heading Hierarchy (H1 – H6)
                </h4>

                <div className="grid grid-cols-6 gap-2.5">
                  {[
                    { tag: 'H1', count: data.headings.h1Count },
                    { tag: 'H2', count: data.headings.h2Count },
                    { tag: 'H3', count: data.headings.h3Count },
                    { tag: 'H4', count: data.headings.h4Count },
                    { tag: 'H5', count: data.headings.h5Count },
                    { tag: 'H6', count: data.headings.h6Count },
                  ].map((h) => (
                    <div
                      key={h.tag}
                      className="soft-card-elevated p-3 text-center"
                    >
                      <div className="text-xs font-mono font-bold text-[#6355E8]">{h.tag}</div>
                      <div className="text-lg font-display font-bold text-[#171A24] mt-0.5">{h.count}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5B6475]">
                    Detected H1 Headings ({data.headings.h1Count})
                  </div>
                  {data.headings.h1Texts.length > 0 ? (
                    data.headings.h1Texts.map((txt, idx) => (
                      <div
                        key={idx}
                        className="soft-card-elevated p-3 text-xs font-semibold text-[#171A24] flex items-start gap-2"
                      >
                        <span className="px-2 py-0.5 rounded-md bg-[#6355E8] text-white font-mono text-[10px] font-bold">
                          H1
                        </span>
                        <span>{txt}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 rounded-xl bg-[#EF5B5B]/10 border border-[#EF5B5B]/25 text-xs text-[#DC2626] font-medium">
                      No H1 heading found on this page. Every page should have one primary H1 tag.
                    </div>
                  )}

                  <div className="text-xs font-bold uppercase tracking-wider text-[#5B6475] pt-2">
                    Detected H2 Subheadings (Top {data.headings.h2Texts.length})
                  </div>
                  {data.headings.h2Texts.length > 0 ? (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {data.headings.h2Texts.map((txt, idx) => (
                        <div
                          key={idx}
                          className="soft-card-elevated p-2.5 text-xs text-[#171A24] flex items-start gap-2"
                        >
                          <span className="px-2 py-0.5 rounded-md bg-[#E9ECF1] text-[#6355E8] font-mono text-[10px] font-bold">
                            H2
                          </span>
                          <span>{txt}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-[#8C95A6] italic">No H2 headings detected.</div>
                  )}
                </div>
              </div>

              {/* Links & Image Alt Accessibility */}
              <div className="soft-bento-card p-6 space-y-5">
                <h4 className="font-display font-bold text-base text-[#171A24]">
                  Link Architecture &amp; Visual Media Signals
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div className="soft-card-elevated p-4">
                    <div className="text-2xl font-display font-bold text-[#171A24]">
                      {data.linksAndMedia.internalLinksCount}
                    </div>
                    <div className="text-xs text-[#5B6475] mt-0.5">Internal Links</div>
                  </div>
                  <div className="soft-card-elevated p-4">
                    <div className="text-2xl font-display font-bold text-[#171A24]">
                      {data.linksAndMedia.externalLinksCount}
                    </div>
                    <div className="text-xs text-[#5B6475] mt-0.5">External Outbound Links</div>
                  </div>
                  <div className="soft-card-elevated p-4">
                    <div className="text-2xl font-display font-bold text-[#171A24]">
                      {data.linksAndMedia.totalImages}
                    </div>
                    <div className="text-xs text-[#5B6475] mt-0.5">Total Visual Assets (IMG/SVG)</div>
                  </div>
                  <div className="soft-card-elevated p-4">
                    <div
                      className={`text-2xl font-display font-bold ${
                        data.linksAndMedia.imagesWithoutAlt === 0 ? 'text-[#10B981]' : 'text-[#EF5B5B]'
                      }`}
                    >
                      {data.linksAndMedia.imagesWithoutAlt}
                    </div>
                    <div className="text-xs text-[#5B6475] mt-0.5">Images Missing Alt Text</div>
                  </div>
                </div>

                <div className="soft-card-elevated p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#5B6475]">Lazy-Loaded Images:</span>
                    <span className="font-mono font-bold text-[#171A24]">
                      {data.linksAndMedia.lazyImagesCount} / {data.linksAndMedia.totalImages}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6475]">Next-Gen Format (WebP / AVIF / SVG):</span>
                    <span className="font-mono font-bold text-[#171A24]">
                      {data.linksAndMedia.nextGenImagesCount} / {data.linksAndMedia.totalImages}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6475]">Nofollow Links Count:</span>
                    <span className="font-mono font-bold text-[#171A24]">
                      {data.linksAndMedia.nofollowLinksCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CRAWLABILITY & SCHEMA.ORG */}
          {activeTab === 'technical' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="soft-bento-card p-6 space-y-4">
                <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#6355E8]" />
                  <span>Technical Crawlability &amp; Server Signals</span>
                </h4>

                <div className="space-y-2.5 text-xs">
                  {[
                    {
                      label: 'HTTPS SSL Encryption',
                      status: data.technicalSignals.isHttps,
                      val: data.technicalSignals.isHttps ? 'Active (Secure)' : 'Insecure HTTP',
                    },
                    {
                      label: 'robots.txt File',
                      status: data.technicalSignals.hasRobotsTxt,
                      val: data.technicalSignals.hasRobotsTxt ? `Found (${data.technicalSignals.robotsUrl || '/robots.txt'})` : 'Not found (HTTP 404/unreachable)',
                    },
                    {
                      label: 'XML Sitemap',
                      status: data.technicalSignals.hasSitemapXml,
                      val: data.technicalSignals.hasSitemapXml ? `Found (${data.technicalSignals.sitemapUrl || '/sitemap.xml'})` : 'Not found at /sitemap.xml',
                    },
                    {
                      label: 'HSTS Security Header',
                      status: data.technicalSignals.hasHsts,
                      val: data.technicalSignals.hasHsts ? 'Enabled' : 'Not Set',
                    },
                    {
                      label: 'Language Alternates (hreflang)',
                      status: data.technicalSignals.hasHreflang,
                      val: data.technicalSignals.hasHreflang
                        ? (data.technicalSignals.hreflangLanguages && data.technicalSignals.hreflangLanguages.length > 0
                            ? data.technicalSignals.hreflangLanguages.join(', ')
                            : 'Present')
                        : 'None found',
                    },
                    {
                      label: 'HTTP Compression',
                      status: data.technicalSignals.compression !== 'Not compressed' && data.technicalSignals.compression !== 'none',
                      val: data.technicalSignals.compression,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="soft-card-elevated p-3.5 flex items-center justify-between"
                    >
                      <span className="font-semibold text-[#171A24]">{item.label}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono font-bold ${
                          item.status
                            ? 'bg-[#10B981]/10 text-[#059669]'
                            : 'bg-[#F59E0B]/10 text-[#D97706]'
                        }`}
                      >
                        {item.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="soft-bento-card p-6 space-y-4">
                <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#6355E8]" />
                  <span>JSON-LD Schema.org Structured Data</span>
                </h4>

                {data.socialAndSchema.hasSchemaOrg ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/25 flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                      <div className="text-xs text-[#065F46]">
                        <span className="font-bold block">Structured Data Detected</span>
                        Your page includes valid JSON-LD Schema.org entities for rich Google &amp; AI citations.
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5B6475]">
                        Detected Schema Entities:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {data.socialAndSchema.schemaTypes.map((type, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 rounded-xl bg-white border border-slate-900/[0.06] text-xs font-mono font-bold text-[#6355E8] shadow-xs"
                          >
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                      <div className="text-xs text-[#92400E] space-y-1">
                        <span className="font-bold block text-sm">No JSON-LD Structured Data Found</span>
                        <p>
                          Adding Schema.org JSON-LD helps Google and AI answer engines (ChatGPT, Perplexity, Gemini)
                          understand your business entities, pricing, and FAQs.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: ACTIONABLE FIXES & COPYABLE CODE SNIPPETS */}
          {activeTab === 'fixes' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    {
                      id: 'all',
                      label: `All Checks (${
                        data.issues.critical.length + data.issues.warning.length + data.issues.passed.length
                      })`,
                    },
                    { id: 'critical', label: `Critical (${data.issues.critical.length})` },
                    { id: 'warning', label: `Warnings (${data.issues.warning.length})` },
                    { id: 'passed', label: `Passed (${data.issues.passed.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilterSeverity(f.id as any)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        filterSeverity === f.id
                          ? 'soft-pill-primary'
                          : 'bg-white text-[#5B6475] border border-slate-900/[0.06] hover:text-[#171A24]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Issues List */}
              <div className="space-y-3">
                {/* 1. Critical Issues */}
                {(filterSeverity === 'all' || filterSeverity === 'critical') &&
                  data.issues.critical.map((issue, idx) => {
                    const key = `crit-${idx}`;
                    const isExp = expandedIssue === key;
                    return (
                      <div
                        key={key}
                        className="soft-card-elevated border-l-4 border-l-[#EF5B5B] p-5 space-y-3"
                      >
                        <div
                          className="flex items-start justify-between gap-4 cursor-pointer"
                          onClick={() => setExpandedIssue(isExp ? null : key)}
                        >
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-[#EF5B5B] shrink-0 mt-0.5" />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-[#EF5B5B]/10 text-[#DC2626]">
                                  Critical Blocker
                                </span>
                                <h5 className="font-display font-bold text-[#171A24] text-sm">{issue.title}</h5>
                              </div>
                              <p className="text-xs text-[#5B6475] mt-1">{issue.description}</p>
                            </div>
                          </div>
                          <button type="button" className="text-[#8C95A6] p-1">
                            {isExp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>

                        <AnimatePresence>
                          {isExp && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.2 }}
                              className="pt-3 border-t border-slate-900/[0.06] space-y-3"
                            >
                              <div className="p-3.5 bg-[#EF5B5B]/10 rounded-xl text-xs text-[#991B1B]">
                                <span className="font-bold block mb-0.5">Recommended Remediation:</span>
                                {issue.recommendation}
                              </div>

                              {issue.fixCode && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between text-xs text-[#8C95A6]">
                                    <span className="font-mono text-[11px]">Copyable Implementation Snippet:</span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyCode(issue.fixCode!, key)}
                                      className="text-xs text-[#6355E8] hover:underline flex items-center gap-1 cursor-pointer font-bold"
                                    >
                                      {copiedCode === key ? (
                                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                      <span>{copiedCode === key ? 'Copied Snippet!' : 'Copy Code'}</span>
                                    </button>
                                  </div>
                                  <pre className="p-3.5 bg-[#171A24] text-[#F8FAFC] rounded-xl text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                                    {issue.fixCode}
                                  </pre>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}

                {/* 2. Warnings */}
                {(filterSeverity === 'all' || filterSeverity === 'warning') &&
                  data.issues.warning.map((issue, idx) => {
                    const key = `warn-${idx}`;
                    const isExp = expandedIssue === key;
                    return (
                      <div
                        key={key}
                        className="soft-card-elevated border-l-4 border-l-[#F59E0B] p-5 space-y-3"
                      >
                        <div
                          className="flex items-start justify-between gap-4 cursor-pointer"
                          onClick={() => setExpandedIssue(isExp ? null : key)}
                        >
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-[#F59E0B]/10 text-[#D97706]">
                                  Optimization Warning
                                </span>
                                <h5 className="font-display font-bold text-[#171A24] text-sm">{issue.title}</h5>
                              </div>
                              <p className="text-xs text-[#5B6475] mt-1">{issue.description}</p>
                            </div>
                          </div>
                          <button type="button" className="text-[#8C95A6] p-1">
                            {isExp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>

                        <AnimatePresence>
                          {isExp && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.2 }}
                              className="pt-3 border-t border-slate-900/[0.06] space-y-3"
                            >
                              <div className="p-3.5 bg-[#F59E0B]/10 rounded-xl text-xs text-[#92400E]">
                                <span className="font-bold block mb-0.5">Recommended Remediation:</span>
                                {issue.recommendation}
                              </div>

                              {issue.fixCode && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between text-xs text-[#8C95A6]">
                                    <span className="font-mono text-[11px]">Copyable Code Snippet:</span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyCode(issue.fixCode!, key)}
                                      className="text-xs text-[#6355E8] hover:underline flex items-center gap-1 cursor-pointer font-bold"
                                    >
                                      {copiedCode === key ? (
                                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                      <span>{copiedCode === key ? 'Copied Snippet!' : 'Copy Code'}</span>
                                    </button>
                                  </div>
                                  <pre className="p-3.5 bg-[#171A24] text-[#F8FAFC] rounded-xl text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                                    {issue.fixCode}
                                  </pre>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}

                {/* 3. Passed Checks */}
                {(filterSeverity === 'all' || filterSeverity === 'passed') &&
                  data.issues.passed.map((issue, idx) => (
                    <div
                      key={`pass-${idx}`}
                      className="soft-card-elevated border-l-4 border-l-[#10B981] p-4 sm:p-5 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-[#10B981]/10 text-[#059669]">
                            Passed
                          </span>
                          <h5 className="font-display font-bold text-[#171A24] text-sm">{issue.title}</h5>
                        </div>
                        <p className="text-xs text-[#5B6475] mt-0.5">{issue.description}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Bottom Conversion CTA: Fix This With SamaXon */}
          <div className="soft-bento-card p-8 sm:p-10 relative overflow-hidden">
            <div className="max-w-3xl space-y-4 relative z-10">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white text-[#6355E8] text-xs font-mono font-bold uppercase tracking-widest border border-slate-900/[0.06]">
                <Wrench className="w-3.5 h-3.5" />
                <span>Fix This With SamaXon • 48-Hour Resolution</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#171A24]">
                Need {(() => { const total = data.issues.critical.length + data.issues.warning.length; return total === 1 ? 'this 1 SEO issue' : `these ${total} SEO issues`; })()} resolved on{' '}
                {data.hostname}?
              </h3>
              <p className="text-[#5B6475] text-sm sm:text-base leading-relaxed">
                Our engineering team delivers complete technical SEO remediation, JSON-LD rich snippet schema
                integration, meta tag overhauls, and Core Web Vitals optimization within 48 hours.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleRequestFixPlan()}
                  className="soft-pill-primary px-7 py-3.5 font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <span>Request Fix &amp; 48h Action Plan →</span>
                </button>
                <a
                  id="seo-audit-whatsapp-cta"
                  href={getWhatsAppInquiryUrl(
                    `Hi SamaXon, I completed an SEO audit on ${data.hostname} (Score: ${data.scores.overall}/100). Please share your 48-hour fix proposal.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="soft-pill-secondary px-6 py-3.5 font-bold text-sm flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#10B981]" />
                  <span>Discuss via WhatsApp</span>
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
