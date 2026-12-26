import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  Globe,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Server,
  Clock,
  FileCode,
  Layers,
  Image as ImageIcon,
  Shield,
  Download,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  ArrowUpRight,
  Gauge,
  Cpu,
  Activity,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import { trackToolUsage } from '../../utils/analytics';
import { getWhatsAppInquiryUrl } from '../../config/siteConfig';
import { useAnimatedCounter } from '../../utils/motion';
import RollingNumber from '../ui/RollingNumber';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

interface SpeedRecommendation {
  severity: 'high' | 'medium' | 'passed';
  title: string;
  impact: string;
  description: string;
  fix: string;
}

interface SpeedCheckReport {
  url: string;
  finalUrl: string;
  hostname: string;
  statusCode: number;
  timestamp: string;
  performanceScore: number;
  grade: string;
  verdict: string;
  timings: {
    ttfbMs: number;
    contentDownloadMs: number;
    totalLoadMs: number;
    estimatedFcpMs: number;
    estimatedLcpMs: number;
    estimatedDomInteractiveMs: number;
  };
  payload: {
    htmlSizeKb: number;
    compression: string;
    cacheControl: string;
    server: string;
    totalRequestsEstimate: number;
    domElementsCount: number;
  };
  resources: {
    totalScripts: number;
    externalScripts: number;
    inlineScripts: number;
    renderBlockingScripts: number;
    asyncOrDeferScripts: number;
    totalStylesheets: number;
    inlineStyleBlocks: number;
    totalImages: number;
    lazyImages: number;
    nextGenImages: number;
    imagesMissingDimensions: number;
    totalFonts: number;
    preconnectCount: number;
    preloadCount: number;
    iframesCount: number;
  };
  recommendations: SpeedRecommendation[];
}

function SpeedScoreRing({
  score,
  grade,
  size = 132,
}: {
  score: number;
  grade: string;
  size?: number;
}) {
  const animatedScore = useAnimatedCounter(score, 1100);
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, animatedScore)) / 100) * circumference;
  const color = score >= 85 ? '#10B981' : score >= 65 ? '#F59E0B' : '#EF5B5B';

  return (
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
          Est. Grade {grade}
        </span>
      </div>
    </div>
  );
}

