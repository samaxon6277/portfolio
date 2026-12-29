'use client';

import React from 'react';
import { Sparkles, ArrowRight, RefreshCw } from 'lucide-react';

export interface CustomEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

export default function CustomEmptyState({
  icon,
  title,
  description,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  className = ''
}: CustomEmptyStateProps) {
  return (
    <div
      className={`p-8 sm:p-12 text-center rounded-[24px] border border-white/90 bg-[#F6F7FA] shadow-[0_20px_44px_-12px_rgba(23,26,36,0.06),0_4px_12px_-2px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,0.95),0_0_0_1px_rgba(15,23,42,0.06)] flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      <div className="w-14 h-14 rounded-[18px] bg-white text-[#5146D6] border border-slate-900/[0.06] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(23,26,36,0.06)]">
        {icon || <Sparkles className="w-6 h-6" strokeWidth={1.75} />}
      </div>

      <div className="max-w-md space-y-1.5">
        <h4 className="font-display text-base font-bold text-[#171A24]">
          {title}
        </h4>
        <p className="text-xs text-[#5B6475] leading-relaxed">
          {description}
        </p>
      </div>

      {(actionText || secondaryActionText) && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {actionText && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="px-5 py-2.5 bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] text-white hover:brightness-110 text-xs font-semibold rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 cursor-pointer flex items-center gap-2 shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)]"
            >
              <span>{actionText}</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} />
            </button>
          )}

          {secondaryActionText && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="px-4 py-2.5 bg-white hover:bg-[#FAFBFD] text-[#171A24] border border-slate-900/[0.08] text-xs font-semibold rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 cursor-pointer flex items-center gap-1.5 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#5B6475]" strokeWidth={1.85} />
              <span>{secondaryActionText}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
