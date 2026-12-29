'use client';

import React from 'react';
import { ShieldCheck, LucideIcon } from 'lucide-react';

interface ToolHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  categoryName?: string;
  categorySlug?: string;
  badgeText?: string;
}

export const ToolHeader: React.FC<ToolHeaderProps> = ({
  description,
  icon: Icon,
  badgeText = 'Runs in your browser',
}) => {
  return (
    <div className="soft-bento-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white text-[#6355E8] flex items-center justify-center shrink-0 border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)]">
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.85} />
        </div>
        <div className="space-y-1.5 max-w-3xl">
          {badgeText && (
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#10B981]/10 text-[#059669] border border-[#10B981]/25">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span>{badgeText}</span>
            </span>
          )}
          <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default ToolHeader;

