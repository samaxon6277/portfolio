// Helper module (outside /api): /api/tools/speed-check
// Calls the official Google PageSpeed Insights v5 API for both Mobile and Desktop.
// Never returns estimated or fabricated numbers — returns a clear human error if unavailable.

function isPrivateOrLocalIp(hostname: string): boolean {
  if (!hostname) return true;
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1' || lower === '::1' || lower === '0.0.0.0') return true;
  if (lower.endsWith('.local') || lower.endsWith('.internal')) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  return false;
}

export interface PsiMetric {
  key: string;
  label: string;
  displayValue: string;
  numericValue: number | null;
  score: number | null; // 0..1 from Lighthouse
  rating: 'good' | 'needs-improvement' | 'poor' | 'unknown';
  source: 'lab' | 'field';
  target: string;
}

export interface PsiOpportunity {
  id: string;
  title: string;
  description: string;
  displayValue: string;
  score: number | null;
  savingsMs: number | null;
  savingsBytes: number | null;
  severity: 'high' | 'medium' | 'passed';
}

export interface PsiStrategyResult {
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

function scoreToRating(score: number | null): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
  if (score === null || !Number.isFinite(score)) return 'unknown';
  if (score >= 0.9) return 'good';
  if (score >= 0.5) return 'needs-improvement';
  return 'poor';
}

function fieldCategoryToRating(category?: string): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
  const c = String(category || '').toUpperCase();
  if (c === 'FAST' || c === 'GOOD') return 'good';
  if (c === 'AVERAGE' || c === 'NEEDS_IMPROVEMENT') return 'needs-improvement';
  if (c === 'SLOW' || c === 'POOR') return 'poor';
  return 'unknown';
}

