'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  X,
  GitCompare,
  Globe,
  RefreshCw,
  Trophy,
  Wrench,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';
import {
  getAuditHistory,
  getStoredAuditReport,
  compareAuditReports,
  saveAuditToHistory,
} from '../../../utils/auditEngine/auditHistory';
import { runClientWebsiteAudit } from '../../../utils/clientWebsiteAnalyzer';
import { normalizeToComprehensiveReport } from '../WebsiteAnalyzer';
import CustomSelect from '../../ui/CustomSelect';
import { useScrollLock } from '../../../utils/useScrollLock';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../../utils/friendlyError';

interface AuditCompareModalProps {
  currentReport: ComprehensiveAuditReport;
  onClose: () => void;
}

type CompareMode = 'competitor' | 'historical';

export const AuditCompareModal: React.FC<AuditCompareModalProps> = ({
  currentReport,
  onClose,
}) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<CompareMode>('competitor');

  // Lock background page scroll cleanly on mobile & desktop
  useScrollLock(true);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // All saved audits across all domains
  const allHistory = getAuditHistory();
  // Saved audits for the current domain (for historical before/after)
  const sameDomainHistory = getAuditHistory(currentReport.hostname);

  // Deduplicated latest snapshot per unique domain for the quick-picker
  const uniqueDomainSnapshots = useMemo(() => {
    const seen = new Set<string>();
    const list = [];
    for (const snap of allHistory) {
      const key = snap.hostname.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(snap);
      }
    }
    return list;
  }, [allHistory]);

  // Competitor / Site B state — prefer another domain first
  const otherDomainSnap = uniqueDomainSnapshots.find(
    (h) =>
      h.hostname.toLowerCase() !== currentReport.hostname.toLowerCase() &&
      !(h.overallScore === 61 && currentReport.scores?.overall === 61)
  );
  const initialSiteBReport = otherDomainSnap
    ? getStoredAuditReport(otherDomainSnap.id)
    : null;

  const [siteBUrl, setSiteBUrl] = useState<string>(
    otherDomainSnap ? otherDomainSnap.hostname : ''
  );
  const [siteBReport, setSiteBReport] = useState<ComprehensiveAuditReport | null>(
    initialSiteBReport
  );
  const [scanningSiteB, setScanningSiteB] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  // Historical before/after state
  const [selectedPreviousId, setSelectedPreviousId] = useState<string>(
    sameDomainHistory.length > 1
      ? sameDomainHistory[1].id
      : sameDomainHistory[0]?.id || ''
  );

  const previousReport = selectedPreviousId ? getStoredAuditReport(selectedPreviousId) : null;
  const historicalComparison = previousReport
    ? compareAuditReports(previousReport, currentReport)
    : null;

  const historyOptions = sameDomainHistory.map((h) => ({
    value: h.id,
    label: `${new Date(h.analyzedAt).toLocaleString()} — Score: ${h.overallScore}/100 (${
      h.criticalCount
    } critical)`,
  }));

  const handleScanSiteB = async (e?: React.FormEvent, presetDomain?: string) => {
    if (e) e.preventDefault();
    const rawTarget = (presetDomain ?? siteBUrl).trim();
    if (!rawTarget) {
      setScanError('Please enter a competitor or second website URL to compare.');
      return;
    }

    let formattedUrl = rawTarget;
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    try {
      const parsed = new URL(formattedUrl);
      if (!parsed.hostname.includes('.')) {
        setScanError('Please enter a valid domain name (e.g. stripe.com or linear.app).');
        return;
      }
    } catch {
      setScanError('Please enter a valid domain name (e.g. stripe.com or linear.app).');
      return;
    }

    setSiteBUrl(rawTarget);
    setScanError(null);
    setScanningSiteB(true);

    try {
      let normalized: ComprehensiveAuditReport | null = null;
      try {
        const res = await fetch(`/api/analyze-website?url=${encodeURIComponent(formattedUrl)}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
        const parsed = await safeParseJsonResponse<any>(res);
        if (parsed.ok && parsed.data && parsed.data.reachable !== false) {
          normalized = normalizeToComprehensiveReport(parsed.data);
        }
      } catch {
        // Fallback to client audit below
      }

      if (!normalized) {
        const fallbackData = await runClientWebsiteAudit(formattedUrl);
        normalized = normalizeToComprehensiveReport(fallbackData);
      }

      saveAuditToHistory(normalized);
      setSiteBReport(normalized);
    } catch (err: unknown) {
      setScanError(
        toFriendlyErrorMessage(
          err,
          'Could not scan the second website right now. Please try another domain or try again in a moment.'
        )
      );
    } finally {
      setScanningSiteB(false);
    }
  };

  const getActionableCount = (rep: ComprehensiveAuditReport) =>
    rep.findings?.filter((f) => f.status === 'fail' || f.status === 'warn').length || 0;

  const isSameDomain =
    Boolean(siteBReport) &&
    currentReport.hostname.toLowerCase() === siteBReport!.hostname.toLowerCase();

  const scoreA = currentReport.scores?.overall ?? currentReport.overallScore ?? 0;
  const scoreB = siteBReport
    ? siteBReport.scores?.overall ?? siteBReport.overallScore ?? 0
    : 0;
  const isSameDomainTie = isSameDomain && scoreA === scoreB;

  const compareRows: Array<{
    label: string;
    valA: number;
    valB: number;
    unit?: string;
    lowerIsBetter?: boolean;
  }> = siteBReport
    ? [
        {
          label: 'Overall Health Score',
          valA: scoreA,
          valB: scoreB,
          unit: '/100',
        },
        {
          label: 'Performance & Speed',
          valA: currentReport.scores?.performance ?? 0,
          valB: siteBReport.scores?.performance ?? 0,
          unit: '/100',
        },
        {
          label: 'Technical SEO & AEO',
          valA: currentReport.scores?.seo ?? 0,
          valB: siteBReport.scores?.seo ?? 0,
          unit: '/100',
        },
        {
          label: 'Accessibility (WCAG 2.1)',
          valA: currentReport.scores?.accessibility ?? 0,
          valB: siteBReport.scores?.accessibility ?? 0,
          unit: '/100',
        },
        {
          label: 'Security & TLS Headers',
          valA: currentReport.scores?.security ?? 0,
          valB: siteBReport.scores?.security ?? 0,
          unit: '/100',
        },
        {
          label: 'Code & Asset Quality',
          valA: currentReport.scores?.code ?? 0,
          valB: siteBReport.scores?.code ?? 0,
          unit: '/100',
        },
        {
          label: 'Server Response (TTFB)',
          valA: currentReport.performanceData?.ttfbMs ?? currentReport.responseTimeMs ?? 0,
          valB: siteBReport.performanceData?.ttfbMs ?? siteBReport.responseTimeMs ?? 0,
          unit: 'ms',
          lowerIsBetter: true,
        },
        {
          label: 'HTML Document Weight',
          valA: currentReport.performanceData?.htmlSizeKb ?? 0,
          valB: siteBReport.performanceData?.htmlSizeKb ?? 0,
          unit: 'KB',
          lowerIsBetter: true,
        },
        {
          label: 'Actionable Findings (Crit + Warn)',
          valA: getActionableCount(currentReport),
          valB: getActionableCount(siteBReport),
          unit: '',
          lowerIsBetter: true,
        },
      ]
    : [];

  let siteAWins = 0;
  let siteBWins = 0;
  compareRows.forEach((r) => {
    if (r.valA === r.valB) return;
    const aBetter = r.lowerIsBetter ? r.valA < r.valB : r.valA > r.valB;
    if (aBetter) siteAWins++;
    else siteBWins++;
  });

  const renderDelta = (val: number, invert = false, unit = '') => {
    if (val === 0)
      return <span className="text-[#7C8798] font-mono text-xs">No change (0{unit})</span>;
    const isPositiveGood = invert ? val < 0 : val > 0;
    const sign = val > 0 ? '+' : '';

    return (
      <span
        className={`inline-flex items-center gap-0.5 font-mono text-xs font-bold ${
          isPositiveGood ? 'text-[#059669]' : 'text-[#E11D48]'
        }`}
      >
        {sign}
        {val}
        {unit}
      </span>
    );
  };

  const modalContent = (
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-compare-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9990,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
    >
      <div
        data-lenis-prevent
        data-modal-dialog
        style={{
          width: 'calc(100vw - 16px)',
          maxWidth: '896px',
          maxHeight: '88dvh',
          backgroundColor: '#F6F7FA',
          zIndex: 9991,
        }}
        className="w-full max-w-4xl mx-auto rounded-3xl bg-[#F6F7FA] border border-white shadow-2xl flex flex-col overflow-hidden text-left"
      >
        {/* Sticky Top Header */}
        <div
          style={{ backgroundColor: '#FFFFFF' }}
          className="px-4 sm:px-7 py-3.5 sm:py-5 bg-white border-b border-slate-900/[0.06] flex items-center justify-between gap-3 shrink-0"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#E9ECF1] flex items-center justify-center text-[#5146D6] shrink-0">
              <GitCompare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="audit-compare-modal-title"
                className="font-display font-bold text-base sm:text-xl text-[#171A24] truncate"
              >
                Side-by-Side Website Benchmark
              </h3>
              <p className="text-xs text-[#5B6475] truncate">
                Comparing{' '}
                <span className="font-semibold text-[#171A24]">{currentReport.hostname}</span> live
                or across historical snapshots
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="w-9 h-9 rounded-full bg-[#E9ECF1] hover:bg-[#dfe3eb] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Single Vertically Scrollable Body (Zero Horizontal Scroll) */}
        <div
          data-lenis-prevent
          data-modal-scroll
          style={{
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain',
          }}
          className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3.5 sm:px-7 py-4 sm:py-6 space-y-5"
        >
          {/* Full-Width 2-Column Mode Switcher Tabs (Zero Clipping on 360px Viewports) */}
          <div
            role="tablist"
            aria-label="Comparison mode"
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#E9ECF1] border border-white/80 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'competitor'}
              onClick={() => setMode('competitor')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer truncate ${
                mode === 'competitor'
                  ? 'bg-white text-[#171A24] shadow-[0_4px_12px_-2px_rgba(23,26,36,0.10)] border border-slate-900/[0.06]'
                  : 'text-[#5B6475] hover:text-[#171A24]'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#5146D6] shrink-0" />
              <span className="truncate">Site A vs Site B</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'historical'}
              onClick={() => setMode('historical')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer truncate ${
                mode === 'historical'
                  ? 'bg-white text-[#171A24] shadow-[0_4px_12px_-2px_rgba(23,26,36,0.10)] border border-slate-900/[0.06]'
                  : 'text-[#5B6475] hover:text-[#171A24]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#5146D6] shrink-0" />
              <span className="truncate">History ({sameDomainHistory.length})</span>
            </button>
          </div>

          {mode === 'competitor' ? (
            <div className="space-y-5">
              {/* Site B Live Scanner / Selector Bar */}
              <div className="p-3.5 sm:p-5 soft-inset-well rounded-2xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-[#5A6475]">
                    Scan Site B (Competitor URL):
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-[#7C8798] font-mono">Presets:</span>
                    {['stripe.com', 'linear.app', 'vercel.com', 'samaxon.site']
                      .filter((d) => d !== currentReport.hostname)
                      .slice(0, 3)
                      .map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          disabled={scanningSiteB}
                          onClick={() => handleScanSiteB(undefined, preset)}
                          className="px-2.5 py-0.5 rounded-full bg-white text-[#1A202C] hover:text-[#5146D6] font-semibold border border-slate-900/[0.06] shadow-2xs transition-colors cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                  </div>
                </div>

                <form
                  onSubmit={(e) => handleScanSiteB(e)}
                  noValidate
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <div className="relative flex-grow">
                    <Globe className="w-4 h-4 text-[#5146D6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={siteBUrl}
                      onChange={(e) => {
                        setSiteBUrl(e.target.value);
                        if (scanError) setScanError(null);
                      }}
                      placeholder="Enter Site B URL (e.g. stripe.com)"
                      className="soft-input w-full !pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-medium bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={scanningSiteB}
                    className="soft-pill-primary px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {scanningSiteB ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Scanning Site B...</span>
                      </>
                    ) : (
                      <>
                        <GitCompare className="w-3.5 h-3.5" />
                        <span>Compare Live</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Deduplicated Saved Snapshots Quick Picker */}
                {uniqueDomainSnapshots.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#7C8798] font-semibold">
                      Saved domains:
                    </span>
                    {uniqueDomainSnapshots.slice(0, 5).map((snap) => {
                      const isSelected =
                        siteBReport?.hostname.toLowerCase() === snap.hostname.toLowerCase();
                      return (
                        <button
                          key={snap.id}
                          type="button"
                          onClick={() => {
                            const rep = getStoredAuditReport(snap.id);
                            if (rep) {
                              setSiteBReport(rep);
                              setSiteBUrl(rep.hostname);
                              setScanError(null);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-[#5146D6] text-white border-transparent shadow-xs'
                              : 'bg-white text-[#1A202C] border-slate-900/[0.06] hover:border-[#5146D6]/40'
                          }`}
                        >
                          <span className="truncate max-w-[125px]">{snap.hostname}</span>
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                              isSelected ? 'bg-white/20 text-white' : 'bg-[#E9ECF1] text-[#1A202C]'
                            }`}
                          >
                            {snap.overallScore}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {scanError && (
                  <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#EF5B5B]/25 text-[#E11D48] text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{scanError}</span>
                  </div>
                )}
              </div>

              {/* Side-by-Side Comparison Cards & Metric Rows */}
              {siteBReport ? (
                <div className="space-y-4">
                  {/* Site A vs Site B Header Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Site A Card */}
                    <div className="soft-card-elevated p-4 rounded-2xl border border-[#5146D6]/20 relative overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#5146D6]/10 text-[#5146D6]">
                          Site A (Current)
                        </span>
                        {isSameDomainTie ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E9ECF1] text-[#5B6475]">
                            Tie / Same Domain
                          </span>
                        ) : siteAWins > siteBWins ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25">
                            <Trophy className="w-3 h-3 shrink-0" />
                            <span>
                              Overall Leader ({siteAWins}/{compareRows.length})
                            </span>
                          </span>
                        ) : siteAWins === siteBWins ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E9ECF1] text-[#5B6475]">
                            Overall Tie ({siteAWins}/{compareRows.length})
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-display font-bold text-base sm:text-lg text-[#1A202C] truncate">
                          {currentReport.hostname}
                        </h4>
                        <span className="font-display font-extrabold text-xl sm:text-2xl text-[#5146D6] tabular-nums shrink-0">
                          {scoreA}/100
                        </span>
                      </div>
                    </div>

                    {/* Site B Card */}
                    <div className="soft-card-elevated p-4 rounded-2xl border border-slate-900/[0.06] relative overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#E9ECF1] text-[#5A6475]">
                          Site B (Benchmark)
                        </span>
                        {isSameDomainTie ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E9ECF1] text-[#5B6475]">
                            Tie / Same Domain
                          </span>
                        ) : siteBWins > siteAWins ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25">
                            <Trophy className="w-3 h-3 shrink-0" />
                            <span>
                              Overall Leader ({siteBWins}/{compareRows.length})
                            </span>
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-display font-bold text-base sm:text-lg text-[#1A202C] truncate">
                          {siteBReport.hostname}
                        </h4>
                        <span className="font-display font-extrabold text-xl sm:text-2xl text-[#1A202C] tabular-nums shrink-0">
                          {scoreB}/100
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2-Part Vertical Metric Cards (Zero Squished Winner Badges on Mobile!) */}
                  <div className="space-y-2.5">
                    {compareRows.map((row) => {
                      const isTie = row.valA === row.valB || isSameDomainTie;
                      const aWins =
                        !isTie && (row.lowerIsBetter ? row.valA < row.valB : row.valA > row.valB);
                      const bWins = !isTie && !aWins;

                      return (
                        <div
                          key={row.label}
                          className="p-3.5 soft-card-elevated rounded-2xl space-y-2.5 text-xs"
                        >
                          {/* Top Row: Metric Name + Un-Squished Winner Pill */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs sm:text-sm text-[#171A24]">
                              {row.label}
                            </span>

                            {aWins ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25 whitespace-nowrap shrink-0">
                                Site A Leads
                              </span>
                            ) : bWins ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25 whitespace-nowrap shrink-0">
                                Site B Leads
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E9ECF1] text-[#5B6475] whitespace-nowrap shrink-0">
                                Tied
                              </span>
                            )}
                          </div>

                          {/* Bottom Row: Side-by-Side 2-Column Value Boxes */}
                          <div className="grid grid-cols-2 gap-2.5">
                            {/* Site A Box */}
                            <div
                              className={`rounded-xl px-3 py-2.5 border transition-colors ${
                                aWins
                                  ? 'bg-[#ECFDF5]/60 border-[#10B981]/30'
                                  : 'bg-[#F6F7FA] border-slate-900/[0.05]'
                              }`}
                            >
                              <div className="text-[11px] font-mono text-[#5B6475] truncate">
                                A: {currentReport.hostname}
                              </div>
                              <div
                                className={`font-mono font-bold text-sm sm:text-base tabular-nums mt-0.5 ${
                                  aWins ? 'text-[#059669]' : 'text-[#171A24]'
                                }`}
                              >
                                {row.valA}
                                {row.unit}
                              </div>
                            </div>

                            {/* Site B Box */}
                            <div
                              className={`rounded-xl px-3 py-2.5 border transition-colors ${
                                bWins
                                  ? 'bg-[#ECFDF5]/60 border-[#10B981]/30'
                                  : 'bg-[#F6F7FA] border-slate-900/[0.05]'
                              }`}
                            >
                              <div className="text-[11px] font-mono text-[#5B6475] truncate">
                                B: {siteBReport.hostname}
                              </div>
                              <div
                                className={`font-mono font-bold text-sm sm:text-base tabular-nums mt-0.5 ${
                                  bWins ? 'text-[#059669]' : 'text-[#171A24]'
                                }`}
                              >
                                {row.valB}
                                {row.unit}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* High-Converting CTA Banner */}
                  <div className="p-4 sm:p-5 soft-inset-well rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#5146D6]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {isSameDomainTie
                            ? `${currentReport.hostname} benchmarked at ${scoreA}/100`
                            : siteAWins >= siteBWins
                            ? `${currentReport.hostname} leads in ${siteAWins} of ${compareRows.length} benchmarks`
                            : `${siteBReport.hostname} outperforms ${currentReport.hostname} in ${siteBWins} of ${compareRows.length} benchmarks`}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6475]">
                        Want SamaXon Engineering to optimize{' '}
                        <strong className="text-[#1A202C]">{currentReport.hostname}</strong> to beat
                        every benchmark in 48 hours?
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        const params = new URLSearchParams({
                          url: currentReport.finalUrl || currentReport.url,
                          score: String(currentReport.scores?.overall || 0),
                        });
                        navigate(`/audit-fix-request?${params.toString()}`);
                      }}
                      className="soft-pill-primary w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Optimize My Site in 48h</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 sm:p-8 soft-inset-well rounded-2xl text-center space-y-2">
                  <Globe className="w-8 h-8 text-[#5146D6] mx-auto opacity-80" />
                  <h4 className="font-display font-bold text-sm text-[#1A202C]">
                    Enter any second website URL above to run a live side-by-side benchmark
                  </h4>
                  <p className="text-xs text-[#5A6475] max-w-md mx-auto">
                    Compare Overall Health, Core Web Vitals, TTFB latency, Technical SEO, WCAG
                    Accessibility, and Security Headers side by side.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Historical Before / After Tab */
            <div className="space-y-4">
              {sameDomainHistory.length > 1 ? (
                <div className="space-y-2 relative z-30">
                  <label className="block text-xs font-mono font-semibold uppercase text-[#5A6475]">
                    Select Baseline Audit of {currentReport.hostname}:
                  </label>
                  <CustomSelect
                    options={historyOptions}
                    value={selectedPreviousId}
                    onChange={(val) => setSelectedPreviousId(val)}
                    placeholder="Choose baseline audit"
                  />
                </div>
              ) : (
                <div className="p-4 soft-inset-well rounded-2xl text-xs text-[#5A6475]">
                  This is the first audit logged for <strong>{currentReport.hostname}</strong> in
                  local history. Run another scan after deploying fixes to compare before/after
                  delta improvements, or switch to the{' '}
                  <button
                    type="button"
                    onClick={() => setMode('competitor')}
                    className="text-[#5146D6] font-bold underline cursor-pointer"
                  >
                    Site A vs Site B
                  </button>{' '}
                  tab above.
                </div>
              )}

              {historicalComparison && previousReport ? (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3 p-4 soft-inset-well rounded-2xl text-xs">
                    <div className="min-w-0">
                      <span className="text-[#7C8798] block text-[10px] font-mono uppercase">
                        Baseline Scan
                      </span>
                      <span className="font-mono font-bold text-xs sm:text-sm text-[#1A202C] block truncate">
                        {historicalComparison.previousDate}
                      </span>
                      <span className="block text-xs font-mono text-[#5146D6] font-semibold mt-0.5">
                        Score: {previousReport.scores?.overall || 0}/100
                      </span>
                    </div>
                    <div className="text-right min-w-0">
                      <span className="text-[#7C8798] block text-[10px] font-mono uppercase">
                        Current Scan
                      </span>
                      <span className="font-mono font-bold text-xs sm:text-sm text-[#1A202C] block truncate">
                        {historicalComparison.currentDate}
                      </span>
                      <span className="block text-xs font-mono text-[#5146D6] font-semibold mt-0.5">
                        Score: {currentReport.scores?.overall || 0}/100
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 soft-card-elevated rounded-xl">
                      <span className="font-semibold text-[#1A202C]">Overall Health Rating</span>
                      <div className="flex items-center gap-2.5 font-mono">
                        <span>
                          {previousReport.scores?.overall || 0} →{' '}
                          {currentReport.scores?.overall || 0}
                        </span>
                        {renderDelta(historicalComparison.overallScoreDiff, false, ' pts')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 soft-card-elevated rounded-xl">
                      <span className="font-semibold text-[#1A202C]">Server TTFB (Latency)</span>
                      <div className="flex items-center gap-2.5 font-mono">
                        <span>
                          {previousReport.performanceData?.ttfbMs ??
                            previousReport.responseTimeMs ??
                            0}
                          ms →{' '}
                          {currentReport.performanceData?.ttfbMs ??
                            currentReport.responseTimeMs ??
                            0}
                          ms
                        </span>
                        {renderDelta(historicalComparison.ttfbDiffMs, true, 'ms')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 soft-card-elevated rounded-xl">
                      <span className="font-semibold text-[#1A202C]">HTML Document Weight</span>
                      <div className="flex items-center gap-2.5 font-mono">
                        <span>
                          {previousReport.performanceData?.htmlSizeKb ?? 0}KB →{' '}
                          {currentReport.performanceData?.htmlSizeKb ?? 0}KB
                        </span>
                        {renderDelta(historicalComparison.htmlSizeDiffKb, true, 'KB')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 soft-card-elevated rounded-xl">
                      <span className="font-semibold text-[#1A202C]">
                        Critical Issues Identified
                      </span>
                      <div className="flex items-center gap-2.5 font-mono">
                        <span>
                          {previousReport.findings?.filter((f) => f.severity === 'critical')
                            .length || 0}{' '}
                          →{' '}
                          {currentReport.findings?.filter((f) => f.severity === 'critical')
                            .length || 0}
                        </span>
                        {renderDelta(historicalComparison.criticalIssuesDiff, true)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 soft-card-elevated rounded-xl">
                      <span className="font-semibold text-[#1A202C]">Performance Score</span>
                      <div className="flex items-center gap-2.5 font-mono">
                        <span>
                          {previousReport.scores?.performance || 0} →{' '}
                          {currentReport.scores?.performance || 0}
                        </span>
                        {renderDelta(historicalComparison.performanceScoreDiff, false, ' pts')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 soft-card-elevated rounded-xl">
                      <span className="font-semibold text-[#1A202C]">Security Score</span>
                      <div className="flex items-center gap-2.5 font-mono">
                        <span>
                          {previousReport.scores?.security || 0} →{' '}
                          {currentReport.scores?.security || 0}
                        </span>
                        {renderDelta(historicalComparison.securityScoreDiff, false, ' pts')}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Sticky Bottom Footer */}
        <div
          style={{ backgroundColor: '#FFFFFF' }}
          className="px-4 sm:px-7 py-3 sm:py-4 bg-white border-t border-slate-900/[0.06] flex justify-end shrink-0"
        >
          <button
            type="button"
            onClick={onClose}
            className="soft-pill-secondary w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-[#1A202C] cursor-pointer justify-center"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
