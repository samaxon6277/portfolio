import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, LucideIcon } from 'lucide-react';

interface ToolHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  categoryName?: string;
  categorySlug?: string;
  badgeText?: string;
}

export const ToolHeader: React.FC<ToolHeaderProps> = ({
  title,
  description,
  icon: Icon,
  categoryName,
  categorySlug,
  badgeText = '100% BROWSER-SIDE · ZERO SERVER UPLOADS',
}) => {
  return (
    <div className="space-y-4 text-left">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs font-medium text-[#5B6475] overflow-x-auto py-0.5"
      >
        <Link to="/" className="hover:text-[#171A24] transition-colors shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
        <Link to="/tools" className="hover:text-[#171A24] transition-colors shrink-0">
          Tools
        </Link>
        {categoryName && categorySlug && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
            <Link
              to={`/tools/category/${categorySlug}`}
              className="hover:text-[#171A24] transition-colors shrink-0"
            >
              {categoryName}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
        <span className="text-[#171A24] font-bold shrink-0 truncate">{title}</span>
      </nav>

      {/* Main Tool Header Banner */}
      <div className="soft-bento-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white text-[#6355E8] flex items-center justify-center shrink-0 border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)]">
            <Icon className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.85} />
          </div>
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[#171A24] tracking-tight">
                {title}
              </h2>
              {badgeText && (
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#10B981]/10 text-[#059669] border border-[#10B981]/25 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                  <ShieldCheck className="w-3 h-3 text-[#10B981]" />
                  <span>{badgeText}</span>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#5B6475] leading-relaxed">{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolHeader;
