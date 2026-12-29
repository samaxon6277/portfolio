'use client';

import React from 'react';
import { 
  Search, Share2, Wrench, Bot, Sparkles, Brain, HelpCircle
} from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';

interface AuditSeoTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditSeoTab: React.FC<AuditSeoTabProps> = ({
  report,
  onRequestFix
}) => {
  const seo = report.seoData || {
    title: report.meta?.title || '',
    titleLength: report.meta?.title?.length || 0,
    metaDescription: report.meta?.metaDescription || '',
    metaDescriptionLength: report.meta?.metaDescription?.length || 0,
    canonicalUrl: report.meta?.canonicalUrl || '',
    isCanonicalMatching: true,
    robotsMeta: report.meta?.robotsContent || 'index, follow',
    xRobotsHeader: null,
    robotsTxtStatus: { checked: false, exists: false, status: 0, allowsCrawl: true, sitemapUrlsFound: [] },
    sitemapStatus: { checked: false, exists: false, status: 0, urlCountEstimate: 0 },
    headings: {
      h1List: report.meta?.h1List || [],
      h2Count: report.meta?.h2Count || 0,
      h3Count: report.meta?.h3Count || 0,
      totalHeadings: (report.meta?.h1List?.length || 0) + (report.meta?.h2Count || 0) + (report.meta?.h3Count || 0),
      isHierarchyValid: (report.meta?.h1List?.length || 0) === 1,
      hierarchyIssues: []
    },
    openGraph: {
      hasOgTitle: !!report.meta?.ogTitle,
      ogTitle: report.meta?.ogTitle || null,
      hasOgDescription: !!report.meta?.ogDescription,
      ogDescription: report.meta?.ogDescription || null,
      hasOgImage: !!report.meta?.ogImage,
      ogImage: report.meta?.ogImage || null,
      twitterCard: report.meta?.twitterCard || null
    },
    schemaJsonLd: { count: report.deepHealth?.hasJsonLd ? 1 : 0, items: [], detectedTypes: [] },
    langAttribute: 'en'
  };

  const aeo = report.aeoData || seo.aeoData;
  const geo = report.geoData || seo.geoData;

  const titleLength = seo.titleLength;
  const isTitleIdeal = titleLength >= 50 && titleLength <= 60;
  const descLength = seo.metaDescriptionLength;
  const isDescIdeal = descLength >= 120 && descLength <= 160;
  const h1Count = seo.headings.h1List.length;

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#5146D6]">
              <Search className="w-4 h-4" />
              <span>Technical SEO, AEO, GEO &amp; Social Graph</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Search Engine &amp; Conversational AI Readiness
            </h3>
            <p className="text-xs text-[#5A6475]">
              Validates page titles, meta descriptions, canonical targets, heading hierarchy, OpenGraph social cards, Schema.org JSON-LD, and LLM citation signals.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">SEO Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.seo?.score ?? report.scores?.seo ?? 0}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="soft-card-elevated p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1A202C]">HTML &lt;title&gt; Tag</span>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                isTitleIdeal ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
              }`}>
                {titleLength} chars {isTitleIdeal ? '(Ideal: 50-60)' : '(Adjust Length)'}
              </span>
            </div>
            <p className="font-mono text-xs text-[#1A202C] soft-inset-well p-3 rounded-xl">
              {seo.title || '<Missing Title Tag>'}
            </p>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1A202C]">Meta Description</span>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                isDescIdeal ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
              }`}>
                {descLength} chars {isDescIdeal ? '(Ideal: 120-160)' : '(Adjust Length)'}
              </span>
            </div>
            <p className="font-mono text-xs text-[#1A202C] soft-inset-well p-3 rounded-xl">
              {seo.metaDescription || '<Missing Meta Description>'}
            </p>
          </div>
        </div>
      </div>

      {/* AEO & GEO Intelligence Panels */}
      {(aeo || geo) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {aeo && (
            <div className="soft-bento-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-[#E9ECF1] rounded-xl text-[#5146D6]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#1A202C]">
                      AEO (Answer Engine Optimization)
                    </h4>
                    <span className="text-[11px] text-[#5A6475]">
                      Voice search, featured snippets &amp; direct AI answers
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                  aeo.voiceSearchReadiness === 'High' ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' :
                  aeo.voiceSearchReadiness === 'Medium' ? 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30' : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
                }`}>
                  Voice: {aeo.voiceSearchReadiness}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="soft-card-elevated p-3 rounded-xl">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Entity Clarity</span>
                  <span className="font-display font-bold text-lg text-[#1A202C]">{aeo.entityClarityScore}</span>
                  <span className="text-[10px] font-mono text-[#7C8798]">/100</span>
                </div>
                <div className="soft-card-elevated p-3 rounded-xl">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">FAQ Schema</span>
                  <span className="font-display font-bold text-sm text-[#1A202C] block mt-1">
                    {aeo.hasFaqSchema ? 'Present' : 'Missing'}
                  </span>
                </div>
                <div className="soft-card-elevated p-3 rounded-xl">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Answer Clarity</span>
                  <span className="font-display font-bold text-sm text-[#1A202C] capitalize block mt-1">
                    {aeo.directAnswerReadability}
                  </span>
                </div>
              </div>

              {aeo.detectedEntities.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Detected Knowledge Graph Entities:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {aeo.detectedEntities.map((ent, idx) => (
                      <span key={idx} className="text-[11px] font-mono px-2.5 py-1 soft-inset-well text-[#1A202C] rounded-lg">
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {aeo.checks && aeo.checks.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-900/[0.06]">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">AEO Verification Checklist:</span>
                  <div className="space-y-2">
                    {aeo.checks.map((chk, idx) => (
                      <div key={idx} className="p-3 soft-card-elevated rounded-xl text-left space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1A202C]">{chk.name}</span>
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                            String(chk.status).toUpperCase() === 'PASS' ? 'bg-[#ECFDF5] text-[#059669]' :
                            String(chk.status).toUpperCase().includes('WARN') ? 'bg-[#FFFBEB] text-[#D97706]' : 'bg-[#FFF1F2] text-[#E11D48]'
                          }`}>
                            {chk.status}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#5A6475]">{chk.evidence}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {aeo.recommendations.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-900/[0.06]">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">AEO Priorities:</span>
                  {aeo.recommendations.slice(0, 2).map((rec, idx) => (
                    <div key={idx} className="text-xs text-[#1A202C] flex items-start gap-2 soft-card-elevated p-2.5 rounded-xl">
                      <HelpCircle className="w-3.5 h-3.5 text-[#5146D6] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {geo && (
            <div className="soft-bento-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-[#E9ECF1] rounded-xl text-[#5146D6]">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#1A202C]">
                      GEO (Generative Engine Optimization)
                    </h4>
                    <span className="text-[11px] text-[#5A6475]">
                      AI search citations (ChatGPT, Perplexity, Claude, Gemini)
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                  geo.aiReadinessLevel === 'AI-Ready' ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' :
                  geo.aiReadinessLevel === 'Partially Optimized' ? 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30' : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
                }`}>
                  {geo.aiReadinessLevel}
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-[#7C8798] block">robots.txt AI Crawlers Access:</span>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
                  {Object.entries(geo.aiBotsStatus).map(([bot, status]) => (
                    <div key={bot} className="soft-card-elevated p-2.5 rounded-xl">
                      <span className="text-[9px] font-mono text-[#7C8798] block truncate uppercase">
                        {bot.replace('Bot', '').replace('Extended', '+')}
                      </span>
                      <span className={`text-[10px] font-mono font-bold capitalize block mt-0.5 ${
                        status === 'disallowed' ? 'text-[#E11D48]' : 'text-[#059669]'
                      }`}>
                        {status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center pt-1">
                <div className="soft-card-elevated p-2.5 rounded-xl">
                  <span className="text-[9px] font-mono uppercase text-[#7C8798] block">Citeability</span>
                  <span className="font-display font-bold text-base text-[#1A202C]">{geo.factualCiteabilityScore}</span>
                  <span className="text-[9px] font-mono text-[#7C8798]">/100</span>
                </div>
                <div className="soft-card-elevated p-2.5 rounded-xl">
                  <span className="text-[9px] font-mono uppercase text-[#7C8798] block">Text/HTML</span>
                  <span className="font-display font-bold text-base text-[#1A202C]">{geo.cleanTextToHtmlRatio}%</span>
                </div>
                <div className="soft-card-elevated p-2.5 rounded-xl">
                  <span className="text-[9px] font-mono uppercase text-[#7C8798] block">JS Dependency</span>
                  <span className="font-display font-bold text-xs text-[#1A202C] capitalize block mt-1">{geo.clientRenderDependency}</span>
                </div>
              </div>

              {geo.checks && geo.checks.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-900/[0.06]">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">GEO Technical Evidence:</span>
                  <div className="space-y-2">
                    {geo.checks.map((chk, idx) => (
                      <div key={idx} className="p-3 soft-card-elevated rounded-xl text-left space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1A202C]">{chk.name}</span>
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                            String(chk.status).toUpperCase() === 'PASS' ? 'bg-[#ECFDF5] text-[#059669]' :
                            String(chk.status).toUpperCase().includes('WARN') ? 'bg-[#FFFBEB] text-[#D97706]' : 'bg-[#FFF1F2] text-[#E11D48]'
                          }`}>
                            {chk.status}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#5A6475]">{chk.evidence}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {geo.recommendations.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-900/[0.06]">
                  <span className="text-[10px] font-mono uppercase text-[#7C8798] block">GEO Priorities:</span>
                  {geo.recommendations.slice(0, 2).map((rec, idx) => (
                    <div key={idx} className="text-xs text-[#1A202C] flex items-start gap-2 soft-card-elevated p-2.5 rounded-xl">
                      <Brain className="w-3.5 h-3.5 text-[#5146D6] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Heading Hierarchy & Social Graph Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h4 className="font-display font-bold text-sm text-[#1A202C]">
              Document Heading Structure
            </h4>
            <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
              h1Count === 1 ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
            }`}>
              {h1Count === 1 ? '1 H1 (Valid)' : `${h1Count} H1 Tags`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="soft-card-elevated p-3 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-[#7C8798] block">&lt;h1&gt;</span>
              <span className="font-display font-bold text-lg text-[#1A202C]">{h1Count}</span>
            </div>
            <div className="soft-card-elevated p-3 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-[#7C8798] block">&lt;h2&gt;</span>
              <span className="font-display font-bold text-lg text-[#1A202C]">{seo.headings.h2Count}</span>
            </div>
            <div className="soft-card-elevated p-3 rounded-xl">
              <span className="text-[10px] font-mono uppercase text-[#7C8798] block">&lt;h3&gt;</span>
              <span className="font-display font-bold text-lg text-[#1A202C]">{seo.headings.h3Count}</span>
            </div>
          </div>

          {seo.headings.h1List.length > 0 && (
            <div className="space-y-1.5 text-xs">
              <span className="text-[10px] font-mono uppercase text-[#7C8798] block">H1 Tag Content:</span>
              {seo.headings.h1List.map((h1, idx) => (
                <div key={idx} className="p-3 soft-inset-well rounded-xl font-mono text-[#1A202C]">
                  "{h1}"
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h4 className="font-display font-bold text-sm text-[#1A202C] flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-[#5146D6]" />
              Social Card Preview (og:image &amp; Twitter)
            </h4>
            <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
              seo.openGraph.hasOgTitle ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
            }`}>
              {seo.openGraph.hasOgTitle ? 'OG Tags Active' : 'Missing OG Tags'}
            </span>
          </div>

          <div className="soft-card-elevated rounded-2xl overflow-hidden">
            <div className="h-28 bg-[#E9ECF1] flex items-center justify-center text-[#7C8798] text-xs font-mono">
              {seo.openGraph.ogImage ? (
                <img src={seo.openGraph.ogImage} alt="OG Preview" className="h-full w-full object-cover" />
              ) : (
                'No og:image Specified'
              )}
            </div>
            <div className="p-4 space-y-1">
              <span className="text-[10px] font-mono text-[#7C8798] block uppercase">
                {report.hostname}
              </span>
              <h5 className="font-bold text-xs text-[#1A202C] truncate">
                {seo.openGraph.ogTitle || seo.title || 'No Title'}
              </h5>
              <p className="text-[11px] text-[#5A6475] line-clamp-2">
                {seo.openGraph.ogDescription || seo.metaDescription || 'No description provided.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRequestFix('SEO, Schema & AEO/GEO Optimization')}
            className="w-full py-3 soft-pill-primary rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Configure Rich Meta Tags &amp; JSON-LD</span>
          </button>
        </div>
      </div>
    </div>
  );
};
