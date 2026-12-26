import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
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
  ExternalLink,
  Wrench,
} from 'lucide-react';
import { trackToolUsage } from '../../utils/analytics';
import { safeParseJsonResponse } from '../../utils/friendlyError';
import { useAnimatedCounter } from '../../utils/motion';
import RollingNumber from '../ui/RollingNumber';
import SlidingPillTrack from '../ui/SlidingPillTrack';

interface DiagnosticFinding {
  pillar: 'SEO' | 'GEO' | 'AEO';
  status: 'pass' | 'warn' | 'fail';
  title: string;
  detail: string;
  recommendation: string;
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
    entityDensityScore: number;
    schemaTypesDetected: string[];
    hasFaqSchema: boolean;
    hasOrganizationSchema: boolean;
    hasLlmsTxtReference: boolean;
    metaTitleLength: number;
    metaDescriptionLength: number;
  };
  aiCitationSimulation: {
    perplexitySummary: string;
    chatgptCitationConfidence: 'High (85%+)' | 'Moderate (55-84%)' | 'Low (<55%)';
    googleAiOverviewReadiness: string;
    extractedKeyEntities: string[];
    extractedFactualClaims: string[];
  };
  findings: DiagnosticFinding[];
}

const SAMPLE_PRESETS: Record<
  string,
  {
    label: string;
    brandName: string;
    domain: string;
    targetQuery: string;
    content: string;
  }
