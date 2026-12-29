'use client';

import React from 'react';
import { Type, Wrench } from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';

interface AuditFontsTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditFontsTab: React.FC<AuditFontsTabProps> = ({
  report,
  onRequestFix
}) => {
  const fonts = report.fontData || {
    totalFonts: 2,
    fontFamilies: ['Sans-Serif'],
    externalFontProviders: [],
    hasFontDisplaySwap: true,
    renderBlockingFontsCount: 0,
    hasPreconnect: false,
    duplicateFontRequests: [],
    legacyFontFormats: []
  };

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#6355E8]">
              <Type className="w-4 h-4" />
              <span>Fonts &amp; Web Typography Performance</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Font Delivery &amp; FOUT/FOIT Prevention
            </h3>
            <p className="text-xs text-[#5A6475]">
              Inspects font loading strategies, font-display: swap declaration, third-party CDN providers, and DNS preconnect hints.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">Typography Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.fonts?.score ?? 90}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Webfonts Loaded</span>
            <span className="font-display font-bold text-2xl text-[#1A202C]">{fonts.totalFonts}</span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">font-display: swap</span>
            <span className={`font-display font-bold text-2xl ${fonts.hasFontDisplaySwap ? 'text-[#059669]' : 'text-[#D97706]'}`}>
              {fonts.hasFontDisplaySwap ? 'Active' : 'Missing'}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">CDN Providers</span>
            <span className="font-display font-bold text-2xl text-[#1A202C]">
              {fonts.externalFontProviders.length}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Preconnect Hint</span>
            <span className={`font-display font-bold text-2xl ${fonts.hasPreconnect ? 'text-[#059669]' : 'text-[#D97706]'}`}>
              {fonts.hasPreconnect ? 'Configured' : 'Missing'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="soft-bento-card p-6 space-y-4">
          <h4 className="font-display font-bold text-sm text-[#1A202C] border-b border-slate-900/[0.06] pb-3">
            Identified Font Families
          </h4>
          {fonts.fontFamilies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {fonts.fontFamilies.map((fam, idx) => (
                <span 
                  key={idx}
                  className="soft-card-elevated px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#1A202C]"
                >
                  {fam}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-xs text-[#5A6475]">Default system fonts utilized.</div>
          )}
        </div>

        <div className="soft-bento-card p-6 space-y-4">
          <h4 className="font-display font-bold text-sm text-[#1A202C] border-b border-slate-900/[0.06] pb-3">
            Font Delivery &amp; FOIT Optimization
          </h4>
          <p className="text-xs text-[#5A6475] leading-relaxed">
            Without <code>font-display: swap</code>, browsers conceal text content (Flash of Invisible Text) while waiting for network font files.
          </p>
          <button
            type="button"
            onClick={() => onRequestFix('Font Loading & Preconnect Optimization')}
            className="w-full py-3 soft-pill-primary rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Configure font-display: swap &amp; Preconnect</span>
          </button>
        </div>
      </div>
    </div>
  );
};
