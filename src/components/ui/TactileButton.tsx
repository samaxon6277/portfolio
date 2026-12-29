'use client';

import React, { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { usePrefersReducedMotion, DURATION, EASING } from '../../utils/motion';
import MorphIcon from './MorphIcon';

export type TactileButtonVariant =
  | 'primary'
  | 'primary-charcoal'
  | 'gold'
  | 'accent-indigo'
  | 'accent-sky'
  | 'secondary'
  | 'soft-white'
  | 'outline'
  | 'ghost'
  | 'recessed-ghost'
  | 'danger';

export type TactileButtonSize = 'sm' | 'md' | 'lg';

export interface TactileButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: TactileButtonVariant;
  size?: TactileButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const TactileButton: React.FC<TactileButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const isDisabled = disabled || isLoading;

  const variantClasses: Record<TactileButtonVariant, string> = {
    primary:
      'bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] text-white border border-white/10 shadow-[0_10px_22px_-6px_rgba(23,26,36,0.28),inset_0_1px_0_0_rgba(255,255,255,0.18)] hover:brightness-110',
    'primary-charcoal':
      'bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] text-white border border-white/10 shadow-[0_10px_22px_-6px_rgba(23,26,36,0.28),inset_0_1px_0_0_rgba(255,255,255,0.18)] hover:brightness-110',
    gold:
      'bg-[linear-gradient(180deg,#8B7CFF_0%,#6355E8_100%)] text-white border border-white/25 shadow-[0_10px_22px_-6px_rgba(99,85,232,0.38),inset_0_1.5px_1px_0_rgba(255,255,255,0.45)] hover:brightness-105',
    'accent-indigo':
      'bg-[linear-gradient(180deg,#8B7CFF_0%,#6355E8_100%)] text-white border border-white/25 shadow-[0_10px_22px_-6px_rgba(99,85,232,0.38),inset_0_1.5px_1px_0_rgba(255,255,255,0.45)] hover:brightness-105',
    'accent-sky':
      'bg-[linear-gradient(180deg,#98C5FF_0%,#5B9CF8_100%)] text-[#171A24] border border-white/45 shadow-[0_10px_22px_-6px_rgba(82,152,250,0.34),inset_0_1.5px_1px_0_rgba(255,255,255,0.55)] hover:brightness-105',
    secondary:
      'bg-white text-[#171A24] border border-slate-900/[0.08] shadow-[0_6px_14px_-3px_rgba(23,26,36,0.06),0_2px_4px_-1px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,1)] hover:bg-[#FAFBFD] hover:border-[#6355E8]/25',
    'soft-white':
      'bg-white text-[#171A24] border border-slate-900/[0.08] shadow-[0_6px_14px_-3px_rgba(23,26,36,0.06),0_2px_4px_-1px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,1)] hover:bg-[#FAFBFD] hover:border-[#6355E8]/25',
    outline:
      'bg-white/75 text-[#171A24] border border-slate-900/[0.10] hover:border-[#6355E8]/40 hover:bg-white shadow-[0_2px_6px_-1px_rgba(23,26,36,0.04)]',
    ghost:
      'bg-transparent text-[#5B6475] hover:text-[#171A24] hover:bg-[#E9ECF1]/70',
    'recessed-ghost':
      'bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] border border-slate-900/[0.045] shadow-[inset_0_2px_5px_0_rgba(15,23,42,0.065),0_1px_0_0_rgba(255,255,255,0.92)] hover:bg-[#E2E6EE]',
    danger:
      'bg-[#EF5B5B] text-white hover:bg-[#E04848] border border-white/20 shadow-[0_8px_18px_-4px_rgba(239,91,91,0.32)]',
  };

  // Optical asymmetric pill padding when a leading or trailing icon is present
  const sizeClasses: Record<TactileButtonSize, string> = {
    sm: leftIcon && !rightIcon
      ? 'pl-3.5 pr-4 py-2 text-xs rounded-full gap-1.5 min-h-[36px]'
      : rightIcon && !leftIcon
      ? 'pl-4 pr-3.5 py-2 text-xs rounded-full gap-1.5 min-h-[36px]'
      : 'px-4 py-2 text-xs rounded-full gap-1.5 min-h-[36px]',
    md: leftIcon && !rightIcon
      ? 'pl-4 pr-5 py-2.5 text-xs sm:text-sm rounded-full gap-2 min-h-[42px]'
      : rightIcon && !leftIcon
      ? 'pl-5 pr-4 py-2.5 text-xs sm:text-sm rounded-full gap-2 min-h-[42px]'
      : 'px-5 py-2.5 text-xs sm:text-sm rounded-full gap-2 min-h-[42px]',
    lg: leftIcon && !rightIcon
      ? 'pl-6 pr-7 py-3.5 text-sm rounded-full gap-2.5 min-h-[46px]'
      : rightIcon && !leftIcon
      ? 'pl-7 pr-6 py-3.5 text-sm rounded-full gap-2.5 min-h-[46px]'
      : 'px-7 py-3.5 text-sm rounded-full gap-2.5 min-h-[46px]',
  };

  return (
    <motion.button
      whileHover={!isDisabled && !prefersReduced ? { y: -2, scale: 1.02 } : undefined}
      whileTap={!isDisabled && !prefersReduced ? { scale: 0.97 } : undefined}
      transition={{ duration: DURATION.micro, ease: EASING.outQuint }}
      disabled={isDisabled}
      className={`group inline-flex items-center justify-center font-semibold tracking-tight transition-[background-color,border-color,color,box-shadow,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {(isLoading || leftIcon) && (
        <MorphIcon stateKey={isLoading ? 'loading' : 'idle'}>
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2} />
          ) : (
            <span className="shrink-0 flex items-center transition-transform duration-150 group-hover:scale-105">
              {leftIcon}
            </span>
          )}
        </MorphIcon>
      )}
      <span>{isLoading ? loadingText || children : children}</span>
      {!isLoading && rightIcon && (
        <span className="shrink-0 flex items-center transition-transform duration-150 group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      )}
    </motion.button>
  );
};

export default TactileButton;
