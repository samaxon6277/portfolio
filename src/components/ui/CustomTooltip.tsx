'use client';

import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrefersReducedMotion, EASING } from '../../utils/motion';

export interface CustomTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({
  content,
  children,
  position = 'top',
  className = '',
}) => {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();
  const prefersReduced = usePrefersReducedMotion();

  if (!content) {
    return <>{children}</>;
  }

  const posClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }[position];

  const originMap = {
    top: 'bottom center',
    bottom: 'top center',
    left: 'center right',
    right: 'center left',
  }[position];

  const initialAnim = prefersReduced
    ? { opacity: 0 }
    : position === 'top'
    ? { opacity: 0, y: 4, scale: 0.95 }
    : position === 'bottom'
    ? { opacity: 0, y: -4, scale: 0.95 }
    : position === 'left'
    ? { opacity: 0, x: 4, scale: 0.95 }
    : { opacity: 0, x: -4, scale: 0.95 };

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? tooltipId : undefined}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.span
            id={tooltipId}
            role="tooltip"
            initial={initialAnim}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={initialAnim}
            transition={{ duration: 0.16, ease: EASING.outQuint }}
            style={{ transformOrigin: originMap }}
            className={`pointer-events-none absolute z-[80] whitespace-nowrap px-3 py-1.5 rounded-full bg-white text-[#171A24] text-[11px] font-semibold border border-slate-900/[0.08] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.14),0_2px_6px_-1px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,1)] will-change-[transform,opacity] ${posClasses}`}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

export default CustomTooltip;
