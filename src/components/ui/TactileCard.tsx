'use client';

import React, { ReactNode, useState, useRef } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { usePrefersReducedMotion, useIsMobile, DURATION, EASING } from '../../utils/motion';

export interface TactileCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  variant?: 'elevated' | 'glass' | 'dark' | 'outline' | 'bento' | 'recessed';
  interactive?: boolean;
  glowOnHover?: boolean;
  enableTilt?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const TactileCard: React.FC<TactileCardProps> = ({
  children,
  className = '',
  variant = 'elevated',
  interactive = true,
  glowOnHover = true,
  enableTilt = false,
  padding = 'md',
  ...props
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltState, setTiltState] = useState({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50, active: false });

  const canTilt = interactive && enableTilt && !prefersReduced && !isMobile;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
    // Subtle 2.2deg micro-tilt
    const rotateY = (relX - 0.5) * 4.4;
    const rotateX = (0.5 - relY) * 4.4;
    setTiltState({
      rotateX,
      rotateY,
      sheenX: Math.round(relX * 100),
      sheenY: Math.round(relY * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!canTilt) return;
    setTiltState({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50, active: false });
  };

  const variantClasses = {
    elevated:
      'bg-[#FFFFFF] border border-slate-900/[0.06] text-[#171A24] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05),0_2px_6px_-1px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,1)]',
    bento:
      'bg-[#F6F7FA] border border-white/95 text-[#171A24] shadow-[0_22px_48px_-12px_rgba(23,26,36,0.065),0_4px_14px_-2px_rgba(23,26,36,0.03),inset_0_2px_0_0_rgba(255,255,255,0.98),0_0_0_1px_rgba(15,23,42,0.055)]',
    glass:
      'bg-white/96 border border-slate-900/[0.06] text-[#171A24] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05),inset_0_1.5px_0_0_rgba(255,255,255,0.95)]',
    dark:
      'bg-[#F6F7FA] border border-slate-900/[0.07] text-[#171A24] shadow-[0_14px_30px_-8px_rgba(23,26,36,0.06),inset_0_1.5px_0_0_rgba(255,255,255,0.95)]',
    outline:
      'bg-white/65 border border-slate-900/[0.08] text-[#171A24]',
    recessed:
      'bg-[#E9ECF1] border border-slate-900/[0.05] text-[#171A24] shadow-[inset_0_2px_5px_0_rgba(15,23,42,0.065),0_1px_0_0_rgba(255,255,255,0.92)]',
  }[variant];

  const paddingClasses = {
    none: '',
    sm: 'p-4 sm:p-5',
    md: 'p-6 sm:p-7',
    lg: 'p-7 sm:p-9',
  }[padding];

  const hoverClasses = interactive
    ? `transition-[box-shadow,border-color,background-color] duration-200 ${
        glowOnHover
          ? 'hover:border-[#5146D6]/22 hover:shadow-[0_18px_36px_-8px_rgba(23,26,36,0.09),0_4px_12px_-2px_rgba(23,26,36,0.04),inset_0_1.5px_0_0_rgba(255,255,255,1)]'
          : ''
      }`
    : '';

  const radiusClass = variant === 'bento' ? 'rounded-[26px]' : 'rounded-[20px]';

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={canTilt ? handleMouseMove : undefined}
      onMouseLeave={canTilt ? handleMouseLeave : undefined}
      whileHover={interactive && !prefersReduced ? { y: -4, scale: 1.008 } : undefined}
      animate={
        canTilt
          ? {
              rotateX: tiltState.rotateX,
              rotateY: tiltState.rotateY,
            }
          : undefined
      }
      transition={{ duration: DURATION.standard, ease: EASING.outQuint }}
      style={canTilt ? { transformPerspective: 1100 } : undefined}
      className={`${radiusClass} relative overflow-hidden ${variantClasses} ${paddingClasses} ${hoverClasses} ${className}`}
      {...props}
    >
      {canTilt && tiltState.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(360px circle at ${tiltState.sheenX}% ${tiltState.sheenY}%, rgba(255,255,255,0.65), transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

export default TactileCard;
