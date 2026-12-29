'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Bot,
  Globe,
  FileCode2,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  ArrowRight,
  Cpu,
  Layers,
  MessageSquareQuote,
  BarChart3,
  BookOpen,
  Code2,
  ShieldCheck,
  Zap,
  RefreshCw,
  Terminal,
  HelpCircle,
  Wrench,
  Undo2,
  Info,
} from 'lucide-react';
import { trackToolUsage } from '../../utils/analytics';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';
import { useCustomUi } from '../../context/CustomUiContext';
import RollingNumber from '../ui/RollingNumber';
import SlidingPillTrack from '../ui/SlidingPillTrack';

// Single consistent thresholds used in both scoring and copy (C21)
const MIN_CONTENT_WORDS = 250;
const ANSWER_BLOCK_MIN_WORDS = 40;
const ANSWER_BLOCK_MAX_WORDS = 60;
const MAX_PASTE_CHARS = 25000;

interface DiagnosticFinding {
  pillar: 'SEO' | 'GEO' | 'AEO';
  status: 'pass' | 'warn' | 'fail' | 'info';
  title: string;
  detail: string;
  recommendation: string;
}

interface FetchedPageMeta {
  url: string;
  hostname: string;
  title: string;
  metaDescription: string;
  canonical: string;
  schemaTypes: string[];
  h1Count: number;
  h2Count: number;
  h3Count: number;
  fullPageWordCount: number | null;
  internalLinksCount: number;
  externalLinksCount: number;
  topKeywords: Array<{ word: string; count: number }>;
  siteName: string;
}

interface ResearchReport {
  sourceLabel: string;
  overallCombinedScore: number;
  seoScore: number;
  geoScore: number;
  aeoScore: number;
  metrics: {
    wordCount: number;
    sentenceCount: number;
    avgWordsPerSentence: number;
    questionHeadingCount: number;
    totalHeadingCount: number;
    directAnswerBlockCount: number;
    statisticFactCount: number;
    citationLinkCount: number;
    schemaTypesDetected: string[];
    hasFaqSchema: boolean;
    hasOrganizationSchema: boolean;
    hasLlmsTxtReference: boolean;
  };
  summary: {
    extractedFactualClaims: string[];
    detectedTopics: string[];
  };
  findings: DiagnosticFinding[];
}

interface ToolSnapshot {
  brandName: string;
  targetUrl: string;
  targetQuery: string;
  rawContent: string;
  fetchedMeta: FetchedPageMeta | null;
  faqItems: Array<{ q: string; a: string }>;
  presetKind: 'none' | 'strong' | 'weak' | 'live' | 'manual';
}

const SAMPLE_PRESETS: Record<
  'samaxon' | 'weakSample',
  {
    label: string;
    kind: 'strong' | 'weak';
    brandName: string;
    domain: string;
    targetQuery: string;
    content: string;
    faqs: Array<{ q: string; a: string }>;
  }
> = {
  samaxon: {
    label: 'Strong Example (SamaXon Digital Solutions)',
    kind: 'strong',
    brandName: 'SamaXon',
    domain: 'https://samaxon.site',
    targetQuery: 'custom web development studio India',
    content: `# Custom Website Development Delivered in 48 Hours

SamaXon Digital Solutions builds custom websites for restaurants, clinics, real estate businesses, and retail stores. Projects start at ₹15,000 with a live demo ready in 48 hours and full code ownership once delivered, without ongoing platform commissions.

## What is SamaXon's 48-hour demo model?
Every new website project begins with a working interactive preview delivered within 48 hours. You review the layout, pages, and mobile experience before committing to launch. Standard business sites launch in 1 to 3 weeks, while custom web applications take 3 to 6 weeks depending on scope.

## How much does a custom business website cost in India?
Starter sites and landing pages at SamaXon start at ₹15,000 as a one-time project fee. Growth business websites range from ₹35,000 to ₹75,000 with booking flows and SEO setup. Larger custom web applications start at ₹80,000 with transparent written scope before work begins.

## Why do search and answer tools prefer structured pages?
Pages with clear question headings, direct 40 to 60 word answers, concrete pricing numbers, and structured schema markup make it easier for both search engines and AI answer tools to summarize what a business offers. Clear facts reduce guesswork for readers comparing options.

## What facts should a service page include?
Include your starting price (such as ₹15,000), typical turnaround (48 hours for a preview, 1 to 3 weeks for launch), industries served (clinics, restaurants, real estate, retail), contact location (Delhi-NCR, India), and direct links to supporting documentation such as https://schema.org/Organization and https://samaxon.site/llms.txt.

Schema present: Organization, WebSite, FAQPage`,
    faqs: [
      {
        q: 'How does the 48-hour demo process work?',
        a: 'Share your business details and goals, and we build a working interactive preview in 48 hours so you can review the design and flow before approving the full launch.',
      },
      {
        q: 'How much does a custom business website cost?',
        a: 'Starter landing pages start at ₹15,000, Growth business websites typically range from ₹35,000 to ₹75,000, and custom web apps start at ₹80,000 as one-time project builds.',
      },
    ],
  },
  weakSample: {
    label: 'Weak Example (Generic Marketing Copy — Intentionally Low Score)',
    kind: 'weak',
    brandName: 'Acme Web Co',
    domain: 'https://example.com',
    targetQuery: 'professional web design company',
    content: `Welcome to Acme Web Co. We are a passionate team of creative thinkers who love building awesome digital experiences for our valued clients.

Our Services
We offer web design, digital marketing, branding, and consulting. Contact us today to unlock your business potential and take your brand to the next level with our cutting-edge solutions.

Why Choose Us
We work hard and care about quality. Reach out for a quote.`,
    faqs: [],
  },
};

function validateWebUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Please enter a website address (for example, samaxon.site or https://example.com).',
    };
  }
  if (/\s/.test(trimmed)) {
    return {
      ok: false,
      error: 'Website addresses cannot contain spaces. Please check and try again.',
    };
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { ok: false, error: 'Please enter a valid http:// or https:// website address.' };
    }
    const host = parsed.hostname;
    if (!host || !host.includes('.') || /[^a-zA-Z0-9.-]/.test(host) || host.startsWith('.') || host.endsWith('.')) {
      return {
        ok: false,
        error: 'That does not look like a valid website address. Try a domain like example.com.',
      };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: 'That does not look like a valid website address. Try a domain like example.com.',
    };
  }
}

function formatBrandFromHost(host: string, ogSiteName?: string): string {
  if (ogSiteName && ogSiteName.trim()) return ogSiteName.trim();
  const cleanHost = host.replace(/^www\./i, '').split('.')[0] || '';
  if (cleanHost.toLowerCase() === 'samaxon') return 'SamaXon';
  if (!cleanHost) return '';
  return cleanHost.charAt(0).toUpperCase() + cleanHost.slice(1);
}

