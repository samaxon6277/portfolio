'use client';

import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  CheckSquare,
  Sliders,
  Palette,
  Eye,
  FileText,
  Layers,
  Network,
  Smartphone,
  GitCompare,
  ShieldCheck,
  SearchCode,
  Terminal,
  HelpCircle,
  Lock,
  Hash,
  Calendar,
  Code,
  Globe,
  Clock,
  Percent,
  QrCode,
  Briefcase,
  Scissors,
  Maximize2,
  Shapes,
  RefreshCw,
  Calculator,
  Minimize2,
  Crop,
  Zap,
  Cpu,
} from 'lucide-react';
import type { CatalogTool } from '../../../data/toolsCatalog';

const ICON_MAP: Record<string, React.ElementType> = {
  CheckSquare,
  Sliders,
  Palette,
  Eye,
  FileText,
  Layers,
  Network,
  Smartphone,
  GitCompare,
  ShieldCheck,
  SearchCode,
  Terminal,
  HelpCircle,
  Lock,
  Hash,
  Calendar,
  Code,
  Globe,
  Clock,
  Percent,
  QrCode,
  Briefcase,
  Scissors,
  Maximize2,
  Shapes,
  RefreshCw,
  Calculator,
  Minimize2,
  Crop,
  Zap,
  Cpu,
  Sparkles,
};

const PASTEL_ACCENTS = [
  'bg-[#6355E8]/10 text-[#6355E8] border-[#6355E8]/15',
  'bg-[#38BDF8]/12 text-[#0284C7] border-[#38BDF8]/20',
  'bg-[#10B981]/10 text-[#059669] border-[#10B981]/20',
  'bg-[#F59E0B]/12 text-[#D97706] border-[#F59E0B]/20',
];

interface ToolCardProps {
  tool: CatalogTool;
  onClick?: () => void;
  featured?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onClick, featured = false }) => {
  const IconComponent = ICON_MAP[tool.iconName] || Sparkles;
  const accentIdx =
    tool.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PASTEL_ACCENTS.length;
  const iconAccent = PASTEL_ACCENTS[accentIdx];

  const handleClick = () => {
    onClick?.();
  };

  return (
    <Link
      id={`tool-card-${tool.id}`}
      to={tool.route}
      onClick={handleClick}
      className={`group soft-card-elevated relative flex flex-col overflow-hidden h-full transition-all duration-300 hover:-translate-y-1 active:translate-y-0 cursor-pointer text-left ${
        featured ? 'ring-1 ring-[#5146D6]/25' : ''
      }`}
    >
      {/* Matching 16:9 Tool Cover Image (Lazy-loaded, fixed aspect ratio = zero CLS) */}
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#061848] shrink-0">
        <img
          src={`/assets/tools/${tool.id}.webp`}
          alt={`${tool.shortName} — ${tool.name}`}
          width={800}
          height={450}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 flex-1">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div
              className={`w-9 h-9 rounded-[12px] flex items-center justify-center border shadow-xs transition-transform duration-200 group-hover:scale-105 shrink-0 ${iconAccent}`}
            >
              <IconComponent className="w-4 h-4" strokeWidth={1.9} />
            </div>

            <span className="text-[12px] font-semibold text-[#596273]">
              {tool.badge || 'Free Utility'}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display font-bold text-[17px] text-[#171A24] group-hover:text-[#5146D6] transition-colors duration-150 leading-snug">
              {tool.name}
            </h3>

            <p className="text-[13.5px] text-[#4B5565] leading-relaxed">
              {tool.description}
            </p>
          </div>
        </div>

        {/* Bottom Section: Unboxed feature metadata + Open Tool link */}
        <div className="mt-auto pt-3.5 border-t border-slate-900/[0.06] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 text-[12px] text-[#596273]">
            {tool.featurePills && tool.featurePills.length > 0 ? (
              tool.featurePills.slice(0, 2).map((pill, idx) => (
                <span key={idx} className="inline-flex items-center gap-2 font-medium">
                  <span>{pill}</span>
                  {idx === 0 && tool.featurePills!.length > 1 && <span aria-hidden="true">·</span>}
                </span>
              ))
            ) : (
              <span className="font-medium">Browser Native</span>
            )}
          </div>

          <span className="text-[13px] font-bold text-[#171A24] group-hover:text-[#5146D6] inline-flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap">
            <span>Open Tool</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
};
