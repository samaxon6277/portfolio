'use client';

import React from 'react';
import { Eye, CheckCircle2, AlertTriangle, XCircle, Wrench } from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';

interface AuditAccessibilityTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditAccessibilityTab: React.FC<AuditAccessibilityTabProps> = ({
  report,
  onRequestFix
}) => {
  const a11y = report.accessibilityData || {
    hasHtmlLang: report.deepHealth?.hasHtmlLang ?? true,
    htmlLang: 'en',
    isZoomLocked: report.meta?.isZoomLocked ?? false,
    hasViewport: report.meta?.hasViewport ?? true,
    imagesTotal: report.meta?.totalImages || 0,
    imagesWithoutAltCount: report.meta?.imagesWithoutAltCount || 0,
    missingAltSamples: (report.meta?.missingAltImages || []).map(src => ({ src })),
    emptyButtonsCount: 0,
    emptyButtonSamples: [],
    emptyLinksCount: 0,
    emptyLinkSamples: [],
    formInputsWithoutLabelCount: 0,
    hasMainLandmark: true,
    hasNavLandmark: true,
    hasHeaderLandmark: true,
    hasFooterLandmark: true,
    hasSkipLink: false,
    hasReducedMotionQuery: false
  };

  const checklist = [
    {
      title: 'HTML <html> Language Attribute',
      passed: a11y.hasHtmlLang,
      desc: a11y.hasHtmlLang ? `Configured properly as lang="${a11y.htmlLang || 'en'}"` : 'Missing lang attribute. Screen readers cannot infer pronunciation rules.',
      critical: true
    },
    {
      title: 'Mobile Viewport Zoom Accessibility',
      passed: !a11y.isZoomLocked,
      desc: !a11y.isZoomLocked ? 'Zooming enabled. Users with low vision can pinch-to-zoom.' : 'Hazardous user-scalable=no or maximum-scale=1.0 detected in viewport tag.',
      critical: true
    },
    {
      title: 'Descriptive Image Alt Text',
      passed: (a11y.missingAltSamples?.length || 0) === 0,
      desc: (a11y.missingAltSamples?.length || 0) === 0 ? 'All detected visual assets have alternative text.' : `${a11y.missingAltSamples?.length} images lacking alt descriptions.`,
      critical: false
    },
    {
      title: 'Accessible Interactive Buttons',
      passed: a11y.emptyButtonsCount === 0,
      desc: a11y.emptyButtonsCount === 0 ? 'All buttons have accessible text labels or aria-label.' : `${a11y.emptyButtonsCount} buttons missing accessible names.`,
      critical: false
    },
    {
      title: 'Form Input Label Associations',
      passed: (a11y.formInputsWithoutLabelCount || 0) === 0,
      desc: (a11y.formInputsWithoutLabelCount || 0) === 0 ? 'Form controls have matching <label> or aria-label.' : `${a11y.formInputsWithoutLabelCount} inputs without clear labels.`,
      critical: false
    }
  ];

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#6355E8]">
              <Eye className="w-4 h-4" />
              <span>Accessibility &amp; Inclusive Design Audit (WCAG 2.1 AA)</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Assistive Technology &amp; Screen Reader Readiness
            </h3>
            <p className="text-xs text-[#5A6475]">
              Automated inspection of document landmarks, viewport scaling locks, language declarations, and accessible names.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">WCAG Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.accessibility?.score ?? 85}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="space-y-3">
          {checklist.map((item, idx) => (
            <div
              key={idx}
              className="soft-card-elevated p-4 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                {item.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                ) : item.critical ? (
                  <XCircle className="w-5 h-5 text-[#EF5B5B] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                )}

                <div className="space-y-0.5">
                  <span className="font-display font-bold text-sm text-[#1A202C] block">
                    {item.title}
                  </span>
                  <p className="text-[#5A6475]">
                    {item.desc}
                  </p>
                </div>
              </div>

              {!item.passed && (
                <button
                  type="button"
                  onClick={() => onRequestFix(item.title)}
                  className="soft-pill-primary px-3.5 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer shrink-0 self-end sm:self-center"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Fix With SamaXon</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
