'use client';

import React, { useState } from 'react';
import { 
  FileText, Wrench, Clock, Map, Copy, Check, FileCheck
} from 'lucide-react';
import { ComprehensiveAuditReport, ScannedSubpageHealth } from '../../../utils/auditEngine/types';
import { CustomTooltip } from '../../ui/CustomTooltip';

interface AuditPagesTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditPagesTab: React.FC<AuditPagesTabProps> = ({
  report,
  onRequestFix
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'issues' | 'slow'>('all');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const pages: ScannedSubpageHealth[] = report.internalPages || [];
  const seo = report.seoData;
  const sitemap = seo?.sitemapStatus;
  const robots = seo?.robotsTxtStatus;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(text);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const filteredPages = pages.filter(p => {
    if (filterMode === 'issues') return p.issues && p.issues.some(i => i.severity !== 'passed');
    if (filterMode === 'slow') return p.responseTimeMs > 800;
    return true;
  });

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#6355E8]">
              <FileText className="w-4 h-4" />
              <span>Multi-Page Crawl &amp; Sitemap Architecture</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Internal Route Health &amp; XML Sitemaps
            </h3>
            <p className="text-xs text-[#5A6475]">
              Automated crawler verifying discovered internal routes, robots.txt crawl permissions, and XML sitemap indexability.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">Crawled Routes</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {pages.length}
            </span>
            <span className="text-xs font-mono text-[#7C8798]"> Pages</span>
          </div>
        </div>

        {/* XML Sitemap & Robots.txt Diagnostic Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="soft-card-elevated p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Map className="w-4 h-4 text-[#6355E8]" />
                <span className="font-display font-bold text-xs text-[#1A202C]">XML Sitemap Index</span>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                sitemap?.exists ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
              }`}>
                {sitemap?.exists ? 'Active & Discovered' : 'Missing (404)'}
              </span>
            </div>

            <p className="text-xs text-[#5A6475]">
              {sitemap?.exists
                ? `Discovered ${sitemap.urlCountEstimate || 0} indexable URLs in ${sitemap.sitemapUrl || 'sitemap.xml'}.`
                : 'No valid XML sitemap found at standard root or referenced in robots.txt.'}
            </p>

            {sitemap?.sitemapUrl && (
              <div className="flex items-center justify-between text-[11px] font-mono soft-inset-well p-2.5 rounded-xl">
                <span className="truncate max-w-[260px] text-[#1A202C]">{sitemap.sitemapUrl}</span>
                <CustomTooltip content="Copy Sitemap URL">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(sitemap.sitemapUrl!)}
                    aria-label="Copy Sitemap URL"
                    className="text-[#6355E8] hover:text-[#1A202C] p-1 cursor-pointer"
                  >
                    {copiedUrl === sitemap.sitemapUrl ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </CustomTooltip>
              </div>
            )}

            {(sitemap?.sitemapMissingUrls || sitemap?.orphanedInternalLinks) && (sitemap.sitemapMissingUrls?.length || sitemap.orphanedInternalLinks?.length || 0) > 0 && (
              <div className="p-3 bg-[#FFFBEB] border border-[#F59E0B]/30 rounded-xl text-[11px] text-[#D97706] space-y-1">
                <span className="font-bold block">Sitemap Coverage Gap:</span>
                <span className="block">
                  {(sitemap.sitemapMissingUrls || sitemap.orphanedInternalLinks)!.length} internally linked page(s) discovered in HTML navigation are absent from your XML sitemap.
                </span>
              </div>
            )}
          </div>

          <div className="soft-card-elevated p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#6355E8]" />
                <span className="font-display font-bold text-xs text-[#1A202C]">Robots.txt Crawl Directive</span>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                robots?.exists && robots?.allowsCrawl ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
              }`}>
                {robots?.exists ? (robots.allowsCrawl ? 'Permits Crawlers' : 'Disallows All') : 'Missing'}
              </span>
            </div>

            <p className="text-xs text-[#5A6475]">
              {robots?.exists
                ? `HTTP status ${robots.status}. ${robots.sitemapUrlsFound?.length ? `${robots.sitemapUrlsFound.length} sitemaps declared.` : 'No sitemap declaration inside robots.txt.'}`
                : 'Robots.txt is missing from server root; search crawlers will use default unguided crawling.'}
            </p>

            <div className="text-[11px] font-mono text-[#6355E8] space-y-1">
              <span>Status: {robots?.exists ? `HTTP ${robots.status}` : 'Not Found (404)'}</span>
              {robots?.sitemapUrlsFound && robots.sitemapUrlsFound.length > 0 && (
                <span className="block truncate">Referenced Sitemap: {robots.sitemapUrlsFound[0]}</span>
              )}
            </div>
          </div>
        </div>

        {/* Filter Tabs & Subpages List */}
        <div className="space-y-4 pt-4 border-t border-slate-900/[0.06]">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-1.5 soft-inset-well p-1 rounded-2xl">
              {(['all', 'issues', 'slow'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilterMode(mode)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                    filterMode === mode
                      ? 'soft-pill-primary text-white'
                      : 'text-[#5A6475] hover:text-[#1A202C]'
                  }`}
                >
                  {mode === 'all' ? `All (${pages.length})` : mode === 'issues' ? 'With Issues' : 'Slow (>800ms)'}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-[#7C8798]">
              Showing {filteredPages.length} routes
            </span>
          </div>

          {filteredPages.length > 0 ? (
            <div className="space-y-3">
              {filteredPages.map((page, idx) => {
                const isGood = page.pageScore >= 85;
                const isMid = page.pageScore >= 60 && page.pageScore < 85;

                return (
                  <div
                    key={idx}
                    className="soft-card-elevated p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-[#1A202C] truncate">
                          {page.path}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          page.status >= 200 && page.status < 400 ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#FFF1F2] text-[#E11D48]'
                        }`}>
                          HTTP {page.status}
                        </span>
                        <span className="text-[11px] font-mono text-[#5A6475] flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#6355E8]" />
                          {page.responseTimeMs}ms
                        </span>
                      </div>

                      <p className="text-xs text-[#5A6475] truncate">
                        {page.title || '<Missing Title Tag>'}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] font-mono text-[#6355E8]">
                        <span>H1: {page.h1Count || 0}</span>
                        <span>·</span>
                        <span>Visual Assets: {page.totalImages || 0} ({page.imagesWithoutAltCount || 0} missing alt)</span>
                      </div>

                      {page.issues && page.issues.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          {page.issues.map((iss, i) => (
                            <span
                              key={i}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                                iss.severity === 'passed'
                                  ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25'
                                  : iss.severity === 'critical'
                                  ? 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
                                  : 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
                              }`}
                            >
                              {iss.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                      <span className={`text-xs font-mono font-bold px-3 py-1 rounded-xl border ${
                        isGood ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : isMid ? 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30' : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
                      }`}>
                        {page.pageScore}/100
                      </span>

                      <button
                        type="button"
                        onClick={() => onRequestFix(`Optimize Subpage Route: ${page.path}`)}
                        className="soft-pill-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Audit Fix</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#5A6475] soft-inset-well rounded-2xl">
              No pages match the active filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
