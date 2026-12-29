'use client';

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  Globe,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Smartphone,
  Monitor,
  Download,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  ArrowUpRight,
  Gauge,
  Wrench,
  ArrowRight,
  Info,
} from 'lucide-react';
import { trackToolUsage } from '../../utils/analytics';
import { getWhatsAppInquiryUrl } from '../../config/siteConfig';
import { useAnimatedCounter } from '../../utils/motion';
import RollingNumber from '../ui/RollingNumber';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

interface PsiMetric {
  key: string;
  label: string;
  displayValue: string;
  numericValue: number | null;
  score: number | null;
  rating: 'good' | 'needs-improvement' | 'poor' | 'unknown';
  source: 'lab' | 'field';
  target: string;
}

interface PsiOpportunity {
  id: string;
  title: string;
  description: string;
  displayValue: string;
  score: number | null;
  savingsMs: number | null;
  savingsBytes: number | null;
  severity: 'high' | 'medium' | 'passed';
}

interface PsiStrategyResult {
  strategy: 'mobile' | 'desktop';
  fetchedAt: string;
  finalUrl: string;
  scores: {
    performance: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    seo: number | null;
  };
  fieldDataAvailable: boolean;
  fieldOverallCategory: string | null;
  fieldMetrics: PsiMetric[];
  labMetrics: PsiMetric[];
  opportunities: PsiOpportunity[];
  passedAuditsCount: number;
  totalBytes: number | null;
  domNodes: number | null;
}

interface SpeedTestReport {
  source: 'samaxon-speed-test' | string;
  url: string;
  finalUrl: string;
  hostname: string;
  timestamp: string;
  mobile: PsiStrategyResult | null;
  desktop: PsiStrategyResult | null;
  partialWarnings?: string[];
}

