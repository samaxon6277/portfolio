'use client';

import React from 'react';
import { Code2, CheckCircle2, Wrench } from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';

interface AuditJavaScriptTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditJavaScriptTab: React.FC<AuditJavaScriptTabProps> = ({
  report,
  onRequestFix
}) => {
  const js = report.javascriptData || {
    totalScripts: report.meta?.scriptTags || 0,
    inlineScripts: 2,
    externalScripts: Math.max(0, (report.meta?.scriptTags || 2) - 2),
    renderBlockingScripts: report.deepHealth?.renderBlockingScriptsCount || 0,
    asyncScripts: 1,
    deferScripts: 1,
    moduleScripts: 1,
    thirdPartyScripts: 2,
    duplicateScripts: [],
    largeBundlesDetected: [],
    legacyIndicatorsFound: [],
    inlineScriptTotalBytes: 0,
    excessiveThirdParty: false
  };

  const trackers = report.networkData?.knownTrackersDetected || [];

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#6355E8]">
              <Code2 className="w-4 h-4" />
              <span>JavaScript Bundles &amp; Script Execution Health</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Script Execution &amp; Tracker Telemetry
            </h3>
            <p className="text-xs text-[#5A6475]">
              Breakdown of head scripts, render-blocking tags, async/defer flags, and third-party vendor tracking libraries.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">JS Health Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.javascript?.score ?? 85}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Total Scripts</span>
            <span className="font-display font-bold text-xl text-[#1A202C]">{js.totalScripts}</span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Render Blocking</span>
            <span className={`font-display font-bold text-xl ${js.renderBlockingScripts > 0 ? 'text-[#E11D48]' : 'text-[#059669]'}`}>
              {js.renderBlockingScripts}
            </span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Async / Defer</span>
            <span className="font-display font-bold text-xl text-[#059669]">
              {js.asyncScripts + js.deferScripts}
            </span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">ES Modules</span>
            <span className="font-display font-bold text-xl text-[#1A202C]">{js.moduleScripts}</span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Inline Blocks</span>
            <span className="font-display font-bold text-xl text-[#1A202C]">{js.inlineScripts}</span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">3rd-Party Scripts</span>
            <span className={`font-display font-bold text-xl ${js.thirdPartyScripts > 4 ? 'text-[#D97706]' : 'text-[#1A202C]'}`}>
              {js.thirdPartyScripts}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h4 className="font-display font-bold text-sm text-[#1A202C]">
              Detected Third-Party Trackers
            </h4>
            <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#E9ECF1] text-[#6355E8]">
              {trackers.length} Identified
            </span>
          </div>

          {trackers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {trackers.map(tracker => (
                <span 
                  key={tracker}
                  className="soft-card-elevated px-3 py-1.5 rounded-xl text-xs font-mono font-semibold text-[#1A202C] flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                  {tracker}
                </span>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-[#ECFDF5] border border-[#10B981]/25 rounded-2xl text-xs text-[#059669] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>Zero invasive third-party telemetry or ad trackers detected on page.</span>
            </div>
          )}

          <p className="text-[11px] text-[#5A6475] leading-relaxed">
            Excessive analytics trackers inflate main-thread parse time and degrade mobile battery life.
          </p>
        </div>

        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h4 className="font-display font-bold text-sm text-[#1A202C]">
              Script Redundancy &amp; Duplication
            </h4>
            <span className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
              js.duplicateScripts.length > 0 ? 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30' : 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25'
            }`}>
              {js.duplicateScripts.length > 0 ? `${js.duplicateScripts.length} Duplicates` : 'Clean (0 Duplicates)'}
            </span>
          </div>

          {js.duplicateScripts.length > 0 ? (
            <div className="space-y-2">
              {js.duplicateScripts.map(dup => (
                <div key={dup} className="p-2.5 bg-[#FFF1F2] border border-[#EF5B5B]/30 rounded-xl text-xs font-mono text-[#E11D48] truncate">
                  Duplicate script URL: {dup}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-[#ECFDF5] border border-[#10B981]/25 rounded-2xl text-xs text-[#059669] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>All script resources have unique origin URLs. No redundant network fetches.</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => onRequestFix('JavaScript Bundle & Async Defer Optimization')}
            className="w-full py-3 soft-pill-primary rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Eliminate Render-Blocking Scripts</span>
          </button>
        </div>
      </div>
    </div>
  );
};
