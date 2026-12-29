'use client';

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Sliders,
  Palette,
  Sparkles,
  SearchCode,
  Layers,
  Clock,
  ArrowRight,
  Wrench,
  LucideIcon,
} from 'lucide-react';
import { ToolCategory } from '../../data/toolsCatalog';

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Sliders,
  Palette,
  Sparkles,
  SearchCode,
  Layers,
  Clock,
};

interface CategoryCardProps {
  category: ToolCategory;
  availableToolCount: number;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  availableToolCount,
}) => {
  const IconComponent = CATEGORY_ICON_MAP[category.iconName] || Wrench;

  return (
    <Link
      to={`/tools/category/${category.slug}`}
      id={`category-card-${category.slug}`}
      className="group soft-card-elevated relative flex flex-col justify-between p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 overflow-hidden h-full"
    >
      <div className="relative z-10 flex flex-col h-full">
        {/* Top Header: Icon & Tool Count */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-[#6355E8]/10 text-[#6355E8] flex items-center justify-center border border-[#6355E8]/15 shadow-xs group-hover:scale-105 transition-transform duration-300 shrink-0">
            <IconComponent className="w-6 h-6" strokeWidth={1.85} />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9ECF1] text-xs font-mono font-bold text-[#171A24] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
            {availableToolCount} {availableToolCount === 1 ? 'Tool' : 'Tools'}
          </span>
        </div>

        {/* Category Title */}
        <h3 className="text-xl font-bold font-display text-[#171A24] tracking-tight group-hover:text-[#6355E8] transition-colors mb-2">
          {category.name}
        </h3>

        {/* Short Description */}
        <p className="text-xs sm:text-sm text-[#5B6475] leading-relaxed mb-5 line-clamp-3">
          {category.shortDescription}
        </p>

        {/* Example Tools List */}
        <div className="mt-auto pt-4 border-t border-slate-900/[0.06] mb-5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#8C95A6] mb-2 font-semibold">
            Includes:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {category.examples.map((example, idx) => (
              <span
                key={idx}
                className="inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-xl bg-[#F6F7FA] text-[#5B6475] border border-slate-900/[0.05]"
              >
                {example}
              </span>
            ))}
          </div>
        </div>

        {/* Action Button: Explore Tools */}
        <div className="pt-1 flex items-center justify-between text-xs font-bold text-[#171A24] group-hover:text-[#6355E8] transition-colors">
          <span>Explore Category</span>
          <div className="w-8 h-8 rounded-full bg-[#E9ECF1] group-hover:bg-[#6355E8] text-[#171A24] group-hover:text-white flex items-center justify-center transition-all duration-300">
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
};
