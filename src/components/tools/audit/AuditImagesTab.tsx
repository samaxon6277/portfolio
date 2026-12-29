'use client';

import React from 'react';
import { Image as ImageIcon, CheckCircle2, Wrench } from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';

interface AuditImagesTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditImagesTab: React.FC<AuditImagesTabProps> = ({
  report,
  onRequestFix
}) => {
  const img = report.imageData || {
    totalImages: report.meta?.totalImages || 0,
    missingAltCount: report.meta?.imagesWithoutAltCount || 0,
    missingDimensionsCount: report.deepHealth?.imagesMissingDimensions || 0,
    missingAspectRatiosCount: 0,
    lazyLoadedLcpDetected: false,
    missingLazyBelowFoldCount: 0,
    missingSrcsetCount: 0,
    legacyFormatCount: 0,
    webpAvifOpportunities: 0,
    duplicateImages: [],
    brokenImageCandidates: [],
    samples: []
  };

  const missingAltList = (report.imageData?.samples?.filter(s => !s.hasAlt).map(s => s.src)) || (report.meta?.missingAltImages || []);
  const modernFormatsCount = img.samples?.filter(s => s.format === 'webp' || s.format === 'avif' || s.format === 'svg').length ?? (img.totalImages > 0 && img.legacyFormatCount === 0 ? img.totalImages : 0);
  const lazyLoadedCount = img.samples?.filter(s => s.isLazy).length ?? 0;

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#6355E8]">
              <ImageIcon className="w-4 h-4" />
              <span>Images &amp; Visual Media Asset Engine</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Visual Asset Optimization &amp; Layout Shift Health
            </h3>
            <p className="text-xs text-[#5A6475]">
              Inspects &lt;img&gt;, &lt;picture&gt;/&lt;source&gt;, and inline &lt;svg&gt; visual assets for alt text, explicit dimensions, WebP/AVIF formats, and native lazy-loading.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">Image Health Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.images?.score ?? 85}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-center">
          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Visual Assets</span>
            <span className="font-display font-bold text-xl text-[#1A202C]">{img.totalImages}</span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Missing Alt Tags</span>
            <span className={`font-display font-bold text-xl ${img.missingAltCount > 0 ? 'text-[#D97706]' : 'text-[#059669]'}`}>
              {img.missingAltCount}
            </span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Missing W/H (CLS)</span>
            <span className={`font-display font-bold text-xl ${img.missingDimensionsCount > 0 ? 'text-[#E11D48]' : 'text-[#059669]'}`}>
              {img.missingDimensionsCount}
            </span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">WebP / AVIF / SVG</span>
            <span className="font-display font-bold text-xl text-[#059669]">{modernFormatsCount}</span>
          </div>

          <div className="soft-card-elevated p-3.5 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Lazy-Loaded</span>
            <span className="font-display font-bold text-xl text-[#1A202C]">{lazyLoadedCount}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h4 className="font-display font-bold text-sm text-[#1A202C]">
              Images Missing Alt Attributes
            </h4>
            <span className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
              img.missingAltCount > 0 ? 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30' : 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25'
            }`}>
              {img.missingAltCount > 0 ? `${img.missingAltCount} Gaps` : '100% Compliant'}
            </span>
          </div>

          {missingAltList.length > 0 ? (
            <div className="space-y-2">
              {missingAltList.slice(0, 6).map((src, idx) => (
                <div key={idx} className="p-2.5 bg-[#FFFBEB] border border-[#F59E0B]/30 rounded-xl text-xs font-mono text-[#D97706] truncate">
                  &lt;img src="{src}" alt=""&gt;
                </div>
              ))}
              {missingAltList.length > 6 && (
                <div className="text-[11px] font-mono text-[#7C8798] text-center pt-1">
                  + {missingAltList.length - 6} additional images missing alt text
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 bg-[#ECFDF5] border border-[#10B981]/25 rounded-2xl text-xs text-[#059669] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>All detected visual assets have descriptive alt or ARIA labels configured.</span>
            </div>
          )}
        </div>

        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h4 className="font-display font-bold text-sm text-[#1A202C]">
              Layout Shift &amp; Next-Gen Optimization
            </h4>
            <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#E9ECF1] text-[#6355E8]">
              Best Practice
            </span>
          </div>

          <div className="space-y-3 text-xs text-[#5A6475]">
            <div className="p-3.5 soft-card-elevated rounded-xl space-y-1">
              <span className="font-semibold text-[#1A202C] block">Explicit Width &amp; Height Attributes:</span>
              <p>
                Images without declared dimensions cause browser recalculations and visual jumping (CLS) as assets stream in.
              </p>
            </div>

            <div className="p-3.5 soft-card-elevated rounded-xl space-y-1">
              <span className="font-semibold text-[#1A202C] block">WebP / AVIF Conversion Opportunity:</span>
              <p>
                Converting legacy PNG and JPEG files to WebP or AVIF reduces image payload weight by 45% to 70% with zero visual quality loss.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRequestFix('Image Optimization & Layout Shift Fix')}
            className="w-full py-3 soft-pill-primary rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Apply Dimension Attributes &amp; WebP</span>
          </button>
        </div>
      </div>
    </div>
  );
};
