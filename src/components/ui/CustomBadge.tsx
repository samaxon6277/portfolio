'use client';

import React from 'react';

export interface CustomBadgeProps {
  children: React.ReactNode;
  variant?: 'gold' | 'indigo' | 'sky' | 'emerald' | 'amber' | 'rose' | 'charcoal' | 'neutral';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

export default function CustomBadge({
  children,
  variant = 'gold',
  size = 'md',
  icon,
  className = ''
}: CustomBadgeProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-[0_2px_6px_-1px_rgba(16,185,129,0.08)]';
      case 'amber':
        return 'bg-amber-50 text-amber-800 border-amber-200/80 shadow-[0_2px_6px_-1px_rgba(245,184,46,0.1)]';
      case 'rose':
        return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'sky':
        return 'bg-sky-50 text-sky-700 border-sky-200/80';
      case 'charcoal':
        return 'bg-[#171A24] text-white border-slate-800 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.18)]';
      case 'neutral':
        return 'bg-[#E9ECF1] text-[#5B6475] border-slate-900/[0.05]';
      case 'indigo':
      case 'gold':
      default:
        return 'bg-[#6355E8]/10 text-[#6355E8] border-[#6355E8]/20 shadow-[0_2px_6px_-1px_rgba(99,85,232,0.08)]';
    }
  };

  const getSizeStyles = () => {
    return size === 'sm'
      ? 'px-2.5 py-0.5 text-[10px]'
      : 'px-3 py-1 text-[11px]';
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-semibold uppercase tracking-wider rounded-full border select-none ${getVariantStyles()} ${getSizeStyles()} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
