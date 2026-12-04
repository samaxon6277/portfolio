import React from 'react';
import { Loader2 } from 'lucide-react';

export interface CustomLoadingStateProps {
  title?: string;
  stage?: string;
  subtext?: string;
  variant?: 'spinner' | 'shimmer' | 'card';
  className?: string;
}

export default function CustomLoadingState({
  title = 'Preparing Workspace',
  stage,
  subtext = 'Loading interactive module...',
  variant = 'spinner',
  className = ''
}: CustomLoadingStateProps) {
  if (variant === 'shimmer') {
    return (
      <div
        className={`p-6 rounded-[24px] border border-white/90 bg-[#F6F7FA] shadow-[0_20px_44px_-12px_rgba(23,26,36,0.05),inset_0_1.5px_0_0_rgba(255,255,255,0.95)] space-y-4 animate-pulse ${className}`}
      >
        <div className="h-5 bg-[#E9ECF1] rounded-full w-1/3" />
        <div className="space-y-2.5">
          <div className="h-4 bg-white rounded-full w-full" />
          <div className="h-4 bg-white rounded-full w-5/6" />
          <div className="h-4 bg-white rounded-full w-2/3" />
        </div>
        <div className="flex gap-3 pt-2">
          <div className="h-9 bg-[#E9ECF1] rounded-full w-28" />
          <div className="h-9 bg-white rounded-full w-24" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-8 sm:p-12 text-center rounded-[24px] border border-white/90 bg-[#F6F7FA] shadow-[0_20px_44px_-12px_rgba(23,26,36,0.06),0_4px_12px_-2px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,0.95),0_0_0_1px_rgba(15,23,42,0.06)] flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      {/* Calm Soft-3D Orb Loader */}
      <div className="relative w-14 h-14 rounded-full bg-white border border-slate-900/[0.06] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.08)] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#6355E8] animate-spin" strokeWidth={2} />
      </div>

      <div className="max-w-md space-y-1.5">
        <h4 className="font-display text-sm sm:text-base font-bold text-[#171A24] tracking-tight">
          {title}
        </h4>
        {stage && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white text-[#6355E8] border border-slate-900/[0.06] shadow-2xs rounded-full text-[11px] font-mono font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6355E8]" />
            <span>{stage}</span>
          </div>
        )}
        <p className="text-xs text-[#5B6475] leading-relaxed">
          {subtext}
        </p>
      </div>
    </div>
  );
}
