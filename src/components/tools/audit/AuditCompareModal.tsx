import React, { useState } from 'react';
import { X, GitCompare } from 'lucide-react';
import { ComprehensiveAuditReport } from '../../../utils/auditEngine/types';
import { getAuditHistory, getStoredAuditReport, compareAuditReports } from '../../../utils/auditEngine/auditHistory';
import CustomSelect from '../../ui/CustomSelect';

interface AuditCompareModalProps {
  currentReport: ComprehensiveAuditReport;
  onClose: () => void;
}

export const AuditCompareModal: React.FC<AuditCompareModalProps> = ({
  currentReport,
  onClose
}) => {
  const history = getAuditHistory(currentReport.hostname);
  const [selectedPreviousId, setSelectedPreviousId] = useState<string>(
    history.length > 1 ? history[1].id : (history[0]?.id || '')
  );

  const previousReport = selectedPreviousId ? getStoredAuditReport(selectedPreviousId) : null;
  const comparison = previousReport ? compareAuditReports(previousReport, currentReport) : null;

  const historyOptions = history.map(h => ({
    value: h.id,
    label: `${new Date(h.analyzedAt).toLocaleString()} — Score: ${h.overallScore}/100 (${h.criticalCount} critical)`
  }));

  const renderDelta = (val: number, invert = false, unit = '') => {
    if (val === 0) return <span className="text-[#7C8798] font-mono text-xs">No change (0{unit})</span>;
    const isPositiveGood = invert ? val < 0 : val > 0;
    const sign = val > 0 ? '+' : '';

    return (
      <span className={`inline-flex items-center gap-0.5 font-mono text-xs font-bold ${
        isPositiveGood ? 'text-[#059669]' : 'text-[#E11D48]'
      }`}>
        {sign}{val}{unit}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4"
      data-lenis-prevent
    >
      <div
        className="soft-bento-card max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-left"
        data-lenis-prevent
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E9ECF1] flex items-center justify-center text-[#6355E8]">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-[#1A202C]">
                Audit Before / After Comparison
              </h3>
              <p className="text-xs text-[#5A6475]">
                Comparing current audit with historical scans of {currentReport.hostname}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="w-9 h-9 rounded-xl bg-[#E9ECF1] text-[#5A6475] hover:text-[#1A202C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Previous Scan CustomSelect */}
        {history.length > 1 ? (
          <div className="space-y-2">
            <label className="block text-xs font-mono font-semibold uppercase text-[#5A6475]">
              Select Baseline Audit to Compare Against:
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
            This is the first audit logged for this domain in local history. Future audit runs will allow direct side-by-side delta comparisons.
          </div>
        )}

        {/* Comparison Matrix */}
        {comparison && previousReport ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 p-4 soft-inset-well rounded-2xl text-xs">
              <div>
                <span className="text-[#7C8798] block text-[10px] font-mono uppercase">Baseline Scan</span>
                <span className="font-mono font-bold text-sm text-[#1A202C]">
                  {comparison.previousDate}
                </span>
                <span className="block text-xs font-mono text-[#6355E8] font-semibold">
                  Score: {previousReport.scores?.overall || 0}/100
                </span>
              </div>
              <div className="text-right">
                <span className="text-[#7C8798] block text-[10px] font-mono uppercase">Current Scan</span>
                <span className="font-mono font-bold text-sm text-[#1A202C]">
                  {comparison.currentDate}
                </span>
                <span className="block text-xs font-mono text-[#6355E8] font-semibold">
                  Score: {currentReport.scores?.overall || 0}/100
                </span>
              </div>
            </div>

            {/* Metric Rows */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                <span className="font-semibold text-[#1A202C]">Overall Health Rating</span>
                <div className="flex items-center gap-3 font-mono">
                  <span>{previousReport.scores?.overall || 0} → {currentReport.scores?.overall || 0}</span>
                  {renderDelta(comparison.overallScoreDiff, false, ' pts')}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                <span className="font-semibold text-[#1A202C]">Server TTFB (Latency)</span>
                <div className="flex items-center gap-3 font-mono">
                  <span>{previousReport.performanceData?.ttfbMs ?? previousReport.responseTimeMs ?? 0}ms → {currentReport.performanceData?.ttfbMs ?? currentReport.responseTimeMs ?? 0}ms</span>
                  {renderDelta(comparison.ttfbDiffMs, true, 'ms')}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                <span className="font-semibold text-[#1A202C]">HTML Document Weight</span>
                <div className="flex items-center gap-3 font-mono">
                  <span>{previousReport.performanceData?.htmlSizeKb ?? 0}KB → {currentReport.performanceData?.htmlSizeKb ?? 0}KB</span>
                  {renderDelta(comparison.htmlSizeDiffKb, true, 'KB')}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                <span className="font-semibold text-[#1A202C]">Critical Issues Identified</span>
                <div className="flex items-center gap-3 font-mono">
                  <span>{previousReport.findings?.filter(f => f.severity === 'critical').length || 0} → {currentReport.findings?.filter(f => f.severity === 'critical').length || 0}</span>
                  {renderDelta(comparison.criticalIssuesDiff, true)}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                <span className="font-semibold text-[#1A202C]">Performance Score</span>
                <div className="flex items-center gap-3 font-mono">
                  <span>{previousReport.scores?.performance || 0} → {currentReport.scores?.performance || 0}</span>
                  {renderDelta(comparison.performanceScoreDiff, false, ' pts')}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 soft-card-elevated rounded-xl">
                <span className="font-semibold text-[#1A202C]">Security Score</span>
                <div className="flex items-center gap-3 font-mono">
                  <span>{previousReport.scores?.security || 0} → {currentReport.scores?.security || 0}</span>
                  {renderDelta(comparison.securityScoreDiff, false, ' pts')}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="soft-pill-primary px-5 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