function stripMarkdownLinks(text: string): string {
  return String(text || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function formatMsOrSec(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '—';
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  return `${Math.round(ms)} ms`;
}

function parsePsiStrategy(json: any, strategy: 'mobile' | 'desktop'): PsiStrategyResult {
  const lh = json?.lighthouseResult || {};
  const cats = lh?.categories || {};
  const audits = lh?.audits || {};
  const loadingExp = json?.loadingExperience || {};
  const expMetrics = loadingExp?.metrics || {};

  const toScore100 = (cat: any): number | null => {
    const raw = cat?.score;
    return typeof raw === 'number' && Number.isFinite(raw) ? Math.round(raw * 100) : null;
  };

  const getLabMetric = (
    auditId: string,
    label: string,
    target: string,
    customFormatter?: (num: number | null, display?: string) => string
  ): PsiMetric => {
    const a = audits[auditId];
    const numeric = typeof a?.numericValue === 'number' && Number.isFinite(a.numericValue) ? a.numericValue : null;
    const score = typeof a?.score === 'number' && Number.isFinite(a.score) ? a.score : null;
    const displayValue = customFormatter
      ? customFormatter(numeric, a?.displayValue)
      : a?.displayValue || (numeric !== null ? formatMsOrSec(numeric) : '—');
    return {
      key: auditId,
      label,
      displayValue,
      numericValue: numeric,
      score,
      rating: scoreToRating(score),
      source: 'lab',
      target,
    };
  };

  const labMetrics: PsiMetric[] = [
    getLabMetric('largest-contentful-paint', 'Largest Contentful Paint (LCP)', 'Good: ≤ 2.5 s'),
    getLabMetric('first-contentful-paint', 'First Contentful Paint (FCP)', 'Good: ≤ 1.8 s'),
    getLabMetric('cumulative-layout-shift', 'Cumulative Layout Shift (CLS)', 'Good: ≤ 0.1', (num, disp) =>
      disp || (num !== null ? num.toFixed(3) : '—')
    ),
    getLabMetric('total-blocking-time', 'Total Blocking Time (TBT)', 'Good: ≤ 200 ms'),
    getLabMetric('speed-index', 'Speed Index', 'Good: ≤ 3.4 s'),
    getLabMetric('server-response-time', 'Server Response Time (TTFB)', 'Good: ≤ 600 ms', (num, disp) =>
      num !== null ? formatMsOrSec(num) : (disp || '—')
    ),
  ];

  // Add real-user CrUX field metrics when Google has enough traffic data for this URL
  const fieldMetrics: PsiMetric[] = [];
  const pushField = (
    expKey: string,
    label: string,
    target: string,
    formatter: (percentile: number) => string
  ) => {
    const m = expMetrics[expKey];
    if (!m || typeof m.percentile !== 'number') return;
    fieldMetrics.push({
      key: expKey,
      label,
      displayValue: formatter(m.percentile),
      numericValue: m.percentile,
      score: null,
      rating: fieldCategoryToRating(m.category),
      source: 'field',
      target,
    });
  };

  pushField('LARGEST_CONTENTFUL_PAINT_MS', 'LCP (Real Users)', 'Good: ≤ 2.5 s', (p) => formatMsOrSec(p));
  pushField('INTERACTION_TO_NEXT_PAINT', 'INP (Real Users)', 'Good: ≤ 200 ms', (p) => formatMsOrSec(p));
  pushField('CUMULATIVE_LAYOUT_SHIFT_SCORE', 'CLS (Real Users)', 'Good: ≤ 0.1', (p) => (p / 100).toFixed(2));
  pushField('FIRST_CONTENTFUL_PAINT_MS', 'FCP (Real Users)', 'Good: ≤ 1.8 s', (p) => formatMsOrSec(p));
  pushField('EXPERIMENTAL_TIME_TO_FIRST_BYTE', 'TTFB (Real Users)', 'Good: ≤ 800 ms', (p) => formatMsOrSec(p));

  // Extract genuine Lighthouse opportunities & high-impact diagnostics
  const opportunities: PsiOpportunity[] = [];
  let passedAuditsCount = 0;

  for (const [id, auditRaw] of Object.entries(audits)) {
    const audit = auditRaw as any;
    if (!audit || typeof audit !== 'object') continue;
    if (audit.scoreDisplayMode === 'notApplicable' || audit.scoreDisplayMode === 'manual') continue;
    if (audit.score === 1) {
      passedAuditsCount += 1;
      continue;
    }

    const details = audit.details;
    const isOpportunity = details?.type === 'opportunity';
    const savingsMs = typeof details?.overallSavingsMs === 'number' ? Math.round(details.overallSavingsMs) : null;
    const savingsBytes = typeof details?.overallSavingsBytes === 'number' ? Math.round(details.overallSavingsBytes) : null;

    if (
      typeof audit.score === 'number' &&
      audit.score < 0.9 &&
      (isOpportunity || (savingsMs && savingsMs >= 100) || (savingsBytes && savingsBytes >= 25000))
    ) {
      opportunities.push({
        id,
        title: String(audit.title || id),
        description: stripMarkdownLinks(audit.description || ''),
        displayValue: String(audit.displayValue || ''),
        score: audit.score,
        savingsMs,
        savingsBytes,
        severity: audit.score < 0.5 ? 'high' : 'medium',
      });
    }
  }

  opportunities.sort((a, b) => {
    const msDiff = (b.savingsMs || 0) - (a.savingsMs || 0);
    if (msDiff !== 0) return msDiff;
    return (b.savingsBytes || 0) - (a.savingsBytes || 0);
  });

  const totalBytesRaw = audits['total-byte-weight']?.numericValue;
  const domNodesRaw = audits['dom-size']?.numericValue;

  return {
    strategy,
    fetchedAt: lh?.fetchTime || new Date().toISOString(),
    finalUrl: lh?.finalUrl || json?.id || '',
    scores: {
      performance: toScore100(cats.performance),
      accessibility: toScore100(cats.accessibility),
      bestPractices: toScore100(cats['best-practices']),
      seo: toScore100(cats.seo),
    },
    fieldDataAvailable: fieldMetrics.length > 0,
    fieldOverallCategory: loadingExp?.overall_category || null,
    fieldMetrics,
    labMetrics,
    opportunities: opportunities.slice(0, 10),
    passedAuditsCount,
    totalBytes: typeof totalBytesRaw === 'number' && Number.isFinite(totalBytesRaw) ? Math.round(totalBytesRaw) : null,
    domNodes: typeof domNodesRaw === 'number' && Number.isFinite(domNodesRaw) ? Math.round(domNodesRaw) : null,
  };
}

async function fetchPsiStrategy(
  targetUrl: string,
  strategy: 'mobile' | 'desktop',
  apiKey: string
): Promise<{ ok: true; data: PsiStrategyResult } | { ok: false; error: string; status: number }> {
  const params = new URLSearchParams();
  params.set('url', targetUrl);
  params.set('strategy', strategy);
  params.append('category', 'performance');
  params.append('category', 'accessibility');
  params.append('category', 'best-practices');
  params.append('category', 'seo');
  if (apiKey) {
    params.set('key', apiKey);
  }

  const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 24000);

  try {
    const resp = await fetch(endpoint, { signal: controller.signal });
    clearTimeout(timer);

    if (!resp.ok) {
      let apiMsg = '';
      try {
        const errJson = await resp.json();
        apiMsg = String(errJson?.error?.message || '');
      } catch {
        // ignore parse error
      }

      if (resp.status === 429) {
        return {
          ok: false,
          status: 429,
          error: 'The speed test service is busy right now. Please wait a minute and try again.',
        };
      }
      if (resp.status === 400 || /not.*accessible|failed_document_request|invalid/i.test(apiMsg)) {
        return {
          ok: false,
          status: 400,
          error: 'That domain/address looks wrong, or the site is not reachable. Please check the address and try again.',
        };
      }
      if (resp.status === 403 || /api key/i.test(apiMsg)) {
        return {
          ok: false,
          status: 503,
          error: 'The speed test service is temporarily unavailable. Please try again later.',
        };
      }
      return {
        ok: false,
        status: 502,
        error: `We could not complete the ${strategy} speed check right now. Please try again in a moment.`,
      };
    }

    const json = await resp.json();
    return { ok: true, data: parsePsiStrategy(json, strategy) };
  } catch (e: any) {
    clearTimeout(timer);
    if (e?.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        error: `The ${strategy} speed check took too long to finish. Please try again.`,
      };
    }
    return {
      ok: false,
      status: 502,
      error: `We could not reach the speed test service for the ${strategy} check. Please try again shortly.`,
    };
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    let rawUrl = '';
    let requestedStrategy = 'both';
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      rawUrl = body.url;
      if (body.strategy === 'mobile' || body.strategy === 'desktop' || body.strategy === 'both') {
        requestedStrategy = body.strategy;
      }
    } else {
      rawUrl = req.query?.url;
      if (req.query?.strategy === 'mobile' || req.query?.strategy === 'desktop' || req.query?.strategy === 'both') {
        requestedStrategy = req.query.strategy;
      }
    }

    if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
      return res.status(400).json({ success: false, error: 'Please enter a website URL to test.' });
    }

    let targetUrl = rawUrl.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid website address, like example.com.',
      });
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return res.status(400).json({
        success: false,
        error: 'Please enter a web address starting with http:// or https://.',
      });
    }

    if (isPrivateOrLocalIp(parsedUrl.hostname)) {
      return res.status(400).json({
        success: false,
        error: 'We can only test public website addresses.',
      });
    }

    const apiKey = String(process.env.PAGESPEED_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        error: 'The speed test service is not configured on the server yet. Please try again later.',
      });
    }

    const runMobile = requestedStrategy === 'both' || requestedStrategy === 'mobile';
    const runDesktop = requestedStrategy === 'both' || requestedStrategy === 'desktop';

    const [mobileRes, desktopRes] = await Promise.all([
      runMobile ? fetchPsiStrategy(targetUrl, 'mobile', apiKey) : Promise.resolve(null),
      runDesktop ? fetchPsiStrategy(targetUrl, 'desktop', apiKey) : Promise.resolve(null),
    ]);

    const mobileOk = mobileRes && mobileRes.ok;
    const desktopOk = desktopRes && desktopRes.ok;

    if (!mobileOk && !desktopOk) {
      const firstErr = (mobileRes && !mobileRes.ok ? mobileRes : desktopRes && !desktopRes.ok ? desktopRes : null) as { ok: false; error: string; status: number } | null;
      return res.status(firstErr?.status || 502).json({
        success: false,
        error: firstErr?.error || 'That domain/address looks wrong, or the site is not reachable. Please check the address and try again.',
      });
    }

    const mobile = mobileOk ? mobileRes.data : null;
    const desktop = desktopOk ? desktopRes.data : null;
    const finalUrl = mobile?.finalUrl || desktop?.finalUrl || targetUrl;
    const partialWarnings: string[] = [];
    if (runMobile && mobileRes && !mobileRes.ok) {
      partialWarnings.push(`Mobile check unavailable: ${mobileRes.error}`);
    }
    if (runDesktop && desktopRes && !desktopRes.ok) {
      partialWarnings.push(`Desktop check unavailable: ${desktopRes.error}`);
    }

    return res.status(200).json({
      success: true,
      source: 'samaxon-speed-test',
      url: targetUrl,
      finalUrl,
      hostname: parsedUrl.hostname,
      timestamp: new Date().toISOString(),
      mobile,
      desktop,
      partialWarnings,
    });
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Something went wrong while running the speed check. Please try again in a moment.',
    });
  }
}
