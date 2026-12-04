import React, { useState } from 'react';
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
import SlidingPillTrack from '../../ui/SlidingPillTrack';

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

  // All saved audits across all domains
  const allHistory = getAuditHistory();
  // Saved audits for the current domain (for historical before/after)
  const sameDomainHistory = getAuditHistory(currentReport.hostname);

  // Competitor / Site B state — filter out stale identical 61-score fallback entries
  const otherDomainSnap = allHistory.find(
    (h) =>
      h.hostname !== currentReport.hostname &&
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
      // Try GET /api/analyze-website?url=... first (cache-friendly & fast) then POST
      try {
        const res = await fetch(`/api/analyze-website?url=${encodeURIComponent(formattedUrl)}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (res.ok && data && data.reachable !== false) {
            normalized = normalizeToComprehensiveReport(data);
          }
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
    } catch (err: any) {
      setScanError(
        err?.message || 'Could not complete live scan of Site B. Please try another domain.'
      );
    } finally {
      setScanningSiteB(false);
    }
  };

  const getActionableCount = (rep: ComprehensiveAuditReport) =>
    rep.findings?.filter((f) => f.status === 'fail' || f.status === 'warn').length || 0;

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
          valA: currentReport.scores?.overall ?? currentReport.overallScore ?? 0,
          valB: siteBReport.scores?.overall ?? siteBReport.overallScore ?? 0,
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

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      data-lenis-prevent
    >
      <div
        className="soft-bento-card max-w-4xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 space-y-6 text-left"
        data-lenis-prevent
      >
        {/* Modal Header */}
        <div className="flex items-start sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#E9ECF1] flex items-center justify-center text-[#6355E8] shrink-0">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#1A202C]">
                Side-by-Side Website Benchmark &amp; Delta Compare
              </h3>
              <p className="text-xs text-[#5A6475]">
                Compare <span className="font-semibold text-[#1A202C]">{currentReport.hostname}</span>{' '}
                against any competitor URL live or track historical before/after snapshots
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="w-9 h-9 rounded-xl bg-[#E9ECF1] text-[#5A6475] hover:text-[#1A202C] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <SlidingPillTrack
          items={[
            {
              id: 'competitor' as CompareMode,
              label: 'Compare Two Websites (Site A vs Site B)',
              icon: <Globe className="w-3.5 h-3.5" />,
            },
            {
              id: 'historical' as CompareMode,
              label: `Historical Before / After (${sameDomainHistory.length})`,
              icon: <Clock className="w-3.5 h-3.5" />,
            },
          ]}
          activeId={mode}
          onChange={(id) => setMode(id)}
          ariaLabel="Comparison mode"
          trackClassName="p-1.5 rounded-2xl bg-[#E9ECF1] flex items-center gap-1.5"
          pillClassName="rounded-xl bg-white shadow-sm border border-slate-900/[0.06]"
          buttonClassName="flex-1 px-3.5 py-2 rounded-xl text-xs font-bold justify-center"
          activeButtonClassName="text-[#1A202C]"
          inactiveButtonClassName="text-[#5A6475] hover:text-[#1A202C]"
        />

        {mode === 'competitor' ? (
          <div className="space-y-5">
            {/* Site B Live Scanner / Selector Bar */}
            <div className="p-4 sm:p-5 soft-inset-well rounded-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-[#5A6475]">
                  Select or Scan Site B (Competitor / Benchmark URL):
                </label>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[#7C8798] font-mono">Quick Benchmark:</span>
                  {['stripe.com', 'linear.app', 'vercel.com', 'samaxon.site']
                    .filter((d) => d !== currentReport.hostname)
                    .slice(0, 3)
                    .map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={scanningSiteB}
                        onClick={() => handleScanSiteB(undefined, preset)}
                        className="px-2.5 py-0.5 rounded-full bg-white text-[#1A202C] hover:text-[#6355E8] font-semibold border border-slate-900/[0.06] shadow-2xs transition-colors cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                </div>
              </div>

              <form onSubmit={(e) => handleScanSiteB(e)} noValidate className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-grow">
                  <Globe className="w-4 h-4 text-[#6355E8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={siteBUrl}
                    onChange={(e) => {
                      setSiteBUrl(e.target.value);
                      if (scanError) setScanError(null);
                    }}
                    placeholder="Enter competitor domain (e.g. competitor.com or stripe.com)"
                    className="soft-input w-full !pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium bg-white"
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

              {/* Saved Snapshots Quick Picker */}
              {allHistory.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#7C8798] font-semibold">
                    Or pick saved snapshot:
                  </span>
                  {allHistory.slice(0, 5).map((snap) => {
                    const isSelected = siteBReport?.hostname === snap.hostname && siteBReport?.analyzedAt === snap.analyzedAt;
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
                            ? 'bg-[#6355E8] text-white border-transparent shadow-xs'
                            : 'bg-white text-[#1A202C] border-slate-900/[0.06] hover:border-[#6355E8]/40'
                        }`}
                      >
                        <span className="truncate max-w-[120px]">{snap.hostname}</span>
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

            {/* Side-by-Side Comparison Table */}
            {siteBReport ? (
              <div className="space-y-5">
                {/* Site A vs Site B Header Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Site A Card */}
                  <div className="soft-card-elevated p-4 sm:p-5 rounded-2xl border border-[#6355E8]/20 relative overflow-hidden">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#6355E8]/10 text-[#6355E8]">
                        Site A (Current Audit)
                      </span>
                      {siteAWins > siteBWins && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25">
                          <Trophy className="w-3 h-3" />
                          Overall Leader ({siteAWins}/{compareRows.length})
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-display font-bold text-base sm:text-lg text-[#1A202C] truncate">
                        {currentReport.hostname}
                      </h4>
                      <span className="font-display font-extrabold text-2xl text-[#6355E8]">
                        {currentReport.scores?.overall ?? currentReport.overallScore}/100
                      </span>
                    </div>
                  </div>

                  {/* Site B Card */}
                  <div className="soft-card-elevated p-4 sm:p-5 rounded-2xl border border-slate-900/[0.06] relative overflow-hidden">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#E9ECF1] text-[#5A6475]">
                        Site B (Benchmark)
                      </span>
                      {siteBWins > siteAWins && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25">
                          <Trophy className="w-3 h-3" />
                          Overall Leader ({siteBWins}/{compareRows.length})
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-display font-bold text-base sm:text-lg text-[#1A202C] truncate">
                        {siteBReport.hostname}
                      </h4>
                      <span className="font-display font-extrabold text-2xl text-[#1A202C]">
                        {siteBReport.scores?.overall ?? siteBReport.overallScore}/100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Metric-by-Metric Comparison Rows */}
                <div className="space-y-2">
                  {compareRows.map((row) => {
                    const isTie = row.valA === row.valB;
                    const aWins = !isTie && (row.lowerIsBetter ? row.valA < row.valB : row.valA > row.valB);
                    const bWins = !isTie && !aWins;

                    return (
                      <div
                        key={row.label}
                        className="p-3.5 soft-card-elevated rounded-xl grid grid-cols-12 items-center gap-2 text-xs"
                      >
                        <div className="col-span-12 sm:col-span-4 font-semibold text-[#1A202C]">
                          {row.label}
                        </div>

                        {/* Site A Metric */}
                        <div className="col-span-6 sm:col-span-4 flex items-center justify-between sm:justify-center gap-2 bg-[#F6F7FA] px-3 py-2 rounded-lg">
                          <span className="text-[10px] font-mono text-[#7C8798] sm:hidden">
                            {currentReport.hostname}:
                          </span>
                          <span className="font-mono font-bold text-sm text-[#1A202C]">
                            {row.valA}
                            {row.unit}
                          </span>
                          {aWins && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/20">
                              Winner
                            </span>
                          )}
                        </div>

                        {/* Site B Metric */}
                        <div className="col-span-6 sm:col-span-4 flex items-center justify-between sm:justify-center gap-2 bg-[#F6F7FA] px-3 py-2 rounded-lg">
                          <span className="text-[10px] font-mono text-[#7C8798] sm:hidden">
                            {siteBReport.hostname}:
                          </span>
                          <span className="font-mono font-bold text-sm text-[#1A202C]">
                            {row.valB}
                            {row.unit}
                          </span>
                          {bWins && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#10B981]/20">
                              Winner
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* High-Converting CTA Banner */}
                <div className="p-5 soft-inset-well rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#6355E8]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {siteAWins >= siteBWins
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
                    className="soft-pill-primary px-5 py-2.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Optimize My Site in 48h</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 soft-inset-well rounded-2xl text-center space-y-2">
                <Globe className="w-8 h-8 text-[#6355E8] mx-auto opacity-80" />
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
              <div className="space-y-2">
                <label className="block text-xs font-mono font-semibold uppercase text-[#5A6475]">
                  Select Baseline Audit of {currentReport.hostname} to Compare Against:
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
                local history. Run another scan after deploying fixes to compare before/after delta
                improvements, or switch to the{' '}
                <button
                  type="button"
                  onClick={() => setMode('competitor')}
                  className="text-[#6355E8] font-bold underline cursor-pointer"
                >
                  Compare Two Websites (Site A vs Site B)
                </button>{' '}
                tab above.
              </div>
            )}

            {historicalComparison && previousReport ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-4 soft-inset-well rounded-2xl text-xs">
                  <div>
                    <span className="text-[#7C8798] block text-[10px] font-mono uppercase">
                      Baseline Scan
                    </span>
                    <span className="font-mono font-bold text-sm text-[#1A202C]">
                      {historicalComparison.previousDate}
                    </span>
                    <span className="block text-xs font-mono text-[#6355E8] font-semibold">
                      Score: {previousReport.scores?.overall || 0}/100
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#7C8798] block text-[10px] font-mono uppercase">
                      Current Scan
                    </span>
                    <span className="font-mono font-bold text-sm text-[#1A202C]">
                      {historicalComparison.currentDate}
                    </span>
                    <span className="block text-xs font-mono text-[#6355E8] font-semibold">
                      Score: {currentReport.scores?.overall || 0}/100
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                    <span className="font-semibold text-[#1A202C]">Overall Health Rating</span>
                    <div className="flex items-center gap-3 font-mono">
                      <span>
                        {previousReport.scores?.overall || 0} →{' '}
                        {currentReport.scores?.overall || 0}
                      </span>
                      {renderDelta(historicalComparison.overallScoreDiff, false, ' pts')}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                    <span className="font-semibold text-[#1A202C]">Server TTFB (Latency)</span>
                    <div className="flex items-center gap-3 font-mono">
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

                  <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                    <span className="font-semibold text-[#1A202C]">HTML Document Weight</span>
                    <div className="flex items-center gap-3 font-mono">
                      <span>
                        {previousReport.performanceData?.htmlSizeKb ?? 0}KB →{' '}
                        {currentReport.performanceData?.htmlSizeKb ?? 0}KB
                      </span>
                      {renderDelta(historicalComparison.htmlSizeDiffKb, true, 'KB')}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                    <span className="font-semibold text-[#1A202C]">
                      Critical Issues Identified
                    </span>
                    <div className="flex items-center gap-3 font-mono">
                      <span>
                        {previousReport.findings?.filter((f) => f.severity === 'critical').length ||
                          0}{' '}
                        →{' '}
                        {currentReport.findings?.filter((f) => f.severity === 'critical').length ||
                          0}
                      </span>
                      {renderDelta(historicalComparison.criticalIssuesDiff, true)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                    <span className="font-semibold text-[#1A202C]">Performance Score</span>
                    <div className="flex items-center gap-3 font-mono">
                      <span>
                        {previousReport.scores?.performance || 0} →{' '}
                        {currentReport.scores?.performance || 0}
                      </span>
                      {renderDelta(historicalComparison.performanceScoreDiff, false, ' pts')}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                    <span className="font-semibold text-[#1A202C]">Security Score</span>
                    <div className="flex items-center gap-3 font-mono">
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

        {/* Modal Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-900/[0.06]">
          <button
            type="button"
            onClick={onClose}
            className="soft-pill-secondary px-5 py-2.5 rounded-xl text-xs font-semibold text-[#1A202C] cursor-pointer"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
