'use client';

import React from 'react';
import { AlertTriangle, RefreshCw, ArrowLeft, HelpCircle } from 'lucide-react';

export interface CustomErrorStateProps {
  title: string;
  whatWentWrong: string;
  whyItMatters: string;
  howToFix: string;
  technicalDetails?: string;
  onRetry?: () => void;
  onReset?: () => void;
  actionText?: string;
  className?: string;
}

export default function CustomErrorState({
  title,
  whatWentWrong,
  whyItMatters,
  howToFix,
  technicalDetails,
  onRetry,
  onReset,
  actionText = 'Try Again',
  className = ''
}: CustomErrorStateProps) {
  return (
    <div
      className={`p-6 sm:p-8 rounded-[24px] border border-rose-200/80 bg-[#F6F7FA] text-left space-y-4 shadow-[0_20px_44px_-12px_rgba(23,26,36,0.06),inset_0_1.5px_0_0_rgba(255,255,255,0.95)] animate-fade-in ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-[14px] bg-rose-50 border border-rose-200/60 text-rose-600 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
          <AlertTriangle className="w-5 h-5" strokeWidth={1.85} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-base font-bold text-[#171A24]">
            {title}
          </h4>
          <p className="text-xs text-[#5B6475] mt-1 leading-relaxed">
            {whatWentWrong}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        <div className="p-4 rounded-[18px] bg-white border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.04)] space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#171A24]">
            <HelpCircle className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
            <span>Why this matters</span>
          </div>
          <p className="text-xs text-[#5B6475] leading-relaxed">
            {whyItMatters}
          </p>
        </div>

        <div className="p-4 rounded-[18px] bg-white border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.04)] space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#171A24]">
            <RefreshCw className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2} />
            <span>How to resolve</span>
          </div>
          <p className="text-xs text-[#5B6475] leading-relaxed">
            {howToFix}
          </p>
        </div>
      </div>

      {technicalDetails && (
        <details className="text-xs text-[#5B6475] bg-white p-3 rounded-[14px] border border-slate-900/[0.06] cursor-pointer">
          <summary className="font-mono font-semibold text-[#171A24] select-none">
            Technical diagnostic details
          </summary>
          <pre className="mt-2 p-3 bg-[#E9ECF1] text-[#171A24] font-mono text-[11px] rounded-[12px] overflow-x-auto whitespace-pre-wrap">
            {technicalDetails}
          </pre>
        </details>
      )}

      {(onRetry || onReset) && (
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-[0_8px_18px_-4px_rgba(225,29,72,0.3)]"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>{actionText}</span>
            </button>
          )}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="px-5 py-2.5 bg-white hover:bg-[#FAFBFD] text-[#171A24] border border-slate-900/[0.08] rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>Reset & Start Over</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