function PillarScoreCard({
  label,
  sub,
  score,
  accent,
}: {
  label: string;
  sub: string;
  score: number;
  accent: string;
}) {
  const badgeStyle =
    score >= 80
      ? 'text-[#059669] bg-[#10B981]/10 border-[#10B981]/25'
      : score >= 55
      ? 'text-[#D97706] bg-[#F59E0B]/10 border-[#F59E0B]/25'
      : 'text-[#DC2626] bg-[#EF5B5B]/10 border-[#EF5B5B]/25';

  return (
    <div className="soft-card-elevated p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#5B6475] font-bold">
          {label}
        </span>
        <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full border shrink-0 ${badgeStyle}`}>
          {score >= 80 ? 'Strong' : score >= 55 ? 'Moderate' : 'Needs Work'}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl sm:text-4xl font-display font-bold text-[#171A24] tabular-nums">
          <RollingNumber value={score} animateOnMount durationMs={650} staggerMs={40} />
        </span>
        <span className="text-xs text-[#8C95A6] font-mono">/ 100</span>
      </div>
      <div className="w-full h-2 bg-[#E9ECF1] rounded-full overflow-hidden p-0.5">
        <div
          className={`h-full rounded-full ${accent} transition-transform duration-700 origin-left`}
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, score / 100)).toFixed(2)})` }}
        />
      </div>
      <p className="text-xs text-[#5B6475]">{sub}</p>
    </div>
  );
}

