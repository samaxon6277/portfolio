'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Send, CheckCircle2, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { usePrefersReducedMotion, EASING } from '../../utils/motion';
import MorphIcon from './MorphIcon';

export type SendButtonState = 'idle' | 'processing' | 'submitting' | 'success' | 'error';

export interface SendButtonProps {
  id?: string;
  state?: SendButtonState;
  isSubmitting?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  idleText?: string;
  submittingText?: string;
  processingText?: string;
  successText?: string;
  errorText?: string;
  disabled?: boolean;
  type?: 'submit' | 'button';
  onClick?: () => void;
  variant?: 'gold' | 'dark' | 'indigo';
  size?: 'sm' | 'md' | 'lg' | string;
  fullWidth?: boolean;
  className?: string;
  icon?: 'send' | 'arrow';
}

export const SendButton: React.FC<SendButtonProps> = ({
  id,
  state,
  isSubmitting = false,
  isSuccess = false,
  isError = false,
  idleText = 'Get 48h Interactive Demo',
  submittingText,
  processingText,
  successText = 'Request Dispatched',
  errorText = 'Submission Failed — Retry',
  disabled = false,
  type = 'submit',
  onClick,
  variant = 'gold',
  size = 'lg',
  fullWidth = true,
  className = '',
  icon = 'send',
}) => {
  const prefersReduced = usePrefersReducedMotion();

  const activeSubmitting = isSubmitting || state === 'processing' || state === 'submitting';
  const activeSuccess = isSuccess || state === 'success';
  const activeError = isError || state === 'error';
  const isInactive = disabled || activeSubmitting;

  const resolvedSubmittingText = processingText || submittingText || 'Transmitting Brief...';

  const currentKey = activeSubmitting
    ? 'submitting'
    : activeSuccess
    ? 'success'
    : activeError
    ? 'error'
    : 'idle';

  const sizeClass =
    size === 'sm'
      ? 'py-2.5 pl-5 pr-4 text-xs min-h-[38px]'
      : size === 'md'
      ? 'py-3 pl-6 pr-5 text-xs sm:text-sm min-h-[42px]'
      : 'py-3.5 pl-7 pr-6 text-xs sm:text-sm min-h-[46px]';

  const baseStyles = activeSuccess
    ? 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white border-emerald-400/40 shadow-[0_10px_22px_-6px_rgba(16,185,129,0.35),inset_0_1px_1px_0_rgba(255,255,255,0.35)]'
    : activeError
    ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-500 shadow-[0_10px_22px_-6px_rgba(225,29,72,0.35)]'
    : variant === 'gold' || variant === 'indigo'
    ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] hover:brightness-105 text-white border-white/25 shadow-[0_10px_22px_-6px_rgba(81,70,214,0.38),inset_0_1px_1px_0_rgba(255,255,255,0.35)]'
    : 'bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white border-white/15 shadow-[0_10px_22px_-6px_rgba(23,26,36,0.28),inset_0_1px_0_0_rgba(255,255,255,0.18)]';

  return (
    <motion.button
      id={id}
      type={type}
      onClick={onClick}
      disabled={isInactive}
      whileHover={!isInactive && !prefersReduced ? { y: -1.5 } : undefined}
      whileTap={!isInactive && !prefersReduced ? { scale: 0.97 } : undefined}
      transition={{ duration: 0.12, ease: EASING.outQuint }}
      className={`group relative overflow-hidden ${sizeClass} rounded-full font-semibold tracking-tight border transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer select-none disabled:opacity-60 disabled:cursor-not-allowed ${baseStyles} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      <span>
        {activeSubmitting
          ? resolvedSubmittingText
          : activeSuccess
          ? successText
          : activeError
          ? errorText
          : idleText}
      </span>
      <MorphIcon stateKey={currentKey}>
        {activeSubmitting ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2} />
        ) : activeSuccess ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2.2} />
        ) : activeError ? (
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2.2} />
        ) : icon === 'send' ? (
          <Send
            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.85}
          />
        ) : (
          <ArrowRight
            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
            strokeWidth={1.85}
          />
        )}
      </MorphIcon>
    </motion.button>
  );
};

export default SendButton;