export default function WebsiteSpeedChecker() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [error, setError] = useState('');
  const [data, setData] = useState<SpeedCheckReport | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const scanSteps = [
    'Initiating TCP/TLS handshake & measuring Time to First Byte (TTFB)...',
    'Streaming HTML document payload & checking Brotli/Gzip compression...',
    'Auditing render-blocking JS/CSS in document <head>...',
    'Scanning DOM node complexity, visual assets (IMG/SVG) & CLS dimensions...',
    'Calculating Core Web Vitals (FCP, LCP) & speed bottleneck report...',
  ];

  const handleSpeedTest = async (e: React.FormEvent, targetOverride?: string) => {
    if (e) e.preventDefault();
    const target = (targetOverride ?? url).trim();
    if (!target) return;

    if (targetOverride) setUrl(targetOverride);

    setLoading(true);
    setError('');
    setData(null);
    setScanStep(0);

    const stepInterval = setInterval(() => {
      setScanStep((prev) => (prev < scanSteps.length - 1 ? prev + 1 : prev));
    }, 500);

    try {
      const response = await fetch('/api/tools/speed-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });

      const parsed = await safeParseJsonResponse<SpeedCheckReport>(
        response,
        'We could not complete the speed check right now. Please try again in a moment.'
      );
      clearInterval(stepInterval);

      if (!parsed.ok || !parsed.data) {
        throw new Error(parsed.error || 'We could not complete the speed check right now. Please try again in a moment.');
      }

      setData(parsed.data);
      trackToolUsage('website-speed-checker');
    } catch (err: unknown) {
      clearInterval(stepInterval);
      setError(
        toFriendlyErrorMessage(
          err,
          'Unable to test website speed right now. Please check the URL and try again in a moment.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRequestFixPlan = (preselectedTitle?: string) => {
    if (!data) return;
    const topIssues = data.recommendations
      .filter((r) => r.severity !== 'passed')
      .slice(0, 8)
      .map((r) => ({
        category: 'performance',
        severity: r.severity === 'high' ? 'critical' : 'warning',
        title: r.title,
        description: r.description,
        recommendation: r.fix,
      }));
    try {
      sessionStorage.setItem('samaxon_last_audit', JSON.stringify(data));
    } catch {
      // ignore
    }
    navigate('/audit-fix-request', {
      state: {
        report: data,
        url: data.url,
        score: data.performanceScore,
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

  const handleCopyReport = () => {
    if (!data) return;
    const lines = [
      `# SamaXon Website Speed Estimate Report — ${data.hostname}`,
      `URL: ${data.finalUrl}`,
      `Estimated Speed Score: ${data.performanceScore}/100 (Grade ${data.grade} — ${data.verdict})`,
      `Note: Score is an estimate based on server response (TTFB), HTML payload size, and page structure — not measured Google PageSpeed Insights or real-user Core Web Vitals data.`,
      ``,
      `## Timing Metrics`,
      `- Server TTFB (measured): ${data.timings.ttfbMs} ms`,
      `- Total HTML Transfer (measured): ${data.timings.totalLoadMs} ms`,
      `- Estimated First Contentful Paint (Est. FCP): ${data.timings.estimatedFcpMs} ms`,
      `- Estimated Largest Contentful Paint (Est. LCP): ${data.timings.estimatedLcpMs} ms`,
      `- Estimated DOM Interactive: ${data.timings.estimatedDomInteractiveMs} ms`,
      ``,
      `## Payload & Resource Breakdown`,
      `- HTML Weight: ${data.payload.htmlSizeKb} KB (${data.payload.compression})`,
      `- Cache-Control: ${data.payload.cacheControl}`,
      `- DOM Elements: ${data.payload.domElementsCount}`,
      `- Scripts: ${data.resources.totalScripts} (${data.resources.renderBlockingScripts} render-blocking)`,
      `- Stylesheets: ${data.resources.totalStylesheets}`,
      `- Visual Assets (IMG/SVG): ${data.resources.totalImages} (${data.resources.lazyImages} lazy, ${data.resources.nextGenImages} WebP/AVIF/SVG)`,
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
    a.download = `samaxon-speed-report-${data.hostname}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(dlUrl);
  };

  return (
    <div className="space-y-8 text-[#171A24]" id="speed-checker-tool-container">
      {/* Header Search Box */}
      <div className="soft-bento-card p-6 sm:p-10 relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#6355E8] text-[11px] font-mono font-bold uppercase tracking-widest border border-slate-900/[0.06] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]">
            <Gauge className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>Server Response &amp; Estimated Speed Checker</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-bold text-[#171A24] tracking-tight">
            Website Speed &amp; Performance Estimate
          </h2>
          <p className="text-[#5B6475] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Measure real server response time (TTFB), compression, page weight, and structure to get an estimated speed score in seconds — not a Google PageSpeed or real-user Core Web Vitals test.
          </p>

          <form onSubmit={(e) => handleSpeedTest(e)} className="pt-3 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Globe className="w-5 h-5 text-[#6355E8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="speed-checker-url-input"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Enter website URL to test speed (e.g. samaxon.site)"
                className="soft-input w-full pl-12 pr-4 py-4 text-sm sm:text-base font-medium"
                required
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
                  <span>Testing Speed...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Test Website Speed</span>
                </>
              )}
            </button>
          </form>

          {/* Sample Domain Triggers */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-[#8C95A6]">
            <span className="font-mono uppercase tracking-wider text-[10px] font-semibold">
              Benchmark Sample:
            </span>
            {['samaxon.site', 'vercel.com', 'cloudflare.com', 'linear.app'].map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => handleSpeedTest(null as any, domain)}
                className="px-3 py-1 rounded-full bg-white hover:text-[#6355E8] text-[#171A24] font-semibold border border-slate-900/[0.06] shadow-[0_2px_6px_rgba(23,26,36,0.04)] transition-all cursor-pointer"
              >
                {domain}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="soft-bento-card p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-900/[0.06] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.06)] flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8 text-[#6355E8] animate-spin" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-display font-bold text-[#171A24]">{scanSteps[scanStep]}</h3>
            <p className="text-xs text-[#5B6475]">
              Measuring live server response headers and DOM resource bottlenecks...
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
              <h4 className="font-display font-bold text-sm text-[#171A24]">Could not finish the speed check</h4>
              <p className="text-xs text-[#5B6475]">{error}</p>
            </div>
          </div>
          {url.trim() && (
            <button
              type="button"
              onClick={() => handleSpeedTest(null as any, url)}
              className="soft-pill-secondary px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      )}

      {/* Results View */}
      {data && !loading && (
        <div className="space-y-8">
          {/* Executive Performance Banner */}
          <div className="soft-bento-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-900/[0.06]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <SpeedScoreRing score={data.performanceScore} grade={data.grade} />

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${getScoreColor(
                        data.performanceScore
                      )}`}
                    >
                      {data.verdict}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-white text-[#171A24] border border-slate-900/[0.06]">
                      TTFB: {data.timings.ttfbMs} ms
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-white text-[#171A24] border border-slate-900/[0.06]">
                      {data.payload.compression}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-[#171A24] flex items-center gap-2 break-all">
                    <span>{data.hostname}</span>
                    <a
                      href={data.finalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open tested website in new tab"
                      className="text-[#8C95A6] hover:text-[#6355E8] transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </h3>
                  <p className="text-xs text-[#5B6475]">
                    HTML Payload: {data.payload.htmlSizeKb} KB • {data.payload.domElementsCount} DOM Nodes •
                    Est. {data.payload.totalRequestsEstimate} Asset Requests
                  </p>
                </div>
              </div>

              {/* Export & Fix Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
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
                  type="button"
                  onClick={handleCopyReport}
                  className="soft-pill-secondary px-4 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  {copiedSummary ? (
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#6355E8]" />
                  )}
                  <span>{copiedSummary ? 'Copied Summary!' : 'Copy Report'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="soft-pill-secondary px-4 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#6355E8]" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* Estimate Disclaimer */}
            <div className="mt-4 px-4 py-3 rounded-2xl bg-indigo-50/70 border border-indigo-200/70 text-xs text-[#434B5D] leading-relaxed">
              <strong className="text-[#171A24]">Estimated Score:</strong> This speed score and the Est. timings below are calculated from your server response time (TTFB), HTML payload size, and page structure — not measured Google PageSpeed Insights or real-user Core Web Vitals data.
            </div>

            {/* 4 Core Timing Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
              {[
                {
                  label: 'Server TTFB',
                  value: `${data.timings.ttfbMs} ms`,
                  benchmark: 'Target: < 400 ms',
                  good: data.timings.ttfbMs <= 400,
                  warn: data.timings.ttfbMs <= 800,
                  icon: Server,
                },
                {
                  label: 'Est. First Contentful Paint',
                  value: `${(data.timings.estimatedFcpMs / 1000).toFixed(2)} s`,
                  benchmark: 'Target: < 1.80 s',
                  good: data.timings.estimatedFcpMs <= 1800,
                  warn: data.timings.estimatedFcpMs <= 3000,
                  icon: Clock,
                },
                {
                  label: 'Est. Largest Contentful Paint',
                  value: `${(data.timings.estimatedLcpMs / 1000).toFixed(2)} s`,
                  benchmark: 'Target: < 2.50 s',
                  good: data.timings.estimatedLcpMs <= 2500,
                  warn: data.timings.estimatedLcpMs <= 4000,
                  icon: Activity,
                },
                {
                  label: 'Est. DOM Interactive',
                  value: `${(data.timings.estimatedDomInteractiveMs / 1000).toFixed(2)} s`,
                  benchmark: 'Target: < 2.20 s',
                  good: data.timings.estimatedDomInteractiveMs <= 2200,
                  warn: data.timings.estimatedDomInteractiveMs <= 3500,
                  icon: Cpu,
                },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.label}
                    className="soft-card-elevated p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5B6475] flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-[#6355E8]" />
                        {m.label}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          m.good ? 'bg-[#10B981]' : m.warn ? 'bg-[#F59E0B]' : 'bg-[#EF5B5B]'
                        }`}
                      />
                    </div>
                    <div className="text-2xl font-display font-bold text-[#171A24]">{m.value}</div>
                    <div className="text-[11px] font-mono text-[#8C95A6]">{m.benchmark}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resource Breakdown & Server Infrastructure Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Asset & Script Weight Breakdown */}
            <div className="soft-bento-card p-6 space-y-5">
              <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                <FileCode className="w-4 h-4 text-[#6355E8]" />
                <span>Resource &amp; Render-Blocking Breakdown</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="soft-card-elevated p-4">
                  <div className="text-xl font-display font-bold text-[#171A24]">
                    {data.resources.totalScripts}
                  </div>
                  <div className="text-xs text-[#5B6475]">Total JS Scripts</div>
                </div>
                <div className="soft-card-elevated p-4">
                  <div
                    className={`text-xl font-display font-bold ${
                      data.resources.renderBlockingScripts === 0 ? 'text-[#10B981]' : 'text-[#EF5B5B]'
                    }`}
                  >
                    {data.resources.renderBlockingScripts}
                  </div>
                  <div className="text-xs text-[#5B6475]">Render-Blocking JS</div>
                </div>
                <div className="soft-card-elevated p-4">
                  <div className="text-xl font-display font-bold text-[#171A24]">
                    {data.resources.totalStylesheets}
                  </div>
                  <div className="text-xs text-[#5B6475]">CSS Stylesheets</div>
                </div>
                <div className="soft-card-elevated p-4">
                  <div className="text-xl font-display font-bold text-[#171A24]">
                    {data.resources.totalImages}
                  </div>
                  <div className="text-xs text-[#5B6475]">Visual Assets (IMG/SVG)</div>
                </div>
                <div className="soft-card-elevated p-4">
                  <div className="text-xl font-display font-bold text-[#10B981]">
                    {data.resources.nextGenImages}
                  </div>
                  <div className="text-xs text-[#5B6475]">WebP / AVIF / SVG</div>
                </div>
                <div className="soft-card-elevated p-4">
                  <div
                    className={`text-xl font-display font-bold ${
                      data.resources.imagesMissingDimensions === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'
                    }`}
                  >
                    {data.resources.imagesMissingDimensions}
                  </div>
                  <div className="text-xs text-[#5B6475]">CLS Risk Images</div>
                </div>
              </div>

              <div className="soft-card-elevated p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5B6475]">Async / Deferred Scripts:</span>
                  <span className="font-mono font-bold text-[#171A24]">
                    {data.resources.asyncOrDeferScripts} scripts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6475]">Preconnect &amp; Preload Hints:</span>
                  <span className="font-mono font-bold text-[#171A24]">
                    {data.resources.preconnectCount} preconnect / {data.resources.preloadCount} preload
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6475]">Embedded Iframes:</span>
                  <span className="font-mono font-bold text-[#171A24]">
                    {data.resources.iframesCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Server & Transport Diagnostics */}
            <div className="soft-bento-card p-6 space-y-5">
              <h4 className="font-display font-bold text-base text-[#171A24] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#6355E8]" />
                <span>Server Transport &amp; Caching Diagnostics</span>
              </h4>

              <div className="space-y-3 text-xs">
                {[
                  { label: 'HTML Document Weight', val: `${data.payload.htmlSizeKb} KB` },
                  { label: 'Content Compression', val: data.payload.compression },
                  { label: 'Cache-Control Policy', val: data.payload.cacheControl },
                  { label: 'Edge / Web Server Header', val: data.payload.server },
                  {
                    label: 'DOM Node Complexity',
                    val: `${data.payload.domElementsCount} elements (Ideal < 1,500)`,
                  },
                  {
                    label: 'Document Transfer Duration',
                    val: `${data.timings.contentDownloadMs} ms`,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="soft-card-elevated p-3.5 flex items-center justify-between gap-4"
                  >
                    <span className="font-semibold text-[#5B6475]">{row.label}</span>
                    <span className="font-mono font-bold text-[#171A24] truncate max-w-[220px]">
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Prioritized Speed Recommendations */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-5">
            <div>
              <h4 className="font-display font-bold text-lg text-[#171A24]">
                Prioritized Speed &amp; Core Web Vitals Optimizations
              </h4>
              <p className="text-xs text-[#5B6475]">
                Actionable engineering improvements ordered by impact on page load latency.
              </p>
            </div>

            <div className="space-y-3">
              {data.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className={`soft-card-elevated p-5 border-l-4 ${
                    rec.severity === 'high'
                      ? 'border-l-[#EF5B5B]'
                      : rec.severity === 'medium'
                      ? 'border-l-[#F59E0B]'
                      : 'border-l-[#10B981]'
                  } space-y-2`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {rec.severity === 'passed' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                      ) : (
                        <AlertTriangle
                          className={`w-4 h-4 ${
                            rec.severity === 'high' ? 'text-[#EF5B5B]' : 'text-[#F59E0B]'
                          }`}
                        />
                      )}
                      <h5 className="font-display font-bold text-sm text-[#171A24]">{rec.title}</h5>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          rec.severity === 'high'
                            ? 'bg-[#EF5B5B]/10 text-[#DC2626]'
                            : rec.severity === 'medium'
                            ? 'bg-[#F59E0B]/10 text-[#D97706]'
                            : 'bg-[#10B981]/10 text-[#059669]'
                        }`}
                      >
                        {rec.impact}
                      </span>
                      {rec.severity !== 'passed' && (
                        <button
                          type="button"
                          onClick={() => handleRequestFixPlan(rec.title)}
                          className="text-[11px] font-bold text-[#6355E8] hover:underline cursor-pointer"
                        >
                          Fix This →
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-[#5B6475] leading-relaxed">{rec.description}</p>
                  <div className="p-3 rounded-xl bg-[#E9ECF1]/70 text-xs text-[#171A24]">
                    <span className="font-bold text-[#6355E8]">Engineering Action: </span>
                    {rec.fix}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Conversion CTA: Fix This With SamaXon */}
          <div className="soft-bento-card p-8 sm:p-10 relative overflow-hidden">
            <div className="max-w-3xl space-y-4 relative z-10">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white text-[#6355E8] text-xs font-mono font-bold uppercase tracking-widest border border-slate-900/[0.06]">
                <Wrench className="w-3.5 h-3.5" />
                <span>Fix This With SamaXon • Sub-0.4s Speed Architecture</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#171A24]">
                Want your website to load in under 0.4 seconds?
              </h3>
              <p className="text-[#5B6475] text-sm sm:text-base leading-relaxed">
                SamaXon engineers ultra-fast edge-cached architectures, eliminates render-blocking JavaScript,
                and optimizes Core Web Vitals for maximum conversion rates within 48 hours.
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
                  href={getWhatsAppInquiryUrl(
                    `Hi SamaXon, I ran a speed test on ${data.hostname} (Score: ${data.performanceScore}/100, TTFB: ${data.timings.ttfbMs}ms). I'd like to discuss a performance optimization.`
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
