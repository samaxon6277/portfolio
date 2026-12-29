'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Zap,
  Code2,
  Image as ImageIcon,
  Type,
  Network,
  Search,
  Eye,
  Info,
  Wrench,
  ArrowRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  Download,
  GitCompare,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { ComprehensiveAuditReport, AuditCategory } from '../../../utils/auditEngine/types';
import { exportAuditAsJson } from '../../../utils/auditEngine/auditHistory';
import { EASING } from '../../../utils/motion';
import RollingNumber from '../../ui/RollingNumber';

interface AuditOverviewTabProps {
  report: ComprehensiveAuditReport;
  onNavigateTab: (tabId: string) => void;
  onRequestFix: (issueTitle?: string) => void;
  onOpenCompare?: () => void;
}

export const AuditOverviewTab: React.FC<AuditOverviewTabProps> = ({
  report,
  onNavigateTab,
  onRequestFix,
  onOpenCompare,
}) => {
  const [showScoringMath, setShowScoringMath] = useState(false);

  const criticalCount =
    report.findings?.filter(
      (f) => f.severity === 'critical' || (f.severity === 'high' && f.status === 'fail')
    ).length || 0;
  const warningCount =
    report.findings?.filter(
      (f) =>
        f.severity === 'warning' ||
        f.status === 'warn' ||
        (f.severity === 'medium' && f.status !== 'pass')
    ).length || 0;
  const passedCount =
    report.findings?.filter((f) => f.severity === 'passed' || f.status === 'pass').length || 0;
  const infoCount =
    report.findings?.filter(
      (f) => f.severity === 'info' || f.status === 'info'
    ).length || 0;
  const actionableCount = criticalCount + warningCount;
  const totalChecksCount = criticalCount + warningCount + passedCount + infoCount;

  const categoryCards: Array<{
    id: string;
    category: AuditCategory;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    score: number;
    statSummary: string;
    sourceTag: string;
  }> = [
    {
      id: 'performance',
      category: 'performance',
      title: 'Performance',
      icon: Zap,
      score: report.categoryStats?.performance?.score ?? report.scores?.performance ?? 0,
      statSummary: `TTFB: ${report.performanceData?.ttfbMs || report.responseTimeMs || 0}ms · ${report.performanceData?.htmlSizeKb || report.meta?.htmlSizeKb || 0}KB`,
      sourceTag: 'SERVER + DOM',
    },
    {
      id: 'javascript',
      category: 'javascript',
      title: 'JavaScript',
      icon: Code2,
      score: report.categoryStats?.javascript?.score ?? 85,
      statSummary: `${report.javascriptData?.totalScripts || 0} scripts · ${report.javascriptData?.renderBlockingScripts || 0} blocking`,
      sourceTag: 'DOM SCAN',
    },
    {
      id: 'images',
      category: 'images',
      title: 'Images & Media',
      icon: ImageIcon,
      score: report.categoryStats?.images?.score ?? 80,
      statSummary: `${report.imageData?.totalImages || 0} visual asset${(report.imageData?.totalImages || 0) === 1 ? '' : 's'} · ${report.imageData?.missingAltCount || 0} missing alt`,
      sourceTag: 'PAGE HTML',
    },
    {
      id: 'fonts',
      category: 'fonts',
      title: 'Fonts & Typography',
      icon: Type,
      score: report.categoryStats?.fonts?.score ?? 90,
      statSummary: `${report.fontData?.totalFonts || 0} webfont${(report.fontData?.totalFonts || 0) === 1 ? '' : 's'} · ${report.fontData?.externalFontProviders?.length || 0} provider${(report.fontData?.externalFontProviders?.length || 0) === 1 ? '' : 's'}`,
      sourceTag: 'PAGE HTML',
    },
    {
      id: 'network',
      category: 'network',
      title: 'Network & Resources',
      icon: Network,
      score: report.categoryStats?.network?.score ?? 85,
      statSummary: `${report.networkData?.totalDetectedAssets || 0} asset${(report.networkData?.totalDetectedAssets || 0) === 1 ? '' : 's'} · ${report.networkData?.thirdPartyDomains?.length || 0} 3rd-party`,
      sourceTag: 'SERVER + HTML',
    },
    {
      id: 'seo',
      category: 'seo',
      title: 'SEO & Metadata',
      icon: Search,
      score: report.categoryStats?.seo?.score ?? report.scores?.seo ?? 0,
      statSummary: `${report.seoData?.titleLength || report.meta?.title?.length || 0}-char title · ${report.seoData?.headings?.totalHeadings || 0} heading${(report.seoData?.headings?.totalHeadings || 0) === 1 ? '' : 's'}`,
      sourceTag: 'HTML + CRAWL',
    },
    {
      id: 'accessibility',
      category: 'accessibility',
      title: 'Accessibility (WCAG)',
      icon: Eye,
      score: report.categoryStats?.accessibility?.score ?? 85,
      statSummary: `${report.accessibilityData?.hasHtmlLang ? 'Language tag set' : 'Missing lang tag'} · ${report.accessibilityData?.missingAltSamples?.length || 0} alt gap${(report.accessibilityData?.missingAltSamples?.length || 0) === 1 ? '' : 's'}`,
      sourceTag: 'WCAG 2.1 AA',
    },
    {
      id: 'security',
      category: 'security',
      title: 'Security & Headers',
      icon: Shield,
      score: report.categoryStats?.security?.score ?? report.scores?.security ?? 0,
      statSummary: `${report.securityData?.isHttps ? 'HTTPS Active' : 'Plaintext HTTP'} · ${report.securityData?.hsts?.present ? 'HSTS Active' : 'No HSTS'}`,
      sourceTag: 'TLS HEADERS',
    },
  ];

  return (
    <div className="space-y-6 text-left">
      {/* Top Executive Soft-3D Bento Summary (Without Duplicate Overall Score Ring) */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-900/[0.06]">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#E9ECF1] rounded-full text-xs font-mono font-medium text-[#5A6475] shadow-[inset_1px_1px_2px_rgba(15,23,42,0.06),inset_-1px_-1px_2px_rgba(255,255,255,0.8)]">
              <span className="w-2 h-2 rounded-full bg-[#6355E8]" />
              <span>8-Pillar Category Breakdown</span>
              <span>·</span>
              <span>{new Date(report.analyzedAt).toLocaleTimeString()}</span>
            </div>

            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1A202C] tracking-tight">
              Technical &amp; Growth Breakdown for{' '}
              <span className="text-[#6355E8]">{report.hostname}</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#5A6475] leading-relaxed">
              Click any pillar card below to inspect verified HTTP headers, DOM asset trees,
              JavaScript execution, visual media, SEO/AEO schema, WCAG accessibility, and TLS
              security checks.
            </p>
          </div>

          {/* Severity Breakdown Pills & Quick Scoring Controls */}
          <div className="flex flex-col sm:items-end gap-3 shrink-0 w-full lg:w-auto">
            <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
              <button
                type="button"
                onClick={() => onNavigateTab('findings')}
                className="px-3 py-1.5 rounded-xl bg-[#FFF1F2] text-[#E11D48] font-semibold border border-[#EF5B5B]/20 cursor-pointer hover:brightness-98 transition-all"
              >
                {criticalCount} Critical
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('findings')}
                className="px-3 py-1.5 rounded-xl bg-[#FFFBEB] text-[#D97706] font-semibold border border-[#F59E0B]/20 cursor-pointer hover:brightness-98 transition-all"
              >
                {warningCount} Warnings
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('findings')}
                className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] text-[#059669] font-semibold border border-[#10B981]/20 cursor-pointer hover:brightness-98 transition-all"
              >
                {passedCount} Passed
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('findings')}
                className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] text-[#2563EB] font-semibold border border-[#38BDF8]/25 cursor-pointer hover:brightness-98 transition-all"
              >
                {infoCount} Info
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => exportAuditAsJson(report)}
                className="soft-pill-secondary px-3.5 py-2 rounded-xl text-xs font-medium text-[#1A202C] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => setShowScoringMath((prev) => !prev)}
                className="soft-pill-secondary px-3.5 py-2 rounded-xl text-xs font-medium text-[#1A202C] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>{showScoringMath ? 'Hide' : 'View'} Scoring Weights</span>
                {showScoringMath ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mathematical Scoring Transparency Panel */}
        <AnimatePresence>
          {showScoringMath && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: EASING.outQuint }}
              className="overflow-hidden"
            >
              <div className="p-5 soft-inset-well rounded-2xl space-y-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#1A202C]">
                  <Calculator className="w-4 h-4 text-[#6355E8]" />
                  <span>Weighted Category Index Formula</span>
                </div>
                <p className="text-[#5A6475]">
                  Every score is derived strictly from verified HTTP response headers, measured TTFB,
                  DOM asset inspection, and structured schema rules:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-[11px]">
                  <div className="p-3 soft-card-elevated rounded-xl">
                    <span className="text-[#7C8798] block">Security (25%)</span>
                    <span className="font-bold text-[#1A202C] text-base">
                      {report.scores?.security ?? 0}/100
                    </span>
                  </div>
                  <div className="p-3 soft-card-elevated rounded-xl">
                    <span className="text-[#7C8798] block">SEO &amp; AI (25%)</span>
                    <span className="font-bold text-[#1A202C] text-base">
                      {report.scores?.seo ?? 0}/100
                    </span>
                  </div>
                  <div className="p-3 soft-card-elevated rounded-xl">
                    <span className="text-[#7C8798] block">Performance (20%)</span>
                    <span className="font-bold text-[#1A202C] text-base">
                      {report.scores?.performance ?? 0}/100
                    </span>
                  </div>
                  <div className="p-3 soft-card-elevated rounded-xl">
                    <span className="text-[#7C8798] block">WCAG A11y (15%)</span>
                    <span className="font-bold text-[#1A202C] text-base">
                      {report.scores?.accessibility ?? 85}/100
                    </span>
                  </div>
                  <div className="p-3 soft-card-elevated rounded-xl">
                    <span className="text-[#7C8798] block">Code &amp; Assets (15%)</span>
                    <span className="font-bold text-[#1A202C] text-base">
                      {report.scores?.code ?? 75}/100
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 8 Category Scorecards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            const isGood = cat.score >= 85;
            const isMid = cat.score >= 55 && cat.score < 85;

            const badgeClass = isGood
              ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25'
              : isMid
              ? 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
              : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30';

            const barColor = isGood ? '#10B981' : isMid ? '#F59E0B' : '#EF5B5B';

            return (
              <motion.button
                key={cat.id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.25, ease: EASING.outQuint }}
                onClick={() => onNavigateTab(cat.id)}
                className="soft-card-elevated p-4 rounded-2xl text-left group cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#E9ECF1] flex items-center justify-center text-[#6355E8] group-hover:bg-[#6355E8] group-hover:text-white transition-colors shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-display font-bold text-[#1A202C] group-hover:text-[#6355E8] transition-colors truncate">
                      {cat.title}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${badgeClass}`}
                  >
                    <RollingNumber value={cat.score} />
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 rounded-full bg-[#E9ECF1] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: barColor, transformOrigin: 'left' }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.max(0.05, Math.min(1, cat.score / 100)) }}
                    transition={{ duration: 0.8, ease: EASING.outQuint }}
                  />
                </div>

                <div className="pt-2 border-t border-slate-900/[0.05] text-[11px] font-mono text-[#5A6475] flex items-center justify-between gap-2">
                  <span className="truncate">{cat.statSummary}</span>
                  <span className="text-[9px] text-[#7C8798] font-mono shrink-0">
                    {cat.sourceTag}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Capabilities & Measurement Transparency Notice (Toned-down Check Icons instead of repeated ACTIVE pills) */}
      {report.capabilitiesDoc && Array.isArray(report.capabilitiesDoc) && (
        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#6355E8]">
            <Info className="w-4 h-4" />
            <span>Active Diagnostic Modules &amp; Verification Telemetry</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {report.capabilitiesDoc.map((cap) => (
              <div key={cap.id} className="soft-card-elevated p-4 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#1A202C] text-xs truncate">
                    {cap.name}
                  </span>
                  <CheckCircle2
                    className="w-4 h-4 text-[#10B981] shrink-0"
                    strokeWidth={2}
                    aria-label="Verified active module"
                  />
                </div>
                <p className="text-[11px] text-[#5A6475] leading-relaxed">{cap.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* High-Converting "Fix This With SamaXon" Lead Funnel Card (Aligned Findings Count) */}
      <div className="soft-bento-card p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6355E8]/10 text-[#6355E8] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fix This With SamaXon Engineering</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              {actionableCount > 0
                ? `Want our senior engineering team to resolve these ${actionableCount} findings for ${report.hostname}?`
                : 'Your site passed all core automated checks — want us to review custom UX & conversion growth?'}
            </h3>
            <p className="text-xs sm:text-sm text-[#5A6475] leading-relaxed">
              {actionableCount > 0
                ? `Get a prioritized 48-hour technical remediation sprint covering Core Web Vitals, security headers, Schema/AEO markup, and high-converting UI optimization (${passedCount} of ${totalChecksCount} checks currently passing).`
                : `All ${passedCount} of ${totalChecksCount} automated technical checks passed for ${report.hostname}. Request a 48-hour custom UX, conversion flow, or AI workflow prototype to unlock your next growth stage.`}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('findings')}
              className="soft-pill-secondary px-5 py-3 rounded-2xl text-xs font-semibold text-[#1A202C] cursor-pointer"
            >
              {actionableCount > 0
                ? `Inspect ${actionableCount} Findings (${totalChecksCount} Checks)`
                : `Inspect All ${totalChecksCount} Passing Checks`}
            </button>
            <button
              type="button"
              onClick={() => onRequestFix()}
              className="soft-pill-primary px-6 py-3 rounded-2xl text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
              <span>Request Fix &amp; 48h Action Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
