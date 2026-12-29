'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { usePrefersReducedMotion } from '../../utils/motion';

interface SuccessRewardCardProps {
  badge?: string;
  title: string;
  subtitle: string;
  referenceId?: string;
  metadataItems?: Array<{ label: string; value: string }>;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

/**
 * Peak-End Rule Success Reward Card (Track 3.7)
 * Elevated Soft-3D Bento reward card featuring:
 * - Animated SVG drawn checkmark stroke (stroke-dashoffset smooth draw over 420ms cubic-bezier(0.22, 1, 0.36, 1))
 * - Subtle radial mint pulse & pillowy 3D mint badge
 * - Optional structured reference summary & clear next-step CTA
 */
export default function SuccessRewardCard({
  badge = 'Confirmed & Synced',
  title,
  subtitle,
  referenceId,
  metadataItems,
  primaryAction,
  secondaryAction,
  className = '',
}: SuccessRewardCardProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={`soft-bento p-7 sm:p-9 text-center relative overflow-hidden ${className}`}
    >
      {/* Subtle radial mint ambient glow at top */}
      <div
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full opacity-50"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, rgba(16, 185, 129, 0) 72%)',
        }}
      />

      {/* Animated SVG Checkmark Seal */}
      <div className="relative mx-auto mb-5 w-16 h-16 flex items-center justify-center">
        {!prefersReduced && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0.55 }}
            animate={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 rounded-[20px] bg-[#10B981]/25 pointer-events-none"
          />
        )}
        <div className="relative w-16 h-16 rounded-[20px] soft-pill-mint flex items-center justify-center shadow-[0_12px_26px_-6px_rgba(16,185,129,0.4),inset_0_1.5px_1px_rgba(255,255,255,0.65)]">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-white"
          >
            <motion.path
              d="M20 6L9 17l-5-5"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </div>
      </div>

      {/* Color-Matched Mint Tinted Pill Badge */}
      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full badge-tint-mint text-xs font-semibold mb-3">
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
        <span>{badge}</span>
      </div>

      <h3 className="text-xl sm:text-2xl font-display font-bold text-[#171A24] tracking-tight mb-2">
        {title}
      </h3>

      <p className="text-sm text-[#5B6475] max-w-md mx-auto leading-relaxed mb-6">
        {subtitle}
      </p>

      {(referenceId || (metadataItems && metadataItems.length > 0)) && (
        <div className="soft-card p-4 sm:p-5 max-w-md mx-auto mb-6 text-left space-y-2.5">
          {referenceId && (
            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-900/[0.055]">
              <span className="text-[#8C96A8] font-medium">Reference ID</span>
              <span className="font-mono font-semibold text-[#171A24] px-2.5 py-0.5 rounded-md bg-[#E9ECF1]">
                {referenceId}
              </span>
            </div>
          )}
          {metadataItems?.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-xs gap-4">
              <span className="text-[#8C96A8] font-medium">{item.label}</span>
              <span className="font-semibold text-[#171A24] text-right truncate max-w-[220px]">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="soft-pill min-h-[42px] pl-4 pr-5 py-2.5 text-xs font-semibold text-[#171A24] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#5B6475]" />
              <span>{secondaryAction.label}</span>
            </button>
          )}
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="soft-cta-indigo min-h-[42px] pl-5 pr-4 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <span>{primaryAction.label}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
