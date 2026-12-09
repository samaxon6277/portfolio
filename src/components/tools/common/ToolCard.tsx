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
      className={`group soft-card-elevated p-5 sm:p-6 relative flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1 active:translate-y-0 overflow-hidden cursor-pointer ${
        featured ? 'ring-1 ring-[#6355E8]/25' : ''
      }`}
    >
      {/* Top Section: Clean Pastel Icon Badge + Category Chip */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div
            className={`w-11 h-11 rounded-[15px] flex items-center justify-center border shadow-xs transition-transform duration-200 group-hover:scale-105 ${iconAccent}`}
          >
            <IconComponent className="w-5 h-5" strokeWidth={1.85} />
          </div>

          <span className="px-3 py-1 rounded-full bg-[#F6F7FA] border border-slate-900/[0.05] text-[10.5px] font-mono font-semibold text-[#5B6475] tracking-wider uppercase">
            {tool.badge || 'Free Utility'}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display font-bold text-[17px] text-[#171A24] group-hover:text-[#6355E8] transition-colors duration-150 line-clamp-1">
            {tool.name}
          </h3>

          <p className="text-[13.5px] text-[#5B6475] leading-relaxed line-clamp-2">
            {tool.description}
          </p>
        </div>
      </div>

      {/* Bottom Section: Subtle Feature Chips + Open Tool Hover Glide (Stacked cleanly on <640px so tags never clip mid-word) */}
      <div className="pt-3.5 border-t border-slate-900/[0.05] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {tool.featurePills && tool.featurePills.length > 0 ? (
            tool.featurePills.slice(0, 2).map((pill, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F6F7FA] text-[#5B6475] border border-slate-900/[0.05] whitespace-nowrap"
              >
                {pill}
              </span>
            ))
          ) : (
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F6F7FA] text-[#5B6475] border border-slate-900/[0.05]">
              Browser Native
            </span>
          )}
        </div>

        <span className="text-[12.5px] font-bold text-[#171A24] group-hover:text-[#6355E8] inline-flex items-center gap-1 shrink-0 transition-colors self-end sm:self-auto">
          <span>Open Tool</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
        </span>
      </div>
    </Link>
  );
};