export default function SeoGeoAeoResearchTool() {
  const navigate = useNavigate();
  const { showConfirm, showToast } = useCustomUi();

  const [targetUrl, setTargetUrl] = useState('');
  const [brandName, setBrandName] = useState('');
  const [targetQuery, setTargetQuery] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [fetchedMeta, setFetchedMeta] = useState<FetchedPageMeta | null>(null);
  const [presetKind, setPresetKind] = useState<'none' | 'strong' | 'weak' | 'live' | 'manual'>('none');
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [previousSnapshot, setPreviousSnapshot] = useState<ToolSnapshot | null>(null);

  const [loading, setLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'info' | 'warn'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'geo' | 'aeo' | 'seo' | 'generator'>('overview');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // C24: Never prefill SamaXon Q&As — starts empty so no brand leak occurs
  const [faqItems, setFaqItems] = useState<Array<{ q: string; a: string }>>([]);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [faqError, setFaqError] = useState<string | null>(null);
  const faqQRef = useRef<HTMLInputElement>(null);
  const faqARef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  const analyzeContent = (
    text: string,
    brand: string,
    query: string,
    sourceLabel: string,
    meta: FetchedPageMeta | null
  ): ResearchReport => {
    const cleanText = text.trim();
    const words = cleanText ? cleanText.split(/\s+/).filter(Boolean) : [];
    const wordCount = meta?.fullPageWordCount ?? words.length;
    const sentences = cleanText
      ? cleanText.split(/[.!?]+/).filter((s) => s.trim().length > 3)
      : [];
    const sentenceCount = sentences.length;
    const avgWordsPerSentence = sentenceCount > 0 ? Math.round(words.length / sentenceCount) : 0;

    const lines = cleanText ? cleanText.split('\n').map((l) => l.trim()) : [];
    const headingLines = lines.filter(
      (l) =>
        /^#{1,4}\s+/.test(l) ||
        /<h[1-4][^>]*>/i.test(l) ||
        (l.length > 8 && l.length < 95 && l.endsWith('?'))
    );
    const totalHeadingCount = meta
      ? meta.h1Count + meta.h2Count + meta.h3Count
      : headingLines.length;

    const questionHeadingCount = lines.filter(
      (l) =>
        l.includes('?') &&
        (l.startsWith('#') ||
          /<h[1-4]/i.test(l) ||
          /^(what|how|why|when|where|who|which|can|does|is|are)\b/i.test(l))
    ).length;

    // C21: Single consistent 40–60 word direct-answer range
    const paragraphs = cleanText
      ? cleanText.split(/\n\s*\n/).filter((p) => p.trim().length > 30 && !p.trim().startsWith('#'))
      : [];
    const directAnswerBlockCount = paragraphs.filter((p) => {
      const pWords = p.trim().split(/\s+/).filter(Boolean).length;
      return pWords >= ANSWER_BLOCK_MIN_WORDS && pWords <= ANSWER_BLOCK_MAX_WORDS;
    }).length;

    // C22: Strip URLs before counting numeric stats so canonical links never appear as facts
    const textWithoutUrls = cleanText.replace(/https?:\/\/[^\s)]+/gi, ' ');
    const statMatches =
      textWithoutUrls.match(
        /\b(\d+(\.\d+)?%|\$[\d,]+|₹[\d,]+|\d+x\b|\d+\s*(hours|hour|days|day|weeks|week|seconds|ms|years|clients|projects|cities))\b/gi
      ) || [];
    const statisticFactCount = statMatches.length;

    const citationMatches =
      cleanText.match(
        /(https?:\/\/[^\s)]+|according to|benchmark|study|report|schema\.org|llms\.txt)/gi
      ) || [];
    const citationLinkCount = citationMatches.length;

    const schemaFromMeta = meta?.schemaTypes || [];
    const schemaFromText: string[] = [];
    if (/FAQPage/i.test(cleanText)) schemaFromText.push('FAQPage');
    if (/Organization|ProfessionalService|LocalBusiness/i.test(cleanText)) schemaFromText.push('Organization');
    if (/WebSite/i.test(cleanText)) schemaFromText.push('WebSite');
    if (/BreadcrumbList/i.test(cleanText)) schemaFromText.push('BreadcrumbList');

    const schemaTypesDetected = Array.from(new Set([...schemaFromMeta, ...schemaFromText]));
    const hasFaqSchema = schemaTypesDetected.some((s) => /faqpage/i.test(s));
    const hasOrganizationSchema = schemaTypesDetected.some((s) =>
      /organization|localbusiness|professionalservice/i.test(s)
    );
    const hasLlmsTxtReference = /llms\.txt/i.test(cleanText);

    // C19: Accurate term count — only when the visitor entered a target query
    const trimmedQuery = query.trim();
    const queryTerms = trimmedQuery
      ? trimmedQuery
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 2)
      : [];
    const searchHaystack = `${cleanText} ${meta?.title || ''} ${meta?.metaDescription || ''}`.toLowerCase();
    const matchedQueryTerms = queryTerms.filter((t) => searchHaystack.includes(t));
    const queryCoverageRatio = queryTerms.length > 0 ? matchedQueryTerms.length / queryTerms.length : null;

    // C23: Clean topics & schema list — no regex fragment garbage
    const detectedTopics: string[] = [];
    if (brand.trim()) detectedTopics.push(`Brand: ${brand.trim()}`);
    if (schemaTypesDetected.length > 0) {
      schemaTypesDetected.forEach((s) => detectedTopics.push(`Schema: ${s}`));
    }
    if (meta?.topKeywords?.length) {
      meta.topKeywords.slice(0, 5).forEach((k) => detectedTopics.push(`Keyword: ${k.word}`));
    }

    // Score calculation
    let seoScore = 30;
    if (wordCount >= MIN_CONTENT_WORDS) seoScore += 22;
    else if (wordCount >= 120) seoScore += 12;
    if (totalHeadingCount >= 3) seoScore += 12;
    if (queryCoverageRatio !== null) {
      seoScore += Math.round(queryCoverageRatio * 18);
    } else {
      seoScore += 0;
    }
    if (hasOrganizationSchema) seoScore += 10;
    if (brand.trim() && searchHaystack.includes(brand.trim().toLowerCase())) seoScore += 6;
    seoScore = Math.min(98, Math.max(0, seoScore));

    let geoScore = 25;
    geoScore += Math.min(28, statisticFactCount * 6);
    geoScore += Math.min(20, citationLinkCount * 5);
    if (hasOrganizationSchema) geoScore += 10;
    if (hasLlmsTxtReference) geoScore += 8;
    if (brand.trim() && searchHaystack.includes(brand.trim().toLowerCase())) geoScore += 7;
    geoScore = Math.min(98, Math.max(0, geoScore));

    let aeoScore = 22;
    aeoScore += Math.min(28, questionHeadingCount * 9);
    aeoScore += Math.min(24, directAnswerBlockCount * 10);
    if (hasFaqSchema) aeoScore += 14;
    if (avgWordsPerSentence >= 11 && avgWordsPerSentence <= 24) aeoScore += 10;
    aeoScore = Math.min(98, Math.max(0, aeoScore));

    const overallCombinedScore = Math.round(seoScore * 0.34 + geoScore * 0.33 + aeoScore * 0.33);

    const findings: DiagnosticFinding[] = [];

    // C19: Only judge target query if the visitor entered one
    if (queryTerms.length === 0) {
      findings.push({
        pillar: 'SEO',
        status: 'info',
        title: 'No target search query entered',
        detail: 'Enter a search phrase or customer question above to check whether your content covers it.',
        recommendation: 'Example: "dental clinic in Noida" or "custom website cost India".',
      });
    } else {
      const missingTerms = queryTerms.filter((t) => !matchedQueryTerms.includes(t));
      findings.push({
        pillar: 'SEO',
        status: queryCoverageRatio! >= 0.7 ? 'pass' : queryCoverageRatio! >= 0.4 ? 'warn' : 'fail',
        title: `Search Query Coverage (${Math.round(queryCoverageRatio! * 100)}%)`,
        detail: `Matched ${matchedQueryTerms.length} of ${queryTerms.length} ${queryTerms.length === 1 ? 'word' : 'words'} from "${trimmedQuery}".`,
        recommendation:
          missingTerms.length === 0
            ? 'All words from your target query appear in your page copy or headings.'
            : `Consider adding these missing words naturally where relevant: ${missingTerms.join(', ')}.`,
      });
    }

    // C21: Single consistent 250-word threshold
    findings.push({
      pillar: 'SEO',
      status: wordCount >= MIN_CONTENT_WORDS ? 'pass' : wordCount >= 120 ? 'warn' : 'fail',
      title: `Content Depth (${wordCount} ${wordCount === 1 ? 'word' : 'words'})`,
      detail: meta?.fullPageWordCount !== null && meta?.fullPageWordCount !== undefined
        ? `Based on the page's initial HTML before scripts run, ${meta.fullPageWordCount} words were found.`
        : wordCount >= MIN_CONTENT_WORDS
        ? `Meets the ${MIN_CONTENT_WORDS}-word guideline for clear topic coverage.`
        : `Under ${MIN_CONTENT_WORDS} words. Short pages give readers and search tools less context to answer questions.`,
      recommendation:
        wordCount >= MIN_CONTENT_WORDS
          ? 'Keep paragraphs focused and factual, covering pricing, timing, and clear next steps.'
          : `Aim for at least ${MIN_CONTENT_WORDS} words of practical, specific information covering what you offer, who it helps, and key facts.`,
    });

    findings.push({
      pillar: 'GEO',
      status: statisticFactCount >= 4 ? 'pass' : statisticFactCount >= 2 ? 'warn' : 'fail',
      title: `Concrete Facts & Numbers (${statisticFactCount} found)`,
      detail:
        statisticFactCount >= 4
          ? `Found specific numbers (${statMatches.slice(0, 5).join(', ')}). Clear figures help readers and answer tools cite your page accurately.`
          : statisticFactCount > 0
          ? `Found ${statisticFactCount} numeric ${statisticFactCount === 1 ? 'detail' : 'details'} (${statMatches.slice(0, 3).join(', ')}). Adding a few more concrete facts makes the page easier to summarize.`
          : 'No pricing, timelines, percentages, or measurable facts were found in the analyzed text.',
      recommendation:
        'Add concrete, true facts such as starting prices, delivery windows, service areas, or years of experience.',
    });

    findings.push({
      pillar: 'GEO',
      status: hasOrganizationSchema || citationLinkCount >= 2 ? 'pass' : hasLlmsTxtReference ? 'warn' : 'info',
      title: `Structured Data & Reference Links (${schemaTypesDetected.length} schema ${schemaTypesDetected.length === 1 ? 'type' : 'types'})`,
      detail:
        schemaTypesDetected.length > 0
          ? `Structured data types detected: ${schemaTypesDetected.join(', ')}. Reference links/signals found: ${citationLinkCount}.`
          : `No structured data types detected. Reference links/signals found: ${citationLinkCount}.`,
      recommendation:
        'Add Organization or FAQPage structured data and link to helpful references so search tools clearly understand your business.',
    });

    findings.push({
      pillar: 'AEO',
      status: questionHeadingCount >= 2 ? 'pass' : questionHeadingCount === 1 ? 'warn' : 'fail',
      title: `Question-Style Headings (${questionHeadingCount} found)`,
      detail:
        questionHeadingCount >= 2
          ? 'Includes multiple question headings that match how people search and ask voice assistants.'
          : 'Adding headings phrased as customer questions makes your answers easier to match.',
      recommendation: 'Phrase key section titles as real questions (for example, "How much does a website cost?").',
    });

    // C21: Exact 40–60 word direct answer threshold
    findings.push({
      pillar: 'AEO',
      status: directAnswerBlockCount >= 2 ? 'pass' : directAnswerBlockCount === 1 ? 'warn' : 'fail',
      title: `Direct Answer Paragraphs (${ANSWER_BLOCK_MIN_WORDS}–${ANSWER_BLOCK_MAX_WORDS} words: ${directAnswerBlockCount} found)`,
      detail:
        directAnswerBlockCount >= 2
          ? `Found ${directAnswerBlockCount} concise paragraphs between ${ANSWER_BLOCK_MIN_WORDS} and ${ANSWER_BLOCK_MAX_WORDS} words.`
          : `Few paragraphs fall inside the ${ANSWER_BLOCK_MIN_WORDS}–${ANSWER_BLOCK_MAX_WORDS} word range right after a heading.`,
      recommendation: `Place a clear, self-contained ${ANSWER_BLOCK_MIN_WORDS}–${ANSWER_BLOCK_MAX_WORDS} word answer immediately under each question heading.`,
    });

    findings.push({
      pillar: 'AEO',
      status: hasFaqSchema ? 'pass' : 'warn',
      title: `FAQ Structured Data (${hasFaqSchema ? 'Detected' : 'Not detected'})`,
      detail: hasFaqSchema
        ? 'FAQPage structured data was found. This helps search engines understand Q&A pairs, though rich results are never guaranteed.'
        : 'No FAQPage structured data detected in the page content or HTML.',
      recommendation: 'You can build an optional FAQPage JSON-LD snippet in the Generator tab below.',
    });

    // C22: Only real factual sentences (strip lines that look like pure URLs)
    const extractedFactualClaims = sentences
      .map((s) => s.replace(/https?:\/\/[^\s)]+/gi, '').trim())
      .filter((s) => s.length >= 12 && /\d/.test(s))
      .slice(0, 4);

    return {
      sourceLabel,
      overallCombinedScore,
      seoScore,
      geoScore,
      aeoScore,
      metrics: {
        wordCount,
        sentenceCount,
        avgWordsPerSentence,
        questionHeadingCount,
        totalHeadingCount,
        directAnswerBlockCount,
        statisticFactCount,
        citationLinkCount,
        schemaTypesDetected,
        hasFaqSchema,
        hasOrganizationSchema,
        hasLlmsTxtReference,
      },
      summary: {
        extractedFactualClaims,
        detectedTopics,
      },
      findings,
    };
  };

  const report = useMemo<ResearchReport | null>(() => {
    if (!hasAnalyzed && !rawContent.trim() && !fetchedMeta) return null;
    return analyzeContent(
      rawContent,
      brandName,
      targetQuery,
      fetchedMeta?.url || (rawContent.trim() ? 'Pasted content' : ''),
      fetchedMeta
    );
  }, [hasAnalyzed, rawContent, brandName, targetQuery, fetchedMeta]);

  const snapshotCurrent = (): ToolSnapshot => ({
    brandName,
    targetUrl,
    targetQuery,
    rawContent,
    fetchedMeta,
    faqItems,
    presetKind,
  });

  const handleUndo = () => {
    if (!previousSnapshot) return;
    setBrandName(previousSnapshot.brandName);
    setTargetUrl(previousSnapshot.targetUrl);
    setTargetQuery(previousSnapshot.targetQuery);
    setRawContent(previousSnapshot.rawContent);
    setFetchedMeta(previousSnapshot.fetchedMeta);
    setFaqItems(previousSnapshot.faqItems);
    setPresetKind(previousSnapshot.presetKind);
    setHasAnalyzed(Boolean(previousSnapshot.rawContent.trim() || previousSnapshot.fetchedMeta));
    setPreviousSnapshot(null);
    setStatusNotice({ type: 'info', text: 'Restored your previous content.' });
  };

  const handleRunLiveUrlAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    setStatusNotice(null);

    // C17 & C18: Strict URL validation — never auto-score empty or invalid input
    const validated = validateWebUrl(targetUrl);
    if (validated.ok === false || !('url' in validated)) {
      setUrlError('error' in validated ? validated.error : 'Please enter a valid website address.');
      return;
    }

    const normalizedUrl = validated.url;
    setTargetUrl(normalizedUrl);
    setLoading(true);
    trackToolUsage('seo-geo-aeo-research');

    try {
      const res = await fetch('/api/tools/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'We could not read that website right now. Please check the address and try again.'
      );

      if (!parsed.ok || !parsed.data || parsed.data.success === false) {
        setUrlError(
          parsed.error ||
            'We could not read that website right now. Check that the address is public and try again.'
        );
        return;
      }

      const data = parsed.data;
      const decode = (val: unknown) =>
        String(val ?? '')
          .replace(/&amp;/gi, '&')
          .replace(/&lt;/gi, '<')
          .replace(/&gt;/gi, '>')
          .replace(/&quot;/gi, '"')
          .replace(/&#0*39;|&apos;/gi, "'")
          .replace(/&nbsp;/gi, ' ');

      const pageWordCount =
        typeof data?.contentMetrics?.wordCount === 'number'
          ? data.contentMetrics.wordCount
          : null;

      const meta: FetchedPageMeta = {
        url: data?.finalUrl || normalizedUrl,
        hostname: data?.hostname || new URL(normalizedUrl).hostname,
        title: decode(data?.metadata?.title || data?.serpPreview?.title || ''),
        metaDescription: decode(data?.metadata?.metaDescription || data?.serpPreview?.description || ''),
        canonical: data?.metadata?.canonical || '',
        schemaTypes: Array.isArray(data?.socialAndSchema?.schemaTypes)
          ? data.socialAndSchema.schemaTypes
          : [],
        h1Count: (data?.headings?.h1Texts || []).length,
        h2Count: (data?.headings?.h2Texts || []).length,
        h3Count: (data?.headings?.h3Texts || []).length,
        fullPageWordCount: pageWordCount,
        internalLinksCount: data?.linksAndMedia?.internalLinksCount || 0,
        externalLinksCount: data?.linksAndMedia?.externalLinksCount || 0,
        topKeywords: Array.isArray(data?.contentMetrics?.topKeywords)
          ? data.contentMetrics.topKeywords
          : [],
        siteName: decode(data?.socialAndSchema?.ogSiteName || ''),
      };

      // C22: Keep only real extracted headings/meta prose — NO synthetic labels like "title:" / "schema:"
      const extractedTextParts = [
        ...(data?.headings?.h1Texts || []).map((h: string) => `# ${decode(h)}`),
        ...(data?.headings?.h2Texts || []).map((h: string) => `## ${decode(h)}`),
        ...(data?.headings?.h3Texts || []).map((h: string) => `### ${decode(h)}`),
        meta.metaDescription ? meta.metaDescription : '',
      ].filter(Boolean);

      setPreviousSnapshot(snapshotCurrent());
      setFetchedMeta(meta);
      setRawContent(extractedTextParts.join('\n\n'));
      setBrandName(formatBrandFromHost(meta.hostname, meta.siteName));
      // C24: Clear FAQs from any previous brand/sample so nothing leaks into llms.txt
      setFaqItems([]);
      setPresetKind('live');
      setHasAnalyzed(true);

      setStatusNotice({
        type: 'success',
        text: `Loaded headings and page summary from ${meta.hostname}. This reads the page's initial HTML before scripts run — paste your full visible page text below for an even closer content check.`,
      });
    } catch (err) {
      setUrlError(
        toFriendlyErrorMessage(
          err,
          'We could not reach that website right now. Please check the address or paste your page copy directly.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (key: 'samaxon' | 'weakSample') => {
    const preset = SAMPLE_PRESETS[key];
    setPreviousSnapshot(snapshotCurrent());
    setBrandName(preset.brandName);
    setTargetUrl(preset.domain);
    setTargetQuery(preset.targetQuery);
    setRawContent(preset.content);
    setFetchedMeta(null);
    setFaqItems(preset.faqs);
    setPresetKind(preset.kind);
    setUrlError(null);
    setHasAnalyzed(true);
    setStatusNotice({
      type: preset.kind === 'weak' ? 'warn' : 'info',
      text:
        preset.kind === 'weak'
          ? 'Loaded an intentionally weak example to show what low-scoring copy looks like. Replace it with your own page text or use Undo.'
          : 'Loaded a strong example using SamaXon copy. Replace it with your own site details or use Undo.',
    });
    trackToolUsage('seo-geo-aeo-research');
  };

  const handleLoadPreset = (key: 'samaxon' | 'weakSample') => {
    const hasUserData = Boolean(rawContent.trim() || fetchedMeta || brandName.trim());
    if (hasUserData && presetKind !== 'none') {
      showConfirm({
        title: 'Replace current content?',
        message: 'Loading a sample will replace the text, brand name, and Q&A items currently in the tool. You can still restore them with Undo.',
        confirmText: 'Load Sample',
        cancelText: 'Keep My Content',
        onConfirm: () => applyPreset(key),
      });
      return;
    }
    applyPreset(key);
  };

  const handleAnalyzePastedContent = () => {
    setUrlError(null);
    if (!rawContent.trim()) {
      setStatusNotice({
        type: 'warn',
        text: 'Paste your page text or headings in the box first, or fetch a live website URL above.',
      });
      return;
    }
    setFetchedMeta(null);
    setPresetKind('manual');
    setHasAnalyzed(true);
    setStatusNotice({
      type: 'success',
      text: 'Analysis updated from your pasted content.',
    });
    trackToolUsage('seo-geo-aeo-research');
  };

  const handleRequestFixPlan = () => {
    if (!report) return;
    const topIssues = report.findings
      .filter((f) => f.status !== 'pass' && f.status !== 'info')
      .map((f) => ({
        category: f.pillar.toLowerCase(),
        severity: f.status === 'fail' ? 'critical' : 'warning',
        title: `[${f.pillar}] ${f.title}`,
        description: f.detail,
        recommendation: f.recommendation,
      }));
    navigate('/audit-fix-request', {
      state: {
        url: targetUrl,
        score: report.overallCombinedScore,
        topIssues,
      },
    });
  };

  // C24: Clean llms.txt using ONLY the current site/brand's data — no SamaXon leak
  const generatedLlmsTxt = useMemo(() => {
    const safeBrand = brandName.trim() || '[Your Brand Name]';
    const safeUrl = targetUrl.trim() || '[https://yourwebsite.com]';
    const safeQuery = targetQuery.trim() || '[Main topic or service people search for]';
    const facts = report?.summary.extractedFactualClaims || [];

    const faqSection =
      faqItems.length > 0
        ? faqItems.map((item) => `### ${item.q}\n${item.a}`).join('\n\n')
        : '_Add your own Q&A pairs below to include them here._';

    const factsSection =
      facts.length > 0
        ? facts.map((c) => `- ${c}`).join('\n')
        : `- Add concise, true facts about ${safeBrand} (services, pricing, location, contact).`;

    const schemaLine =
      report && report.metrics.schemaTypesDetected.length > 0
        ? `\n- Structured Data Found: ${report.metrics.schemaTypesDetected.join(', ')}`
        : '';

    return `# ${safeBrand}
> Summary file (/llms.txt) describing ${safeBrand} for AI tools and search assistants.

- Website: ${safeUrl}
- Primary Topic: ${safeQuery}
- Updated: ${new Date().toISOString().split('T')[0]}${schemaLine}

## Key Facts
${factsSection}

## Common Questions
${faqSection}
`;
  }, [brandName, targetUrl, targetQuery, report, faqItems]);

  const generatedFaqJsonLd = useMemo(() => {
    if (faqItems.length === 0) return '';
    const schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    };
    return `<script type="application/ld+json">\n${JSON.stringify(schemaObj, null, 2)}\n</script>`;
  }, [faqItems]);

  const copyToClipboard = (text: string, id: string) => {
    if (!text.trim()) return;
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    showToast('Copied to clipboard.', 'success');
    setTimeout(() => setCopiedSection(null), 2200);
  };

  // C26: Validate empty Q&A fields and focus the missing field
  const addFaqItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQ.trim()) {
      setFaqError('Please enter a question before adding.');
      faqQRef.current?.focus();
      return;
    }
    if (!newFaqA.trim()) {
      setFaqError('Please enter an answer before adding.');
      faqARef.current?.focus();
      return;
    }
    setFaqError(null);
    setFaqItems([...faqItems, { q: newFaqQ.trim(), a: newFaqA.trim() }]);
    setNewFaqQ('');
    setNewFaqA('');
  };

  const removeFaqItem = (idx: number) => {
    setFaqItems(faqItems.filter((_, i) => i !== idx));
  };

  const pasteWordCount = rawContent.trim() ? rawContent.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="space-y-8 text-[#171A24]">
      {/* Top Header & Inputs */}
      <div className="soft-bento-card p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-[#6355E8] text-[11px] font-mono font-bold uppercase tracking-wider border border-slate-900/[0.06]">
                <Sparkles className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>SEO · GEO · AEO Content Checker</span>
              </div>
              <p className="text-sm text-[#5B6475] leading-relaxed">
                Check how clearly your page is written for{' '}
                <strong className="text-[#171A24]">search engines (SEO)</strong>,{' '}
                <strong className="text-[#171A24]">AI summary tools (GEO)</strong>, and{' '}
                <strong className="text-[#171A24]">direct answer boxes (AEO)</strong>. URL fetching sends the address to our server to read the page&apos;s initial HTML; pasted text stays in your browser.
              </p>
            </div>

            {/* Clearly labeled sample buttons + Undo */}
            <div className="flex flex-wrap items-center gap-2">
              {previousSnapshot && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="soft-pill-secondary px-3 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer text-[#171A24]"
                >
                  <Undo2 className="w-3.5 h-3.5 text-[#6355E8]" />
                  <span>Undo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLoadPreset('samaxon')}
                className="soft-pill-secondary px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>Load Strong Example</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadPreset('weakSample')}
                className="soft-pill-secondary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Load Weak Example</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleRunLiveUrlAudit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-3">
                <label
                  htmlFor="geo-brand-input"
                  className="block text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold mb-1.5"
                >
                  Brand Name (Optional)
                </label>
                <input
                  id="geo-brand-input"
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Your Business"
                  className="soft-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="geo-query-input"
                  className="block text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold mb-1.5"
                >
                  Target Search Query (Optional)
                </label>
                <input
                  id="geo-query-input"
                  type="text"
                  value={targetQuery}
                  onChange={(e) => setTargetQuery(e.target.value)}
                  placeholder="e.g. web design studio in Delhi"
                  className="soft-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <div className="md:col-span-5">
                <label
                  htmlFor="geo-url-input"
                  className="block text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold mb-1.5"
                >
                  Fetch Live Website URL
                </label>
                <div className="flex gap-2">
                  <input
                    id="geo-url-input"
                    type="text"
                    value={targetUrl}
                    onChange={(e) => {
                      setTargetUrl(e.target.value);
                      if (urlError) setUrlError(null);
                    }}
                    placeholder="e.g. https://example.com"
                    className="soft-input w-full min-w-0 px-3.5 py-2.5 text-sm font-mono"
                    aria-invalid={Boolean(urlError)}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="soft-pill-primary px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Globe className="w-3.5 h-3.5" />
                    )}
                    <span>{loading ? `Fetching… ${elapsedSec}s` : 'Fetch URL'}</span>
                  </button>
                </div>
              </div>
            </div>

            {urlError && (
              <div
                role="alert"
                className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-xl font-medium"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{urlError}</span>
              </div>
            )}

            {/* Paste Content Area with clear limits & button */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="geo-content-textarea"
                  className="text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold flex items-center gap-1.5"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-[#6355E8]" />
                  <span>Page Content (Paste your own text or edit fetched headings)</span>
                </label>
                <span className="text-[11px] font-mono text-[#5B6475] font-semibold">
                  {pasteWordCount} {pasteWordCount === 1 ? 'word' : 'words'} · {rawContent.length.toLocaleString()} / {MAX_PASTE_CHARS.toLocaleString()} chars
                </span>
              </div>
              <textarea
                id="geo-content-textarea"
                value={rawContent}
                maxLength={MAX_PASTE_CHARS}
                onChange={(e) => {
                  setRawContent(e.target.value);
                  if (fetchedMeta) setFetchedMeta(null);
                  if (e.target.value.trim()) {
                    setPresetKind('manual');
                  } else if (!fetchedMeta) {
                    setHasAnalyzed(false);
                    setPresetKind('none');
                  }
                }}
                rows={7}
                className="soft-input w-full p-4 text-xs sm:text-sm font-mono leading-relaxed"
                placeholder="Paste your page headings, paragraphs, FAQs, and concrete facts here (up to 25,000 characters)..."
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-[#687082]">
                  {presetKind === 'live'
                    ? 'Showing headings and summary read from the page HTML (before scripts run).'
                    : presetKind === 'weak'
                    ? 'Currently viewing the weak example (intentionally low score).'
                    : presetKind === 'strong'
                    ? 'Currently viewing the strong SamaXon example.'
                    : 'Checks update immediately after you paste text and click Analyze Text.'}
                </p>
                <button
                  type="button"
                  onClick={handleAnalyzePastedContent}
                  className="soft-pill-secondary px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer text-[#171A24]"
                >
                  <Search className="w-3.5 h-3.5 text-[#6355E8]" />
                  <span>Analyze Text</span>
                </button>
              </div>
            </div>

            {statusNotice && (
              <div
                className={`flex items-start gap-2 text-xs px-3.5 py-2.5 rounded-xl font-medium border ${
                  statusNotice.type === 'success'
                    ? 'text-[#065F46] bg-[#10B981]/10 border-[#10B981]/25'
                    : statusNotice.type === 'warn'
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-[#3730A3] bg-[#6355E8]/8 border-[#6355E8]/20'
                }`}
              >
                {statusNotice.type === 'warn' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                ) : statusNotice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#10B981] mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 shrink-0 text-[#6355E8] mt-0.5" />
                )}
                <span>{statusNotice.text}</span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* C20: Clean empty state before any input is analyzed */}
      {!report ? (
        <div className="soft-card-elevated p-8 sm:p-12 rounded-3xl text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#6355E8]/10 text-[#6355E8] flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#171A24]">
            Ready when you are
          </h3>
          <p className="text-sm text-[#5B6475] max-w-xl mx-auto leading-relaxed">
            Fetch a live website URL, paste your page copy above, or load one of the labeled examples to see your rule-based SEO, GEO, and AEO scores, checklist findings, and optional schema / <code className="font-mono text-[#171A24]">llms.txt</code> builders.
          </p>
          <p className="text-xs text-[#687082]">
            Guidelines used in scoring: at least {MIN_CONTENT_WORDS} words for depth and {ANSWER_BLOCK_MIN_WORDS}–{ANSWER_BLOCK_MAX_WORDS} words for direct-answer paragraphs.
          </p>
        </div>
      ) : (
        <>
          {/* Sample / Source Banner */}
          {(presetKind === 'weak' || presetKind === 'strong') && (
            <div
              className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex flex-wrap items-center justify-between gap-2 border ${
                presetKind === 'weak'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-[#6355E8]/8 border-[#6355E8]/20 text-[#3730A3]'
              }`}
            >
              <span>
                {presetKind === 'weak'
                  ? 'Viewing Weak Sample ("Acme Web Co") — intentionally low score for comparison.'
                  : 'Viewing Strong Sample ("SamaXon") — replace with your own website details before downloading files.'}
              </span>
              {previousSnapshot && (
                <button type="button" onClick={handleUndo} className="underline font-bold cursor-pointer">
                  Restore previous
                </button>
              )}
            </div>
          )}

          {/* Tri-Engine Score Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <PillarScoreCard
              label="Combined Score"
              sub="Average of the 3 rule-based checks below"
              score={report.overallCombinedScore}
              accent="bg-[#6355E8]"
            />
            <PillarScoreCard
              label="1. Search (SEO)"
              sub="Query coverage, depth & headings"
              score={report.seoScore}
              accent="bg-[#10B981]"
            />
            <PillarScoreCard
              label="2. AI Citations (GEO)"
              sub="Concrete facts, links & schema"
              score={report.geoScore}
              accent="bg-[#6355E8]"
            />
            <PillarScoreCard
              label="3. Direct Answers (AEO)"
              sub={`Question headings & ${ANSWER_BLOCK_MIN_WORDS}–${ANSWER_BLOCK_MAX_WORDS} word answers`}
              score={report.aeoScore}
              accent="bg-[#38BDF8]"
            />
          </div>

          {/* Fetched Page Details Strip (kept separate from content word count) */}
          {fetchedMeta && (
            <div className="soft-card-elevated p-4 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[11px] text-[#687082] block">Page Title</span>
                <span className="font-semibold text-[#171A24] line-clamp-1">{fetchedMeta.title || 'Not found'}</span>
              </div>
              <div>
                <span className="text-[11px] text-[#687082] block">Words (Initial HTML)</span>
                <span className="font-semibold text-[#171A24]">
                  {fetchedMeta.fullPageWordCount !== null ? `${fetchedMeta.fullPageWordCount} words` : 'Not available'}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#687082] block">Headings Found</span>
                <span className="font-semibold text-[#171A24]">
                  H1: {fetchedMeta.h1Count} · H2: {fetchedMeta.h2Count} · H3: {fetchedMeta.h3Count}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#687082] block">Structured Data</span>
                <span className="font-semibold text-[#171A24] line-clamp-1">
                  {fetchedMeta.schemaTypes.length > 0 ? fetchedMeta.schemaTypes.join(', ') : 'None found'}
                </span>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <SlidingPillTrack
            items={[
              { id: 'overview', label: 'Findings Summary', icon: Layers },
              { id: 'geo', label: 'GEO Checks', icon: Bot },
              { id: 'aeo', label: 'AEO Checks', icon: MessageSquareQuote },
              { id: 'seo', label: 'SEO Checks', icon: Search },
              { id: 'generator', label: 'llms.txt & FAQ Schema', icon: Code2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return {
                id: tab.id as any,
                label: tab.label,
                icon: (
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#6355E8]' : 'text-[#8C95A6]'}`} />
                ),
              };
            })}
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as any)}
            ariaLabel="SEO, GEO and AEO results tabs"
            insetY={8}
            trackClassName="p-2 rounded-[24px] bg-[#E9ECF1] shadow-[inset_0_2px_5px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.85)] flex items-center gap-1.5 overflow-x-auto sx-modal-scroll"
            pillClassName="rounded-2xl bg-white shadow-[0_6px_16px_-4px_rgba(23,26,36,0.1),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
            buttonClassName="px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0"
            activeButtonClassName="text-[#171A24]"
            inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
          />

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 soft-bento-card p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/[0.06] pb-4">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#171A24]">
                      Content Checklist
                    </h3>
                    <p className="text-xs text-[#5B6475]">
                      Practical checks based on your text and headings (not live search rankings).
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white text-[#6355E8] border border-slate-900/[0.06]">
                    {report.findings.filter((f) => f.status === 'pass').length} / {report.findings.length} Passed
                  </span>
                </div>

                <div className="space-y-3.5">
                  {report.findings.map((item, idx) => (
                    <div key={idx} className="soft-card-elevated p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md shrink-0 ${
                              item.pillar === 'SEO'
                                ? 'bg-[#10B981]/10 text-[#059669]'
                                : item.pillar === 'GEO'
                                ? 'bg-[#6355E8]/10 text-[#6355E8]'
                                : 'bg-[#38BDF8]/15 text-[#0284C7]'
                            }`}
                          >
                            {item.pillar}
                          </span>
                          <h4 className="font-display font-bold text-sm text-[#171A24]">{item.title}</h4>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold shrink-0 ${
                            item.status === 'pass'
                              ? 'text-[#059669]'
                              : item.status === 'warn'
                              ? 'text-[#D97706]'
                              : item.status === 'info'
                              ? 'text-[#6355E8]'
                              : 'text-[#DC2626]'
                          }`}
                        >
                          {item.status === 'pass' ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                            </>
                          ) : item.status === 'info' ? (
                            <>
                              <Info className="w-3.5 h-3.5" /> Optional
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-3.5 h-3.5" />{' '}
                              {item.status === 'warn' ? 'Could Improve' : 'Needs Attention'}
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B6475] leading-relaxed">{item.detail}</p>
                      <div className="pt-1.5 border-t border-slate-900/[0.06] flex items-start gap-2 text-xs text-[#171A24]">
                        <ArrowRight className="w-3.5 h-3.5 text-[#6355E8] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#6355E8]">Suggestion:</strong> {item.recommendation}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="soft-bento-card p-6 sm:p-7 space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-slate-900/[0.06] pb-4">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-900/[0.06] flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5 text-[#6355E8]" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#171A24]">
                        How Scores Work
                      </h3>
                      <span className="text-[11px] text-[#5B6475]">
                        Rule-based check — does not call any live AI service
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed bg-[#6355E8]/[0.06] border border-[#6355E8]/20 p-4 rounded-2xl">
                    These scores measure practical signals in the text you provide or that we read from the page&apos;s initial HTML. They do not represent actual rankings or citations in ChatGPT, Perplexity, or search engines.
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-900/[0.06]">
                    <span className="text-[11px] uppercase tracking-wider text-[#5B6475] font-bold block">
                      Numbers &amp; Claims Found
                    </span>
                    {report.summary.extractedFactualClaims.length === 0 ? (
                      <p className="text-xs text-[#687082]">
                        No numeric claims detected in the analyzed copy.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {report.summary.extractedFactualClaims.map((claim, i) => (
                          <li key={i} className="text-xs text-[#5B6475] flex items-start gap-2 leading-relaxed">
                            <span className="text-[#6355E8] font-bold">•</span>
                            <span>{claim}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {report.summary.detectedTopics.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-900/[0.06]">
                      <span className="text-[11px] uppercase tracking-wider text-[#5B6475] font-bold block">
                        Identified Signals
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {report.summary.detectedTopics.map((topic, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-900/[0.08] text-[11px] text-[#374151] font-medium"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GEO */}
          {activeTab === 'geo' && (
            <div className="soft-bento-card p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-900/[0.06] pb-4">
                <h3 className="text-xl font-display font-bold text-[#171A24]">
                  Generative Engine Checks (GEO)
                </h3>
                <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
                  Clear facts, named details, and reference links make pages easier for AI summary tools to read accurately.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="soft-card-elevated p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#5B6475]">Concrete Facts</span>
                    <BarChart3 className="w-4 h-4 text-[#6355E8]" />
                  </div>
                  <div className="text-2xl font-display font-bold text-[#171A24]">
                    {report.metrics.statisticFactCount}
                  </div>
                  <p className="text-xs text-[#5B6475]">
                    Target: 4 or more clear numbers (prices, timings, percentages).
                  </p>
                </div>

                <div className="soft-card-elevated p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#5B6475]">Structured Data Types</span>
                    <Cpu className="w-4 h-4 text-[#6355E8]" />
                  </div>
                  <div className="text-2xl font-display font-bold text-[#171A24]">
                    {report.metrics.schemaTypesDetected.length}
                  </div>
                  <p className="text-xs text-[#5B6475]">
                    {report.metrics.schemaTypesDetected.length > 0
                      ? report.metrics.schemaTypesDetected.join(', ')
                      : 'None detected in the analyzed page or text.'}
                  </p>
                </div>

                <div className="soft-card-elevated p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#5B6475]">Links &amp; References</span>
                    <ShieldCheck className="w-4 h-4 text-[#6355E8]" />
                  </div>
                  <div className="text-2xl font-display font-bold text-[#171A24]">
                    {report.metrics.citationLinkCount}
                  </div>
                  <p className="text-xs text-[#5B6475]">
                    Supporting links, reports, or references to <code className="font-mono">llms.txt</code>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AEO */}
          {activeTab === 'aeo' && (
            <div className="soft-bento-card p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-900/[0.06] pb-4">
                <h3 className="text-xl font-display font-bold text-[#171A24]">
                  Direct Answer Checks (AEO)
                </h3>
                <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
                  Short, self-contained answers of {ANSWER_BLOCK_MIN_WORDS}–{ANSWER_BLOCK_MAX_WORDS} words placed right under question headings help readers and answer boxes find clear facts quickly.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="soft-card-elevated p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#5B6475]">Question Headings</span>
                    <HelpCircle className="w-4 h-4 text-[#0284C7]" />
                  </div>
                  <div className="text-2xl font-display font-bold text-[#171A24]">
                    {report.metrics.questionHeadingCount}
                  </div>
                  <p className="text-xs text-[#5B6475]">
                    Headings phrased as real visitor questions.
                  </p>
                </div>

                <div className="soft-card-elevated p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#5B6475]">
                      {ANSWER_BLOCK_MIN_WORDS}–{ANSWER_BLOCK_MAX_WORDS} Word Answers
                    </span>
                    <MessageSquareQuote className="w-4 h-4 text-[#0284C7]" />
                  </div>
                  <div className="text-2xl font-display font-bold text-[#171A24]">
                    {report.metrics.directAnswerBlockCount}
                  </div>
                  <p className="text-xs text-[#5B6475]">
                    Paragraphs inside our single {ANSWER_BLOCK_MIN_WORDS}–{ANSWER_BLOCK_MAX_WORDS} word guideline.
                  </p>
                </div>

                <div className="soft-card-elevated p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#5B6475]">Average Sentence Length</span>
                    <BookOpen className="w-4 h-4 text-[#0284C7]" />
                  </div>
                  <div className="text-2xl font-display font-bold text-[#171A24]">
                    {report.metrics.avgWordsPerSentence} {report.metrics.avgWordsPerSentence === 1 ? 'word' : 'words'}
                  </div>
                  <p className="text-xs text-[#5B6475]">
                    Aim for roughly 11–24 words per sentence for easy reading.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SEO */}
          {activeTab === 'seo' && (
            <div className="soft-bento-card p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-900/[0.06] pb-4">
                <h3 className="text-xl font-display font-bold text-[#171A24]">
                  Search Fundamentals (SEO)
                </h3>
                <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
                  Core page structure metrics behind the SEO score above.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Word Count', value: report.metrics.wordCount, target: `${MIN_CONTENT_WORDS}+ words` },
                  { label: 'Headings Found', value: report.metrics.totalHeadingCount, target: '3+ headings' },
                  { label: 'Schema Types', value: report.metrics.schemaTypesDetected.length, target: 'Organization / FAQ' },
                  { label: 'Sentences', value: report.metrics.sentenceCount, target: 'Clear structure' },
                ].map((stat, i) => (
                  <div key={i} className="soft-card-elevated p-4">
                    <span className="text-[11px] font-mono text-[#8C95A6] block">{stat.label}</span>
                    <span className="text-2xl font-display font-bold text-[#171A24] mt-1 block">
                      {stat.value}
                    </span>
                    <span className="text-[11px] font-mono text-[#6355E8] mt-1 block">
                      Target: {stat.target}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: GENERATORS */}
          {activeTab === 'generator' && (
            <div className="space-y-8">
              {/* llms.txt */}
              <div className="soft-bento-card p-6 sm:p-8 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-4">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#171A24] flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-[#6355E8]" />
                      <span>/llms.txt Draft Generator</span>
                    </h3>
                    <span className="text-xs text-[#5B6475]">
                      Uses only the brand, URL, facts, and Q&amp;As currently entered above. Review before publishing.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(generatedLlmsTxt, 'llms-txt')}
                    className="soft-pill-primary px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedSection === 'llms-txt' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy llms.txt</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-4 bg-[#171A24] text-[#F8FAFC] rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed max-h-72">
                  {generatedLlmsTxt}
                </pre>
                <p className="text-xs text-[#5B6475]">
                  Place this file at <code className="font-mono text-[#171A24]">/llms.txt</code> on your website root if you want to publish a short plain-text summary for AI tools.
                </p>
              </div>

              {/* FAQPage Schema Builder */}
              <div className="soft-bento-card p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-4">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#171A24] flex items-center gap-2">
                      <Code2 className="w-5 h-5 text-[#6355E8]" />
                      <span>FAQPage Structured Data Builder</span>
                    </h3>
                    <span className="text-xs text-[#5B6475]">
                      Helps search engines understand your Q&amp;A pairs. Rich search results are never guaranteed.
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={faqItems.length === 0}
                    onClick={() => copyToClipboard(generatedFaqJsonLd, 'faq-schema')}
                    className="soft-pill-primary px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {copiedSection === 'faq-schema' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy JSON-LD</span>
                      </>
                    )}
                  </button>
                </div>

                {faqItems.length === 0 ? (
                  <p className="text-xs text-[#687082] p-4 rounded-2xl bg-[#F4F5F8] border border-slate-900/[0.06]">
                    No Q&amp;A pairs added yet. Add your own questions and answers below to generate schema code for your website.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {faqItems.map((item, idx) => (
                      <div key={idx} className="soft-card-elevated p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <span className="text-xs font-mono text-[#6355E8] font-bold">
                            Q{idx + 1}: {item.q}
                          </span>
                          <p className="text-xs text-[#5B6475]">{item.a}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFaqItem(idx)}
                          className="text-xs text-[#EF5B5B] hover:underline font-mono shrink-0 cursor-pointer font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={addFaqItem} noValidate className="soft-card-elevated p-5 space-y-3">
                  <span className="text-xs font-mono font-bold text-[#6355E8] uppercase block">
                    Add Question &amp; Answer Pair
                  </span>
                  <input
                    ref={faqQRef}
                    type="text"
                    value={newFaqQ}
                    onChange={(e) => {
                      setNewFaqQ(e.target.value);
                      if (faqError) setFaqError(null);
                    }}
                    placeholder="Question (e.g. How long does delivery take?)"
                    className="soft-input w-full px-3.5 py-2.5 text-xs"
                  />
                  <textarea
                    ref={faqARef}
                    value={newFaqA}
                    onChange={(e) => {
                      setNewFaqA(e.target.value);
                      if (faqError) setFaqError(null);
                    }}
                    rows={2}
                    placeholder={`Direct answer (${ANSWER_BLOCK_MIN_WORDS}–${ANSWER_BLOCK_MAX_WORDS} words works well for clarity)`}
                    className="soft-input w-full px-3.5 py-2.5 text-xs"
                  />
                  {faqError && (
                    <p role="alert" className="text-xs text-rose-600 font-medium">
                      {faqError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="soft-pill-secondary px-4 py-2 text-xs font-mono font-bold cursor-pointer"
                  >
                    + Add Q&amp;A to Schema
                  </button>
                </form>

                {faqItems.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono text-[#5B6475] uppercase block font-semibold">
                      Generated JSON-LD Snippet:
                    </span>
                    <pre className="p-4 bg-[#171A24] text-[#F8FAFC] rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed max-h-60">
                      {generatedFaqJsonLd}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Action Card */}
          <div className="soft-bento-card p-8 sm:p-10 relative overflow-hidden">
            <div className="max-w-3xl space-y-4 relative z-10">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white text-[#6355E8] text-xs font-mono font-bold uppercase tracking-wider border border-slate-900/[0.06]">
                <Wrench className="w-3.5 h-3.5" />
                <span>Need Help Implementing?</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#171A24]">
                Want help improving {brandName.trim() || 'your website'} for search &amp; AI answers?
              </h3>
              <p className="text-[#5B6475] text-sm sm:text-base leading-relaxed">
                We can help add structured data, clear question-and-answer sections, and an <code className="font-mono text-[#171A24]">/llms.txt</code> file tailored to your actual business details.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleRequestFixPlan}
                  className="soft-pill-primary px-7 py-3.5 font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <span>Request a Fix Plan →</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
