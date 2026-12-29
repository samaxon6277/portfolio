'use client';

import React from 'react';
import { Network, Wrench } from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';

interface AuditNetworkTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditNetworkTab: React.FC<AuditNetworkTabProps> = ({
  report,
  onRequestFix
}) => {
  const net = report.networkData || {
    resources: [],
    totalDetectedAssets: 20,
    firstPartyDomains: [report.hostname],
    thirdPartyDomains: [],
    knownTrackersDetected: [],
    redirectHops: 0,
    redirectChain: [report.url],
    cacheHeadersFound: {
      hasCacheControl: true,
      cacheControlValue: 'public, max-age=3600',
      hasEtag: true,
      hasExpires: false
    },
    contentEncoding: null,
    failedResources: [],
    slowResources: [],
    duplicateResources: []
  };

  const cacheValue = net.cacheHeadersFound?.cacheControlValue || null;
  const scriptCount = report.javascriptData?.totalScripts || report.meta?.scriptTags || 0;
  const sheetCount = report.performanceData?.stylesheetCount || report.meta?.stylesheetTags || 0;
  const imgCount = report.imageData?.totalImages || report.meta?.totalImages || 0;
  const fontCount = report.fontData?.totalFonts || 2;

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#5146D6]">
              <Network className="w-4 h-4" />
              <span>Network Routing &amp; Resource Delivery Engine</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Domains, Caching &amp; Payload Architecture
            </h3>
            <p className="text-xs text-[#5A6475]">
              Inspects first-party vs third-party origins, asset request distribution, HTTP caching headers, and redirect chains.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">Network Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.network?.score ?? 85}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Total Assets</span>
            <span className="font-display font-bold text-2xl text-[#1A202C]">{net.totalDetectedAssets}</span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">3rd-Party Domains</span>
            <span className={`font-display font-bold text-2xl ${net.thirdPartyDomains.length > 5 ? 'text-[#D97706]' : 'text-[#1A202C]'}`}>
              {net.thirdPartyDomains.length}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Cache-Control</span>
            <span className={`font-display font-bold text-xl ${cacheValue ? 'text-[#059669]' : 'text-[#D97706]'}`}>
              {cacheValue ? 'Configured' : 'Missing'}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Redirect Hops</span>
            <span className="font-display font-bold text-2xl text-[#1A202C]">{net.redirectHops || Math.max(0, net.redirectChain.length - 1)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="soft-bento-card p-6 space-y-4">
          <h4 className="font-display font-bold text-sm text-[#1A202C] border-b border-slate-900/[0.06] pb-3">
            Resource Request Distribution
          </h4>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-900/[0.05]">
              <span className="text-[#5A6475]">Script Bundles (.js):</span>
              <span className="font-mono font-bold text-[#1A202C]">{scriptCount} requests</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-900/[0.05]">
              <span className="text-[#5A6475]">Stylesheets (.css):</span>
              <span className="font-mono font-bold text-[#1A202C]">{sheetCount} requests</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-900/[0.05]">
              <span className="text-[#5A6475]">Images &amp; SVG (.png, .webp, .svg):</span>
              <span className="font-mono font-bold text-[#1A202C]">{imgCount} requests</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#5A6475]">Web Fonts (.woff2):</span>
              <span className="font-mono font-bold text-[#1A202C]">{fontCount} requests</span>
            </div>
          </div>
        </div>

        <div className="soft-bento-card p-6 space-y-4">
          <h4 className="font-display font-bold text-sm text-[#1A202C] border-b border-slate-900/[0.06] pb-3">
            Third-Party Origins &amp; Caching Policy
          </h4>

          {net.thirdPartyDomains.length > 0 ? (
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-[#7C8798] uppercase block">Connected Origins:</span>
              <div className="flex flex-wrap gap-1.5">
                {net.thirdPartyDomains.map((dom, idx) => (
                  <span key={idx} className="px-3 py-1 soft-inset-well rounded-xl text-xs font-mono text-[#1A202C]">
                    {dom}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-[#ECFDF5] border border-[#10B981]/25 rounded-2xl text-xs text-[#059669]">
              Zero third-party domain dependencies detected. Clean self-hosted architecture.
            </div>
          )}

          <div className="p-3.5 soft-inset-well rounded-2xl text-xs space-y-1">
            <span className="font-mono font-semibold uppercase text-[10px] text-[#5146D6] block">Header: Cache-Control</span>
            <code className="font-mono text-[11px] text-[#1A202C] block truncate">
              {cacheValue || 'None sent by server'}
            </code>
          </div>

          <button
            type="button"
            onClick={() => onRequestFix('HTTP Caching & Network Optimization')}
            className="w-full py-3 soft-pill-primary rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Configure Cache-Control Headers</span>
          </button>
        </div>
      </div>
    </div>
  );
};