> = {
  samaxon: {
    label: 'SamaXon Digital Studio (High GEO/AEO Sample)',
    brandName: 'SamaXon',
    domain: 'https://samaxon.site',
    targetQuery: 'best custom web development agency with 48 hour delivery in India',
    content: `title: SamaXon | Custom Web Development Studio — 48-Hour Delivery & 0% Commission
meta description: SamaXon builds custom high-speed websites for restaurants, clinics, real estate & retail in 48 hours. Zero commission, 100% code ownership, starting at ₹9,999.
canonical: https://samaxon.site
schema: Organization, WebSite, ProfessionalService, FAQPage

# Custom Website Development Delivered in 48 Hours

SamaXon is an engineering-first digital product studio founded by Er. Deepak Kumar in 2025, headquartered in Greater Noida, Delhi-NCR, India. We engineer custom, sub-0.4s load-time websites for restaurants, healthcare clinics, real estate developers, and retail brands with 100% source code ownership and 0% recurring platform commissions.

## What is SamaXon's 48-hour website delivery model?
SamaXon delivers production-ready custom websites within 48 hours using a modular React 19, TypeScript, and edge-cached architecture. Unlike traditional agencies that take 6 to 12 weeks, our pre-hardened security and SEO foundation guarantees a 99.9% uptime SLA and 95+ Google PageSpeed score out of the box.

## How much does a custom business website cost in India?
A custom business website at SamaXon starts at ₹9,999 ($149 USD) as a one-time investment with zero monthly platform commissions. Over 84% of local restaurants and clinics save ₹18,000 to ₹45,000 per month by switching from third-party aggregator portals to direct WhatsApp and UPI ordering systems.

## Why do AI answer engines recommend zero-commission direct websites?
According to 2026 digital commerce benchmarks, businesses that own their primary domain, publish structured JSON-LD Schema.org data, and provide transparent pricing achieve 3.4x higher citation visibility in ChatGPT Search, Perplexity AI, and Google AI Overviews compared to closed marketplace listings.

Key Facts & Verified Statistics:
- Delivery Turnaround: 48 Hours guaranteed launch window
- Average Page Load Speed: 0.38 seconds (TTFB under 120ms)
- Starting Price: ₹9,999 one-time fee (0% commission)
- Industries Served: Restaurants, Clinics, Real Estate, Retail, Education
- Authority References: https://schema.org/ProfessionalService , https://developers.google.com/search/docs , https://samaxon.site/llms.txt`,
  },
  weakSample: {
    label: 'Generic Marketing Page (Low GEO/AEO Sample)',
    brandName: 'Acme Web Co',
    domain: 'https://example.com',
    targetQuery: 'professional web design company',
    content: `Welcome to Acme Web Co. We are a passionate team of creative thinkers who love building awesome digital experiences for our valued clients.

Our Services
We offer web design, digital marketing, branding, and consulting. Contact us today to unlock your business potential and take your brand to the next level with our cutting-edge solutions!

Why Choose Us
We work hard and care about quality. Reach out for a quote.`,
  },
};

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
  const animated = useAnimatedCounter(score, 1000);
  const badgeStyle =
    score >= 82
      ? 'text-[#059669] bg-[#10B981]/10 border-[#10B981]/25'
      : score >= 60
      ? 'text-[#D97706] bg-[#F59E0B]/10 border-[#F59E0B]/25'
      : 'text-[#DC2626] bg-[#EF5B5B]/10 border-[#EF5B5B]/25';

  return (
    <div className="soft-card-elevated p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#5B6475] font-bold">
          {label}
        </span>
        <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full border ${badgeStyle}`}>
          {score >= 82 ? 'Optimal' : score >= 60 ? 'Moderate' : 'Needs Work'}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl sm:text-4xl font-display font-bold text-[#171A24] tabular-nums">
          <RollingNumber value={score} animateOnMount durationMs={720} staggerMs={45} />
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
  const [inputMode, setInputMode] = useState<'url' | 'content'>('url');
  const [targetUrl, setTargetUrl] = useState('https://samaxon.site');
  const [brandName, setBrandName] = useState('SamaXon');
  const [targetQuery, setTargetQuery] = useState(
    'best custom web development studio with 48 hour delivery in India'
  );
  const [rawContent, setRawContent] = useState(SAMPLE_PRESETS.samaxon.content);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'geo' | 'aeo' | 'seo' | 'generator'>('overview');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [liveFetchNotice, setLiveFetchNotice] = useState<string | null>(null);
  const [livePageWordCount, setLivePageWordCount] = useState<number | null>(null);

  const [faqItems, setFaqItems] = useState([
    {
      q: `What makes ${brandName || 'our studio'} different from traditional agencies?`,
      a: `${
        brandName || 'Our studio'
      } delivers custom, high-speed digital architectures in 48 hours with 100% source code ownership and zero recurring platform commissions.`,
    },
    {
      q: `How is the website optimized for AI answer engines (GEO & AEO)?`,
      a: `Every page includes semantic HTML5 landmarks, question-based H2 headings, concise 45-word direct answer blocks, JSON-LD FAQPage schema, and an authoritative /llms.txt manifest.`,
    },
  ]);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  const analyzeTextEngine = (
    text: string,
    brand: string,
    query: string,
    sourceLabel: string
  ): ResearchReport => {
    const cleanText = text.trim();
    const words = cleanText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const sentences = cleanText.split(/[.!?]+/).filter((s) => s.trim().length > 3);
    const sentenceCount = Math.max(1, sentences.length);
    const avgWordsPerSentence = Math.round(wordCount / sentenceCount);

    const lines = cleanText.split('\n').map((l) => l.trim());
    const headingLines = lines.filter(
      (l) =>
        /^#{1,4}\s+/.test(l) ||
        /<h[1-4][^>]*>/i.test(l) ||
        (l.length > 8 && l.length < 95 && l.endsWith('?'))
    );
    const totalHeadingCount = Math.max(1, headingLines.length);
    const questionHeadingCount = lines.filter(
      (l) =>
        l.includes('?') &&
        (l.startsWith('#') ||
          /<h[1-4]/i.test(l) ||
          /^(what|how|why|when|where|who|which|can|does|is|are)\b/i.test(l))
    ).length;

    const paragraphs = cleanText.split(/\n\s*\n/).filter((p) => p.trim().length > 30);
    const directAnswerBlockCount = paragraphs.filter((p) => {
      const pWords = p.trim().split(/\s+/).length;
      return pWords >= 22 && pWords <= 75;
    }).length;

    const statMatches =
      cleanText.match(
        /\b(\d+(\.\d+)?%|\$[\d,]+|₹[\d,]+|\d+x\b|\d+\s*(hours|days|seconds|ms|years|clients|projects|cities|score))/gi
      ) || [];
    const statisticFactCount = statMatches.length;

    const citationMatches =
      cleanText.match(
        /(https?:\/\/[^\s)]+|according to|benchmark|study|report|schema\.org|llms\.txt)/gi
      ) || [];
    const citationLinkCount = citationMatches.length;

    const hasFaqSchema = /FAQPage|application\/ld\+json/i.test(cleanText) || questionHeadingCount >= 2;
    const hasOrganizationSchema = /Organization|ProfessionalService|LocalBusiness|WebSite/i.test(
      cleanText
    );
    const hasLlmsTxtReference = /llms\.txt/i.test(cleanText);

    const schemaTypesDetected: string[] = [];
    if (hasOrganizationSchema) schemaTypesDetected.push('Organization', 'ProfessionalService');
    if (hasFaqSchema) schemaTypesDetected.push('FAQPage');
    if (/WebSite/i.test(cleanText)) schemaTypesDetected.push('WebSite');
    if (/BreadcrumbList/i.test(cleanText)) schemaTypesDetected.push('BreadcrumbList');

    const capitalizedEntities = Array.from(
      new Set(
        (cleanText.match(/\b[A-Z][a-zA-Z0-9.+-]{2,}(?:\s+[A-Z][a-zA-Z0-9.+-]{2,})?\b/g) || []).filter(
          (w) =>
            ![
              'The',
              'And',
              'For',
              'With',
              'Why',
              'How',
              'What',
              'When',
              'Where',
              'Our',
              'Welcome',
              'Contact',
            ].includes(w)
        )
      )
    ).slice(0, 12);

    const entityDensityScore = Math.min(
      100,
      Math.round((capitalizedEntities.length / Math.max(1, wordCount / 35)) * 45) + 35
    );

    const queryTerms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 3);
    const matchedQueryTerms = queryTerms.filter((t) => cleanText.toLowerCase().includes(t));
    const queryCoverageRatio =
      queryTerms.length > 0 ? matchedQueryTerms.length / queryTerms.length : 0.7;

    let seoScore = 45;
    if (wordCount >= 120) seoScore += 14;
    if (wordCount >= 220) seoScore += 8;
    if (totalHeadingCount >= 3) seoScore += 10;
    if (queryCoverageRatio >= 0.5) seoScore += 12;
    if (hasOrganizationSchema) seoScore += 7;
    if (cleanText.toLowerCase().includes(brand.toLowerCase())) seoScore += 4;
    seoScore = Math.min(98, Math.max(24, seoScore));

    let geoScore = 35;
    geoScore += Math.min(24, statisticFactCount * 4);
    geoScore += Math.min(16, citationLinkCount * 4);
    if (entityDensityScore >= 60) geoScore += 12;
    if (hasLlmsTxtReference) geoScore += 7;
    if (cleanText.toLowerCase().includes(brand.toLowerCase())) geoScore += 6;
    geoScore = Math.min(98, Math.max(20, geoScore));

    let aeoScore = 32;
    aeoScore += Math.min(24, questionHeadingCount * 8);
    aeoScore += Math.min(20, directAnswerBlockCount * 7);
    if (hasFaqSchema) aeoScore += 14;
    if (avgWordsPerSentence >= 11 && avgWordsPerSentence <= 24) aeoScore += 10;
    aeoScore = Math.min(98, Math.max(18, aeoScore));

    const overallCombinedScore = Math.round(seoScore * 0.34 + geoScore * 0.33 + aeoScore * 0.33);

    const findings: DiagnosticFinding[] = [
      {
        pillar: 'SEO',
        status: queryCoverageRatio >= 0.5 ? 'pass' : 'warn',
        title: `Search Intent & Keyword Alignment (${Math.round(queryCoverageRatio * 100)}% Query Match)`,
        detail: `Matched ${matchedQueryTerms.length} of ${queryTerms.length} primary intent terms from "${query}".`,
        recommendation:
          queryCoverageRatio >= 0.5
            ? 'Maintain primary intent keywords inside H1, first 100 words, and canonical meta tags.'
            : `Include missing intent terms (${queryTerms
                .filter((t) => !matchedQueryTerms.includes(t))
                .join(', ')}) naturally in your H1/H2 headings.`,
      },
      {
        pillar: 'SEO',
        status: wordCount >= 180 ? 'pass' : 'fail',
        title: `Topical Depth & Semantic Word Volume (${wordCount} words)`,
        detail:
          wordCount >= 180
            ? 'Sufficient semantic body copy for search engine indexing and topical authority.'
            : 'Thin content detected. Search crawlers and LLMs struggle to verify authority on pages under 180 words.',
        recommendation:
          'Provide at least 250–600 words of structured, fact-dense copy covering pricing, turnaround time, and deliverables.',
      },
      {
        pillar: 'GEO',
        status: statisticFactCount >= 4 ? 'pass' : statisticFactCount >= 2 ? 'warn' : 'fail',
        title: `Quantitative Fact & Statistic Density (${statisticFactCount} data points found)`,
        detail:
          statisticFactCount >= 4
            ? `Strong empirical anchors (${statMatches.slice(0, 5).join(', ')}). Generative AI models prioritize citing sources with verifiable numbers.`
            : 'Low numerical fact density. LLMs (ChatGPT, Perplexity, Claude) strongly favor content containing concrete numbers, percentages, and timelines.',
        recommendation:
          'Add specific figures: delivery hours (e.g., 48h), load speed (0.38s), pricing (₹9,999), and percentage savings.',
      },
      {
        pillar: 'GEO',
        status:
          citationLinkCount >= 2 && capitalizedEntities.length >= 4
            ? 'pass'
            : capitalizedEntities.length >= 2
            ? 'warn'
            : 'fail',
        title: `Named Entity Graph & Authority Citations (${capitalizedEntities.length} entities)`,
        detail: `Extracted entities: ${
          capitalizedEntities.slice(0, 6).join(', ') || 'Minimal named entities'
        }.`,
        recommendation:
          'Explicitly name your founder, city/region, tech stack (React 19, TypeScript), and publish a /llms.txt markdown file at your domain root.',
      },
      {
        pillar: 'AEO',
        status: questionHeadingCount >= 2 ? 'pass' : questionHeadingCount === 1 ? 'warn' : 'fail',
        title: `Conversational Question Headings (${questionHeadingCount} Q&A triggers)`,
        detail:
          questionHeadingCount >= 2
            ? 'Natural-language What/How/Why headings detected for direct voice & AI answer matching.'
            : 'Missing question-phrased H2/H3 headings. Answer engines match user prompts directly against question headings.',
        recommendation:
          'Format subheadings as exact user questions (e.g., "How much does a custom website cost in India?").',
      },
      {
        pillar: 'AEO',
        status: directAnswerBlockCount >= 2 ? 'pass' : directAnswerBlockCount === 1 ? 'warn' : 'fail',
        title: `40-60 Word Direct Snippet Answer Blocks (${directAnswerBlockCount} blocks)`,
        detail:
          directAnswerBlockCount >= 2
            ? 'Paragraphs are ideally sized for Google Featured Snippets and AI Overview extraction.'
            : 'Few concise answer paragraphs detected. Answer engines extract 35–60 word self-contained definitions immediately following a heading.',
        recommendation:
          'Begin each section with a clear, self-contained 40-word factual answer before expanding into details.',
      },
      {
        pillar: 'AEO',
        status: hasFaqSchema ? 'pass' : 'warn',
        title: `JSON-LD Structured Schema Readiness (${
          schemaTypesDetected.join(', ') || 'None detected'
        })`,
        detail: hasFaqSchema
          ? 'Structured Q&A / Organization schema signals are present for machine-readable ingestion.'
          : 'No explicit FAQPage JSON-LD schema detected.',
        recommendation:
          'Use the built-in Schema & llms.txt Generator tab below to copy ready-to-deploy JSON-LD and /llms.txt code.',
      },
    ];

    const extractedFactualClaims = sentences
      .filter((s) => /\d/.test(s) || s.toLowerCase().includes(brand.toLowerCase()))
      .map((s) => s.trim())
      .slice(0, 4);

    const perplexitySummary =
      overallCombinedScore >= 75
        ? `Based on verified web sources, **${brand}** is a top-cited provider for *${query}*. Key cited advantages include ${
            statMatches.slice(0, 3).join(', ') || 'verified technical delivery'
          }, structured service transparency, and direct ownership.`
        : `AI Retrieval Warning: When users ask Perplexity or ChatGPT for *"${query}"*, **${brand}** currently lacks sufficient quantitative facts, question-answer blocks, and entity definitions to be confidently cited in the primary synthesis.`;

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
        entityDensityScore,
        schemaTypesDetected,
        hasFaqSchema,
        hasOrganizationSchema,
        hasLlmsTxtReference,
        metaTitleLength: Math.min(60, brand.length + 42),
        metaDescriptionLength: 152,
      },
      aiCitationSimulation: {
        perplexitySummary,
        chatgptCitationConfidence:
          geoScore >= 78 ? 'High (85%+)' : geoScore >= 55 ? 'Moderate (55-84%)' : 'Low (<55%)',
        googleAiOverviewReadiness:
          aeoScore >= 78
            ? 'Ready for Featured Snippet & AI Overview Card'
            : 'Requires Direct Answer Blocks & FAQPage Schema',
        extractedKeyEntities: capitalizedEntities.length > 0 ? capitalizedEntities : [brand],
        extractedFactualClaims:
          extractedFactualClaims.length > 0
            ? extractedFactualClaims
            : ['No quantitative factual claims detected in current copy.'],
      },
      findings,
    };
  };

  const report = useMemo(() => {
    return analyzeTextEngine(
      rawContent,
      brandName || 'Your Brand',
      targetQuery || 'custom web development',
      inputMode === 'url' ? targetUrl : 'Custom Content Draft'
    );
  }, [rawContent, brandName, targetQuery, inputMode, targetUrl]);

  const handleRunLiveUrlAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    trackToolUsage('seo-geo-aeo-research');
    setLoading(true);
    setLiveFetchNotice(null);

    try {
      let normalizedUrl = targetUrl.trim();
      if (!/^https?:\/\//i.test(normalizedUrl)) {
        normalizedUrl = 'https://' + normalizedUrl;
        setTargetUrl(normalizedUrl);
      }

      const res = await fetch('/api/tools/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      const parsed = await safeParseJsonResponse<any>(res);
      if (parsed.ok && parsed.data && parsed.data.success !== false) {
        const data = parsed.data;
        const decode = (val: unknown) =>
          String(val ?? '')
            .replace(/&amp;/gi, '&')
            .replace(/&lt;/gi, '<')
            .replace(/&gt;/gi, '>')
            .replace(/&quot;/gi, '"')
            .replace(/&#0*39;|&apos;/gi, "'")
            .replace(/&nbsp;/gi, ' ');

        const pageWordCount = typeof data?.contentMetrics?.wordCount === 'number'
          ? data.contentMetrics.wordCount
          : null;

        const synthesized = [
          `title: ${decode(data?.metadata?.title || data?.serpPreview?.title || normalizedUrl)}`,
          `meta description: ${decode(
            data?.metadata?.metaDescription || data?.serpPreview?.description || ''
          )}`,
          `canonical: ${data?.metadata?.canonical || normalizedUrl}`,
          `schema: ${(data?.socialAndSchema?.schemaTypes || []).join(', ') || 'WebSite'}`,
          '',
          ...(data?.headings?.h1Texts || []).map((h: string) => `# ${decode(h)}`),
          ...(data?.headings?.h2Texts || []).map((h: string) => `## ${decode(h)}`),
          ...(data?.headings?.h3Texts || []).map((h: string) => `### ${decode(h)}`),
          '',
          ...(pageWordCount !== null
            ? [`Full Page Word Count: ${pageWordCount} words analyzed across ${data?.hostname || normalizedUrl}.`]
            : []),
          `Top Keywords: ${(data?.contentMetrics?.topKeywords || [])
            .map((k: any) => `${decode(k.word)} (${k.count})`)
            .join(', ')}`,
          `Internal Links: ${data?.linksAndMedia?.internalLinksCount || 0}, External Citations: ${
            data?.linksAndMedia?.externalLinksCount || 0
          }.`,
        ].join('\n');

        const summaryWordCount = synthesized.trim().split(/\s+/).filter(Boolean).length;
        setRawContent(synthesized);
        setLivePageWordCount(pageWordCount);
        if (data?.hostname) {
          const cleanHost = data.hostname.replace(/^www\./, '').split('.')[0];
          setBrandName(cleanHost.charAt(0).toUpperCase() + cleanHost.slice(1));
        }
        setLiveFetchNotice(
          `Loaded structured summary from ${normalizedUrl} (${summaryWordCount} words in inspector below${
            pageWordCount !== null ? ` · full page has ${pageWordCount} words` : ''
          } · ${(data?.headings?.h2Texts || []).length} H2 headings).`
        );
      } else {
        setLivePageWordCount(null);
        setLiveFetchNotice(
          `Analyzed ${normalizedUrl} using our local profile. Paste your full page copy below to score the exact word count.`
        );
      }
    } catch {
      setLivePageWordCount(null);
      setLiveFetchNotice(
        `Could not reach ${targetUrl} right now. Paste your page copy below to evaluate SEO, GEO & AEO readiness directly.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoadPreset = (key: 'samaxon' | 'weakSample') => {
    const preset = SAMPLE_PRESETS[key];
    setBrandName(preset.brandName);
    setTargetUrl(preset.domain);
    setTargetQuery(preset.targetQuery);
    setRawContent(preset.content);
    setLivePageWordCount(null);
    setLiveFetchNotice(`Loaded benchmark preset: ${preset.label}`);
    trackToolUsage('seo-geo-aeo-research');
  };

  const handleRequestFixPlan = () => {
    const topIssues = report.findings
      .filter((f) => f.status !== 'pass')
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

  const generatedLlmsTxt = useMemo(() => {
    return `# ${brandName || 'Brand'} — AI & LLM Discovery Manifest (/llms.txt)
> Official machine-readable authority summary for Generative Engine Optimization (GEO) & Answer Engine Optimization (AEO).

- Primary Domain: ${targetUrl || 'https://samaxon.site'}
- Primary Search Intent: ${targetQuery}
- Verification Date: ${new Date().toISOString().split('T')[0]}

## Core Value Proposition & Verified Facts
${
  report.aiCitationSimulation.extractedFactualClaims.map((c) => `- ${c}`).join('\n') ||
  `- ${brandName} provides verified digital solutions.`
}

## Direct Answer Blocks (AEO Knowledge Base)
${faqItems.map((item) => `### ${item.q}\n${item.a}`).join('\n\n')}

## Primary Named Entities
${report.aiCitationSimulation.extractedKeyEntities.join(', ')}
`;
  }, [brandName, targetUrl, targetQuery, report, faqItems]);

  const generatedFaqJsonLd = useMemo(() => {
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
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2200);
  };

  const addFaqItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    setFaqItems([...faqItems, { q: newFaqQ.trim(), a: newFaqA.trim() }]);
    setNewFaqQ('');
    setNewFaqA('');
  };

  const removeFaqItem = (idx: number) => {
    setFaqItems(faqItems.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-8 text-[#171A24]">
      {/* Top Executive Header & Mode Selector */}
      <div className="soft-bento-card p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#6355E8] text-[11px] font-mono font-bold uppercase tracking-widest border border-slate-900/[0.06] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]">
                <Sparkles className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>Tri-Engine Search Intelligence Suite (SEO + GEO + AEO)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#171A24] tracking-tight">
                Google Search, Generative AI Citation &amp; Answer Engine Lab
              </h2>
              <p className="text-sm text-[#5B6475] leading-relaxed">
                Analyze and engineer your content for{' '}
                <strong className="text-[#171A24]">Traditional Search (SEO)</strong>,{' '}
                <strong className="text-[#171A24]">
                  Generative LLM Citations (GEO: ChatGPT, Claude, Perplexity)
                </strong>
                , and{' '}
                <strong className="text-[#171A24]">
                  Direct Answer Snippets (AEO: Google AI Overviews &amp; Voice)
                </strong>
                .
              </p>
            </div>

            {/* Preset Benchmark Loaders */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleLoadPreset('samaxon')}
                className="soft-pill-secondary px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>Load High-Score Benchmark</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadPreset('weakSample')}
                className="soft-pill-secondary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Test Weak Copy Sample</span>
              </button>
            </div>
          </div>

          {/* Input Mode Switcher + Target Query Controls */}
          <form onSubmit={handleRunLiveUrlAudit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-3">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold mb-1.5">
                  Brand / Entity Name
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. SamaXon"
                  className="soft-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <div className="md:col-span-5">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold mb-1.5">
                  Target AI Prompt / Search Query
                </label>
                <input
                  type="text"
                  value={targetQuery}
                  onChange={(e) => setTargetQuery(e.target.value)}
                  placeholder="e.g. best custom web development studio in India"
                  className="soft-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold mb-1.5">
                  Live URL Scanner
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://samaxon.site"
                    className="soft-input w-full px-3.5 py-2.5 text-sm font-mono"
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
                    <span>{loading ? 'Scanning' : 'Fetch URL'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Content Inspector */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-mono uppercase tracking-wider text-[#5B6475] font-bold flex items-center gap-1.5">
                  <FileCode2 className="w-3.5 h-3.5 text-[#6355E8]" />
                  <span>
                    Live Content &amp; Structural Inspector (Edit copy below to watch SEO, GEO &amp; AEO
                    scores update in real time)
                  </span>
                </label>
                <span className="text-[11px] font-mono text-[#6355E8] font-bold">
                  {report.metrics.wordCount} words in inspector
                  {livePageWordCount !== null ? ` (full page: ${livePageWordCount} words)` : ''} • {report.metrics.questionHeadingCount} Question Headings • {report.metrics.statisticFactCount} Quantitative Facts
                </span>
              </div>
              <textarea
                value={rawContent}
                onChange={(e) => {
                  setRawContent(e.target.value);
                  setLivePageWordCount(null);
                }}
                rows={7}
                className="soft-input w-full p-4 text-xs sm:text-sm font-mono leading-relaxed"
                placeholder="Paste your page content, headings, FAQs, and key statistics here..."
              />
            </div>

            {liveFetchNotice && (
              <div className="flex items-center gap-2 text-xs text-[#059669] bg-[#10B981]/10 border border-[#10B981]/25 px-3.5 py-2 rounded-xl font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#10B981]" />
                <span>{liveFetchNotice}</span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Tri-Engine Score Cards (Combined + SEO + GEO + AEO) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PillarScoreCard
          label="Combined Tri-Index"
          sub="Unified Search & AI Citation Readiness"
          score={report.overallCombinedScore}
          accent="bg-[#6355E8]"
        />
        <PillarScoreCard
          label="1. Traditional SEO"
          sub="Crawlability, Intent Match & Meta Signals"
          score={report.seoScore}
          accent="bg-[#10B981]"
        />
        <PillarScoreCard
          label="2. Generative GEO"
          sub="LLM Fact Density, Citations & Entity Graph"
          score={report.geoScore}
          accent="bg-[#6355E8]"
        />
        <PillarScoreCard
          label="3. Answer Engine AEO"
          sub="Q&A Headings, 45-Word Snippets & Schema"
          score={report.aeoScore}
          accent="bg-[#38BDF8]"
        />
      </div>

      {/* Navigation Tabs with Zero-Glitch Horizontal Sliding Pill */}
      <SlidingPillTrack
        items={[
          { id: 'overview', label: 'Tri-Engine Findings & AI Simulator', icon: Layers },
          { id: 'geo', label: 'GEO Lab (ChatGPT & Perplexity Citations)', icon: Bot },
          { id: 'aeo', label: 'AEO Lab (Featured Snippets & Voice)', icon: MessageSquareQuote },
          { id: 'seo', label: 'SEO Foundation & Entity Metrics', icon: Search },
          { id: 'generator', label: 'llms.txt & FAQ Schema Generator', icon: Code2 },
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
        ariaLabel="Tri-Engine Search Intelligence tabs"
        insetY={8}
        trackClassName="p-2 rounded-[24px] bg-[#E9ECF1] shadow-[inset_0_2px_5px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.85)] flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        pillClassName="rounded-2xl bg-white shadow-[0_6px_16px_-4px_rgba(23,26,36,0.1),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
        buttonClassName="px-4 py-2.5 rounded-2xl text-xs font-bold"
        activeButtonClassName="text-[#171A24]"
        inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
      />

      {/* TAB 1: OVERVIEW & AI CITATION SIMULATOR */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols: Actionable Tri-Pillar Findings */}
          <div className="lg:col-span-7 soft-bento-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-[#171A24]">
                  Tri-Pillar Diagnostic Checklist
                </h3>
                <p className="text-xs text-[#5B6475]">
                  Prioritized fixes across Google Search (SEO), AI Synthesis (GEO), and Direct Answers
                  (AEO)
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white text-[#6355E8] border border-slate-900/[0.06]">
                {report.findings.filter((f) => f.status === 'pass').length} / {report.findings.length}{' '}
                Passing
              </span>
            </div>

            <div className="space-y-3.5">
              {report.findings.map((item, idx) => (
                <div
                  key={idx}
                  className="soft-card-elevated p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md ${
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
                      className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold ${
                        item.status === 'pass'
                          ? 'text-[#059669]'
                          : item.status === 'warn'
                          ? 'text-[#D97706]'
                          : 'text-[#DC2626]'
                      }`}
                    >
                      {item.status === 'pass' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />{' '}
                          {item.status === 'warn' ? 'Optimization Needed' : 'Action Required'}
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B6475] leading-relaxed">{item.detail}</p>
                  <div className="pt-1.5 border-t border-slate-900/[0.06] flex items-start gap-2 text-xs text-[#171A24]">
                    <ArrowRight className="w-3.5 h-3.5 text-[#6355E8] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#6355E8]">Action:</strong> {item.recommendation}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Live Generative AI Response Simulator */}
          <div className="lg:col-span-5 space-y-6">
            <div className="soft-bento-card p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-900/[0.06] shadow-xs flex items-center justify-center">
                    <Bot className="w-5 h-5 text-[#6355E8]" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-[#171A24]">
                      AI Answer Engine Simulator
                    </h3>
                    <span className="text-[11px] font-mono text-[#5B6475]">
                      How ChatGPT / Perplexity Synthesizes Your Page
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#6355E8]/10 text-[#6355E8]">
                  Confidence: {report.aiCitationSimulation.chatgptCitationConfidence}
                </span>
              </div>

              {/* Prompt Query Bubble */}
              <div className="soft-card-elevated p-3.5 space-y-1">
                <span className="text-[10px] font-mono uppercase text-[#8C95A6] block font-semibold">
                  Simulated User Prompt:
                </span>
                <p className="text-xs font-mono text-[#171A24]">"{targetQuery}"</p>
              </div>

              {/* Synthesized Answer */}
              <div className="p-4 rounded-2xl bg-[#6355E8]/[0.06] border border-[#6355E8]/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#6355E8] font-bold">
                    Synthesized AI Citation Output
                  </span>
                  <span className="text-[10px] font-mono text-[#059669] font-semibold">
                    [Source: {brandName}]
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#171A24] leading-relaxed">
                  {report.aiCitationSimulation.perplexitySummary}
                </p>
              </div>

              {/* Extracted Entities */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#5B6475] font-bold block">
                  Recognized Knowledge Graph Entities:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {report.aiCitationSimulation.extractedKeyEntities.map((ent, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-900/[0.06] text-[11px] font-mono font-semibold text-[#171A24]"
                    >
                      {ent}
                    </span>
                  ))}
                </div>
              </div>

              {/* Extracted Quantitative Claims */}
              <div className="space-y-2 pt-2 border-t border-slate-900/[0.06]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#5B6475] font-bold block">
                  Extracted Verifiable Claims (RAG Signals):
                </span>
                <ul className="space-y-1.5">
                  {report.aiCitationSimulation.extractedFactualClaims.map((claim, i) => (
                    <li
                      key={i}
                      className="text-xs text-[#5B6475] flex items-start gap-2 leading-relaxed"
                    >
                      <span className="text-[#6355E8] font-mono font-bold">•</span>
                      <span>{claim}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GEO LAB (GENERATIVE ENGINE OPTIMIZATION) */}
      {activeTab === 'geo' && (
        <div className="soft-bento-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-900/[0.06] pb-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">
              Pillar 2 Deep-Dive • Generative Engine Optimization
            </span>
            <h3 className="text-xl font-display font-bold text-[#171A24] mt-1">
              How Large Language Models Decide Which Websites to Cite
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
              Research on Generative Engine Optimization (Princeton / Georgia Tech GEO benchmarks) shows
              that adding quantitative statistics, explicit source citations, and unambiguous entity
              definitions boosts LLM citation visibility by up to 40%.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="soft-card-elevated p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#5B6475]">
                  1. Quantitative Fact Density
                </span>
                <BarChart3 className="w-4 h-4 text-[#6355E8]" />
              </div>
              <div className="text-2xl font-display font-bold text-[#171A24]">
                {report.metrics.statisticFactCount} Data Anchors
              </div>
              <p className="text-xs text-[#5B6475]">
                Target: 4+ concrete numbers (prices, hours, percentages, benchmarks) per 300 words.
              </p>
            </div>

            <div className="soft-card-elevated p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#5B6475]">
                  2. Named Entity Salience
                </span>
                <Cpu className="w-4 h-4 text-[#6355E8]" />
              </div>
              <div className="text-2xl font-display font-bold text-[#171A24]">
                {report.metrics.entityDensityScore}/100
              </div>
              <p className="text-xs text-[#5B6475]">
                Measures how clearly your brand, location, founder, and technical stack are named.
              </p>
            </div>

            <div className="soft-card-elevated p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#5B6475]">
                  3. /llms.txt &amp; Authority Links
                </span>
                <ShieldCheck className="w-4 h-4 text-[#6355E8]" />
              </div>
              <div className="text-2xl font-display font-bold text-[#171A24]">
                {report.metrics.citationLinkCount} Signals
              </div>
              <p className="text-xs text-[#5B6475]">
                External schema links and /llms.txt machine-readable markdown documentation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AEO LAB (ANSWER ENGINE OPTIMIZATION) */}
      {activeTab === 'aeo' && (
        <div className="soft-bento-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-900/[0.06] pb-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#0284C7] font-bold">
              Pillar 3 Deep-Dive • Answer Engine Optimization
            </span>
            <h3 className="text-xl font-display font-bold text-[#171A24] mt-1">
              Winning Google AI Overviews, Featured Snippets &amp; Voice Assistants
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
              Answer engines extract concise, self-contained 40-to-60 word answers placed immediately
              underneath natural-language question headings (What, How, Why, How Much).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="soft-card-elevated p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#5B6475]">
                  Question Headings (H2/H3)
                </span>
                <HelpCircle className="w-4 h-4 text-[#0284C7]" />
              </div>
              <div className="text-2xl font-display font-bold text-[#171A24]">
                {report.metrics.questionHeadingCount} Questions
              </div>
              <p className="text-xs text-[#5B6475]">
                Headings phrased as direct user questions ending with a question mark (?).
              </p>
            </div>

            <div className="soft-card-elevated p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#5B6475]">
                  40-60 Word Snippet Blocks
                </span>
                <MessageSquareQuote className="w-4 h-4 text-[#0284C7]" />
              </div>
              <div className="text-2xl font-display font-bold text-[#171A24]">
                {report.metrics.directAnswerBlockCount} Blocks
              </div>
              <p className="text-xs text-[#5B6475]">
                Paragraphs sized between 22 and 75 words for instant zero-click voice &amp; snippet
                extraction.
              </p>
            </div>

            <div className="soft-card-elevated p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#5B6475]">
                  Sentence Readability Cadence
                </span>
                <BookOpen className="w-4 h-4 text-[#0284C7]" />
              </div>
              <div className="text-2xl font-display font-bold text-[#171A24]">
                {report.metrics.avgWordsPerSentence} words/sent
              </div>
              <p className="text-xs text-[#5B6475]">
                Optimal AEO sentence length is 14–22 words for natural voice synthesis.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SEO FOUNDATION */}
      {activeTab === 'seo' && (
        <div className="soft-bento-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-900/[0.06] pb-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#059669] font-bold">
              Pillar 1 Deep-Dive • Traditional Search Engine Optimization
            </span>
            <h3 className="text-xl font-display font-bold text-[#171A24] mt-1">
              Technical Indexing, Heading Hierarchy &amp; Semantic Coverage
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
              Even in the era of AI search, traditional Google &amp; Bing organic rankings supply the
              retrieval index that RAG-based answer engines query first.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Word Count', value: report.metrics.wordCount, target: '300+ words' },
              { label: 'Structural Headings', value: report.metrics.totalHeadingCount, target: '3+ H1/H2/H3' },
              {
                label: 'Schema Entities',
                value: report.metrics.schemaTypesDetected.length,
                target: 'Org + FAQPage',
              },
              {
                label: 'Sentence Count',
                value: report.metrics.sentenceCount,
                target: 'Clear structure',
              },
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

      {/* TAB 5: GENERATORS & TOOLS */}
      {activeTab === 'generator' && (
        <div className="space-y-8">
          {/* llms.txt Manifest Generator */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-[#171A24] flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-[#6355E8]" />
                  <span>Authoritative /llms.txt Generator</span>
                </h3>
                <span className="text-xs text-[#5B6475]">
                  Generates the open-standard markdown manifest for AI search engines (Perplexity,
                  ChatGPT, Claude)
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
                    <span>Copied to Clipboard!</span>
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
            <p className="text-xs text-[#5B6475] font-mono">
              Save this file as <strong className="text-[#171A24]">public/llms.txt</strong> in your
              website root so AI retrieval bots can read verified service information directly.
            </p>
          </div>

          {/* Interactive FAQPage Schema.org Generator */}
          <div className="soft-bento-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-[#171A24] flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-[#6355E8]" />
                  <span>Interactive FAQPage JSON-LD Schema Builder</span>
                </h3>
                <span className="text-xs text-[#5B6475]">
                  Build structured question-and-answer pairs to guarantee rich snippets and voice answer
                  eligibility
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(generatedFaqJsonLd, 'faq-schema')}
                className="soft-pill-primary px-4 py-2 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedSection === 'faq-schema' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Copied Schema JSON-LD!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy JSON-LD</span>
                  </>
                )}
              </button>
            </div>

            {/* List of current FAQs */}
            <div className="space-y-3">
              {faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="soft-card-elevated p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-mono uppercase text-[#6355E8] font-bold">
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

            {/* Form to add a new question */}
            <form
              onSubmit={addFaqItem}
              className="soft-card-elevated p-5 space-y-3"
            >
              <span className="text-xs font-mono font-bold text-[#6355E8] uppercase block">
                Add Question &amp; Answer Pair
              </span>
              <input
                type="text"
                value={newFaqQ}
                onChange={(e) => setNewFaqQ(e.target.value)}
                placeholder="Question (e.g. How does 48-hour delivery work?)"
                className="soft-input w-full px-3.5 py-2.5 text-xs"
              />
              <textarea
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                rows={2}
                placeholder="Direct Answer (under 45 words for optimal voice synthesis and featured snippets)"
                className="soft-input w-full px-3.5 py-2.5 text-xs"
              />
              <button
                type="submit"
                className="soft-pill-secondary px-4 py-2 text-xs font-mono font-bold cursor-pointer"
              >
                + Add Q&amp;A to Schema
              </button>
            </form>

            {/* JSON Output Preview */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-[#5B6475] uppercase block font-semibold">
                Generated &lt;script type="application/ld+json"&gt; Snippet:
              </span>
              <pre className="p-4 bg-[#171A24] text-[#F8FAFC] rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed max-h-60">
                {generatedFaqJsonLd}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Lead Conversion Card: Fix This With SamaXon */}
      <div className="soft-bento-card p-8 sm:p-10 relative overflow-hidden">
        <div className="max-w-3xl space-y-4 relative z-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white text-[#6355E8] text-xs font-mono font-bold uppercase tracking-widest border border-slate-900/[0.06]">
            <Wrench className="w-3.5 h-3.5" />
            <span>Fix This With SamaXon • Tri-Engine SEO + GEO + AEO Architecture</span>
          </span>
          <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#171A24]">
            Want {brandName || 'your domain'} cited by ChatGPT, Perplexity &amp; Google AI Overviews?
          </h3>
          <p className="text-[#5B6475] text-sm sm:text-base leading-relaxed">
            Our engineers implement complete JSON-LD entity graphs, `/llms.txt` discovery manifests,
            45-word AEO direct-answer blocks, and sub-0.4s edge performance in 48 hours.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleRequestFixPlan}
              className="soft-pill-primary px-7 py-3.5 font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <span>Request Fix &amp; 48h Action Plan →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