function formatBytes(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function getScoreTone(score: number | null) {
  if (score === null) return { color: '#94A3B8', text: 'text-[#64748B]', bg: 'bg-[#F1F5F9] border-slate-200', label: 'N/A' };
  if (score >= 90) return { color: '#10B981', text: 'text-[#059669]', bg: 'bg-[#10B981]/10 border-[#10B981]/25', label: 'Good' };
  if (score >= 50) return { color: '#F59E0B', text: 'text-[#D97706]', bg: 'bg-[#F59E0B]/10 border-[#F59E0B]/25', label: 'Needs work' };
  return { color: '#EF5B5B', text: 'text-[#DC2626]', bg: 'bg-[#EF5B5B]/10 border-[#EF5B5B]/25', label: 'Poor' };
}

function getRatingDot(rating: PsiMetric['rating']) {
  if (rating === 'good') return 'bg-[#10B981]';
  if (rating === 'needs-improvement') return 'bg-[#F59E0B]';
  if (rating === 'poor') return 'bg-[#EF5B5B]';
  return 'bg-[#CBD5E1]';
}

function getRatingLabel(rating: PsiMetric['rating']) {
  if (rating === 'good') return { text: 'Good', cls: 'bg-[#10B981]/10 text-[#059669]' };
  if (rating === 'needs-improvement') return { text: 'Needs improvement', cls: 'bg-[#F59E0B]/10 text-[#D97706]' };
  if (rating === 'poor') return { text: 'Poor', cls: 'bg-[#EF5B5B]/10 text-[#DC2626]' };
  return { text: 'Not measured', cls: 'bg-slate-100 text-[#64748B]' };
}

function ScoreRing({
  score,
  label,
  size = 112,
}: {
  score: number | null;
  label: string;
  size?: number;
}) {
  const safeVal = score ?? 0;
  const animatedScore = useAnimatedCounter(safeVal, 900);
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset =
    score === null ? circumference : circumference - (Math.min(100, Math.max(0, animatedScore)) / 100) * circumference;
  const tone = getScoreTone(score);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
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
            stroke={tone.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-display font-bold text-[#171A24] tabular-nums leading-none">
            {score === null ? '—' : <RollingNumber value={score} animateOnMount durationMs={650} staggerMs={40} />}
          </span>
          <span className={`text-[10px] font-semibold mt-1 ${tone.text}`}>{tone.label}</span>
        </div>
      </div>
      <span className="text-xs font-bold text-[#374151] text-center">{label}</span>
    </div>
  );
}

export default function WebsiteSpeedChecker() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [targetDevice, setTargetDevice] = useState<'both' | 'mobile' | 'desktop'>('both');
  const [loading, setLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState('');
  const [data, setData] = useState<SpeedTestReport | null>(null);
  const [activeStrategy, setActiveStrategy] = useState<'mobile' | 'desktop'>('mobile');
  const [copiedSummary, setCopiedSummary] = useState(false);

  React.useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  const handleSpeedTest = async (e?: React.FormEvent, targetOverride?: string) => {
    if (e) e.preventDefault();
    const target = (targetOverride ?? url).trim();
    if (!target) {
      setError('Please enter a website address to test (for example, example.com).');
      return;
    }
    if (/\s/.test(target) || !target.includes('.')) {
      setError('That domain/address looks wrong. Please enter a full website address like example.com.');
      return;
    }

    if (targetOverride) setUrl(targetOverride);

    setLoading(true);
    setError('');
    setData(null);

    try {
      const response = await fetch('/api/tools/speed-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target, strategy: targetDevice }),
      });

      const parsed = await safeParseJsonResponse<SpeedTestReport>(
        response,
        'We could not complete the speed check right now. Please try again in a moment.'
      );

      if (!parsed.ok || !parsed.data || (!parsed.data.mobile && !parsed.data.desktop)) {
        throw new Error(
          parsed.error ||
            'That domain/address looks wrong, or the site is not reachable. Please check the address and try again.'
        );
      }

      setData(parsed.data);
      setActiveStrategy(parsed.data.mobile ? 'mobile' : 'desktop');
      trackToolUsage('website-speed-checker');
    } catch (err: unknown) {
      setError(
        toFriendlyErrorMessage(
          err,
          'That domain/address looks wrong, or the site is not reachable. Please check the address and try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const currentResult = data ? (activeStrategy === 'mobile' ? data.mobile : data.desktop) : null;

  const handleRequestFixPlan = (preselectedTitle?: string) => {
    if (!data || !currentResult) return;
    const topIssues = currentResult.opportunities.slice(0, 8).map((opp) => ({
      category: 'performance',
      severity: opp.severity === 'high' ? 'critical' : 'warning',
      title: opp.title,
      description: opp.description,
      recommendation: opp.displayValue || 'Optimize this area to improve load speed.',
    }));
    navigate('/audit-fix-request', {
      state: {
        report: data,
        url: data.finalUrl,
        score: currentResult.scores.performance ?? 0,
        device: activeStrategy === 'mobile' ? 'Mobile' : 'Desktop',
        topIssues,
        preselectedIssue: preselectedTitle,
      },
    });
  };

  const handleCopyReport = () => {
    if (!data || !currentResult) return;
    const deviceLabel = activeStrategy === 'mobile' ? 'Mobile' : 'Desktop';
    const lines = [
      `SamaXon Website Speed Report — ${data.hostname} (${deviceLabel})`,
      `URL: ${data.finalUrl}`,
      `Performance: ${currentResult.scores.performance ?? 'N/A'}/100`,
      `Accessibility: ${currentResult.scores.accessibility ?? 'N/A'}/100`,
      `Best Practices: ${currentResult.scores.bestPractices ?? 'N/A'}/100`,
      `SEO: ${currentResult.scores.seo ?? 'N/A'}/100`,
      '',
      'Lab Test Metrics:',
      ...currentResult.labMetrics.map((m) => `- ${m.label}: ${m.displayValue} (${getRatingLabel(m.rating).text})`),
    ];
    if (currentResult.fieldMetrics.length > 0) {
      lines.push('', 'Real-User Field Metrics (28-day):');
      currentResult.fieldMetrics.forEach((m) => lines.push(`- ${m.label}: ${m.displayValue} (${getRatingLabel(m.rating).text})`));
    }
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
    a.download = `samaxon-speed-report-${data.hostname}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(dlUrl);
  };

  return (
    <div className="space-y-8 text-[#171A24]" id="speed-checker-tool-container">
      {/* Search Header */}
      <div className="soft-bento-card p-6 sm:p-10">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#5146D6] text-[11px] font-semibold border border-slate-900/[0.06] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]">
            <Gauge className="w-3.5 h-3.5 text-[#5146D6]" />
            <span>Live Browser Speed Measurement</span>
          </div>
          <p className="text-[#5B6475] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Test any public website with measured mobile and desktop scores, loading timings, and practical speed improvement opportunities.
          </p>

          <form onSubmit={(e) => handleSpeedTest(e)} noValidate className="pt-3 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <Globe className="w-5 h-5 text-[#5146D6] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="speed-checker-url-input"
                  type="text"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. https://yourdomain.com"
                  aria-label="Website URL to test"
                  className="soft-input w-full pl-12 pr-4 py-4 text-sm sm:text-base font-medium placeholder:text-[#9AA3B5]"
                />
              </div>
              <button
                id="speed-checker-submit-btn"
                type="submit"
                disabled={loading}
                className="soft-pill-primary px-8 py-4 font-bold text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shrink-0"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Testing...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Run Speed Test</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="text-xs font-semibold text-[#5B6475]">Test device:</span>
              {(
                [
                  { id: 'both', label: 'Both (Mobile + Desktop)' },
                  { id: 'mobile', label: 'Mobile only' },
                  { id: 'desktop', label: 'Desktop only' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetDevice(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    targetDevice === opt.id
                      ? 'bg-[#171A24] text-white border-[#171A24]'
                      : 'bg-white text-[#4B5565] border-slate-900/[0.08] hover:border-[#5146D6]/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </form>

          <p className="text-xs text-[#6B7280] pt-1">
            We send the web address to our server to run a live speed measurement; we do not save your test results on our server.
          </p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="soft-bento-card p-8 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white border border-slate-900/[0.06] shadow-xs flex items-center justify-center mx-auto">
            <RefreshCw className="w-7 h-7 text-[#5146D6] animate-spin" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-display font-bold text-[#171A24]">
              Running live speed test ({targetDevice === 'both' ? 'mobile and desktop' : targetDevice})...
            </h3>
            <p className="text-xs text-[#5B6475]">
              {elapsedSec}s elapsed • Loading and measuring the live page usually takes 10 to 35 seconds.
            </p>
          </div>
        </div>
      )}

      {/* Error State — Honest, plain language, retry button, NO fake numbers */}
      {error && !loading && (
        <div className="soft-card-elevated border border-[#EF5B5B]/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#171A24]">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#EF5B5B]/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#EF5B5B]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-sm text-[#171A24]">
                We couldn&apos;t open that website
              </h3>
              <p className="text-xs text-[#5B6475] leading-relaxed">{error}</p>
            </div>
          </div>
          {url.trim() && (
            <button
              type="button"
              onClick={() => handleSpeedTest(undefined, url)}
              className="soft-pill-secondary px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      )}

      {/* Real Google PageSpeed Insights Results */}
      {data && currentResult && !loading && (
        <div className="space-y-6">
          {/* Partial warning if only one device returned */}
          {data.partialWarnings && data.partialWarnings.length > 0 && (
            <div className="px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{data.partialWarnings.join(' ')}</span>
            </div>
          )}

          {/* Device Switcher & Header */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-900/[0.06]">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#171A24] font-semibold border border-slate-900/[0.06]">
                    Measured live by SamaXon&apos;s speed test
                  </span>
                  {currentResult.totalBytes !== null && (
                    <span className="px-3 py-1 rounded-full bg-white text-[#5B6475] font-medium border border-slate-900/[0.06]">
                      {activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'} page size: {formatBytes(currentResult.totalBytes)}
                    </span>
                  )}
                  {currentResult.domNodes !== null && (
                    <span className="px-3 py-1 rounded-full bg-white text-[#5B6475] font-medium border border-slate-900/[0.06]">
                      {currentResult.domNodes.toLocaleString()} {activeStrategy === 'mobile' ? 'mobile' : 'desktop'} page elements
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-display font-bold text-[#171A24] flex items-center gap-2 break-all">
                  <span>{data.hostname}</span>
                  <a
                    href={data.finalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open tested website in new tab"
                    className="text-[#8C95A6] hover:text-[#5146D6] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="inline-flex p-1 rounded-full bg-[#E9ECF1] border border-slate-900/[0.05]">
                  <button
                    type="button"
                    disabled={!data.mobile}
                    onClick={() => setActiveStrategy('mobile')}
                    className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                      activeStrategy === 'mobile'
                        ? 'bg-white text-[#171A24] shadow-xs'
                        : 'text-[#5B6475] hover:text-[#171A24]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile {data.mobile?.scores.performance !== null && data.mobile ? `(${data.mobile.scores.performance})` : ''}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!data.desktop}
                    onClick={() => setActiveStrategy('desktop')}
                    className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                      activeStrategy === 'desktop'
                        ? 'bg-white text-[#171A24] shadow-xs'
                        : 'text-[#5B6475] hover:text-[#171A24]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop {data.desktop?.scores.performance !== null && data.desktop ? `(${data.desktop.scores.performance})` : ''}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="soft-pill-secondary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5 text-[#5146D6]" />}
                  <span>{copiedSummary ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="soft-pill-secondary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#5146D6]" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            {/* 4 Google Category Scores */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 justify-items-center py-2">
              <ScoreRing score={currentResult.scores.performance} label="Performance" />
              <ScoreRing score={currentResult.scores.accessibility} label="Accessibility" />
              <ScoreRing score={currentResult.scores.bestPractices} label="Best Practices" />
              <ScoreRing score={currentResult.scores.seo} label="SEO" />
            </div>
          </div>

          {/* Real-User Field Data (CrUX) when available */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-lg text-[#171A24]">
                  Real-User Core Web Vitals ({activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'})
                </h3>
                <p className="text-xs text-[#5B6475]">
                  Measured from real Chrome visitors over the last 28 days when enough traffic data exists.
                </p>
              </div>
              {currentResult.fieldOverallCategory && (
                <span className="px-3 py-1 rounded-full bg-white text-xs font-semibold text-[#171A24] border border-slate-900/[0.06]">
                  Overall: {currentResult.fieldOverallCategory.replace('_', ' ')}
                </span>
              )}
            </div>

            {currentResult.fieldDataAvailable ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {currentResult.fieldMetrics.map((m) => {
                  const ratingInfo = getRatingLabel(m.rating);
                  return (
                    <div key={m.key} className="soft-card-elevated p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#5B6475]">{m.label}</span>
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${getRatingDot(m.rating)}`} aria-hidden="true" />
                      </div>
                      <div className="text-2xl font-display font-bold text-[#171A24]">{m.displayValue}</div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ratingInfo.cls}`}>{ratingInfo.text}</span>
                        <span className="text-[11px] text-[#6B7280]">{m.target}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="soft-card-elevated p-4 text-xs text-[#5B6475] flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#5146D6] shrink-0 mt-0.5" />
                <span>
                  There is not yet enough real-user traffic data for this URL on {activeStrategy === 'mobile' ? 'mobile' : 'desktop'}. See the lab test timings below for measurements from our test browser.
                </span>
              </div>
            )}
          </div>

          {/* Lab Metrics */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-4">
            <div>
              <h3 className="font-display font-bold text-lg text-[#171A24]">
                Lab Performance Metrics ({activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'})
              </h3>
              <p className="text-xs text-[#5B6475]">
                Measured live during this test run. Timings can differ slightly from a raw HTML check because this test loads scripts, images, and fonts inside a real test browser.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentResult.labMetrics.map((m) => {
                const ratingInfo = getRatingLabel(m.rating);
                return (
                  <div key={m.key} className="soft-card-elevated p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5B6475]">{m.label}</span>
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${getRatingDot(m.rating)}`} aria-hidden="true" />
                    </div>
                    <div className="text-2xl font-display font-bold text-[#171A24]">{m.displayValue}</div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ratingInfo.cls}`}>{ratingInfo.text}</span>
                      <span className="text-[11px] text-[#6B7280]">{m.target}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Speed Improvement Opportunities */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-lg text-[#171A24]">
                  Top Speed Improvement Opportunities
                </h3>
                <p className="text-xs text-[#5B6475]">
                  {currentResult.passedAuditsCount} speed &amp; quality checks passed on {activeStrategy === 'mobile' ? 'mobile' : 'desktop'}. Showing {currentResult.opportunities.length} actionable {currentResult.opportunities.length === 1 ? 'opportunity' : 'opportunities'} below (smaller informational items are hidden).
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRequestFixPlan()}
                className="soft-pill-primary px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Request Speed Fix</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {currentResult.opportunities.length === 0 ? (
              <div className="soft-card-elevated p-5 flex items-center gap-3 text-sm text-[#065F46]">
                <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                <span>No major speed issues were flagged on {activeStrategy === 'mobile' ? 'mobile' : 'desktop'}.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {currentResult.opportunities.map((opp) => (
                  <div
                    key={opp.id}
                    className={`soft-card-elevated p-5 border-l-4 ${
                      opp.severity === 'high' ? 'border-l-[#EF5B5B]' : 'border-l-[#F59E0B]'
                    } space-y-1.5`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display font-bold text-sm text-[#171A24]">{opp.title}</h4>
                      <div className="flex items-center gap-2">
                        {opp.displayValue && (
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              opp.severity === 'high'
                                ? 'bg-[#EF5B5B]/10 text-[#DC2626]'
                                : 'bg-[#F59E0B]/10 text-[#D97706]'
                            }`}
                          >
                            {opp.displayValue}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRequestFixPlan(opp.title)}
                          className="text-xs font-bold text-[#5146D6] hover:underline cursor-pointer"
                        >
                          Fix this
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#5B6475] leading-relaxed">{opp.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="soft-bento-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-display font-bold text-[#171A24]">
                Need help improving these speed scores?
              </h3>
              <p className="text-xs sm:text-sm text-[#5B6475]">
                Share this report with us and we will outline practical fixes for your site.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={getWhatsAppInquiryUrl(
                  `Hi SamaXon, I checked ${data.hostname} with the Website Speed Checker (${activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'} score: ${currentResult.scores.performance ?? 'N/A'}/100). Can you help improve its speed?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="soft-pill-secondary px-5 py-3 font-bold text-xs inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#10B981]" />
                <span>WhatsApp Us</span>
                <ArrowUpRight className="w-4 h-4 text-[#5146D6]" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
