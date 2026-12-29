'use client';

import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SleekLuxurySlider from '../SleekLuxurySlider';

interface CopyButtonProps {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'subtle';
  size?: 'sm' | 'md';
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  textToCopy,
  label = 'Copy',
  copiedLabel = 'Copied!',
  className = '',
  variant = 'secondary',
  size = 'md',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const sizeStyles =
    size === 'sm' ? 'text-xs px-3 py-1.5 gap-1.5' : 'text-xs px-4 py-2 gap-2';

  const variantStyles = {
    primary: copied
      ? 'bg-[#10B981] text-white rounded-full font-bold'
      : 'soft-pill-primary font-bold',
    secondary: copied
      ? 'bg-[#10B981]/15 text-[#059669] border border-[#10B981]/30 rounded-full font-bold'
      : 'soft-pill-secondary font-bold',
    subtle: copied
      ? 'text-[#059669] bg-[#10B981]/10 rounded-full font-bold'
      : 'text-[#5B6475] hover:text-[#171A24] hover:bg-[#E9ECF1] rounded-full font-semibold',
  }[variant];

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      className={`inline-flex items-center justify-center transition-all cursor-pointer select-none active:scale-95 ${sizeStyles} ${variantStyles} ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-1.5"
          >
            <Check className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            <span>{copiedLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-1.5"
          >
            <Copy className={size === 'sm' ? 'w-3.5 h-3.5 text-[#5146D6]' : 'w-4 h-4 text-[#5146D6]'} />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
};

interface CodeOutputPanelProps {
  code: string;
  language?: string;
  title?: string;
  maxHeight?: string;
  className?: string;
}

export const CodeOutputPanel: React.FC<CodeOutputPanelProps> = ({
  code,
  language = 'css',
  title,
  maxHeight = 'max-h-72',
  className = '',
}) => {
  return (
    <div
      className={`rounded-[20px] bg-[#E9ECF1] border border-slate-900/[0.06] shadow-[inset_0_2px_5px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.85)] overflow-hidden flex flex-col font-mono text-xs ${className}`}
    >
      {/* Header bar */}
      <div className="px-4 py-2.5 bg-white/80 border-b border-slate-900/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-[#5146D6]" />
          <span className="text-[#171A24] font-bold uppercase tracking-wider text-[10px]">
            {title || `${language.toUpperCase()} Output`}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#5146D6]/10 text-[#5146D6] text-[9px] font-bold uppercase">
            {language}
          </span>
        </div>
        <CopyButton textToCopy={code} size="sm" variant="secondary" />
      </div>

      {/* Code viewport */}
      <div
        data-lenis-prevent
        className={`p-4 overflow-x-auto overflow-y-auto text-[#171A24] leading-relaxed ${maxHeight} custom-scrollbar`}
      >
        <pre className="font-mono text-xs whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function ToolSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      className={`inline-flex rounded-2xl bg-[#E9ECF1] p-1 shadow-[inset_0_2px_4px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.85)] ${className}`}
    >
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`relative flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'
            } ${
              isSelected
                ? 'bg-white text-[#171A24] shadow-[0_4px_12px_-2px_rgba(23,26,36,0.1)] border border-slate-900/[0.06]'
                : 'text-[#5B6475] hover:text-[#171A24]'
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface ToolSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  className?: string;
}

export const ToolSlider: React.FC<ToolSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  className = '',
}) => {
  return (
    <div className={className}>
      <SleekLuxurySlider
        label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        unit={unit}
        onChange={onChange}
      />
    </div>
  );
};

export const StatusBadge: React.FC<{
  status: 'ready' | 'processing' | 'verified' | 'error' | 'copied';
  label?: string;
}> = ({ status, label }) => {
  const configs = {
    ready: {
      bg: 'bg-[#10B981]/10 border-[#10B981]/25 text-[#059669]',
      dot: 'bg-[#10B981]',
      defaultLabel: 'Ready',
    },
    processing: {
      bg: 'bg-[#F59E0B]/10 border-[#F59E0B]/25 text-[#D97706]',
      dot: 'bg-[#F59E0B] animate-pulse',
      defaultLabel: 'Processing',
    },
    verified: {
      bg: 'bg-[#38BDF8]/15 border-[#38BDF8]/30 text-[#0284C7]',
      dot: 'bg-[#0284C7]',
      defaultLabel: 'Verified',
    },
    error: {
      bg: 'bg-[#EF5B5B]/10 border-[#EF5B5B]/25 text-[#DC2626]',
      dot: 'bg-[#EF5B5B]',
      defaultLabel: 'Invalid',
    },
    copied: {
      bg: 'bg-[#10B981]/15 border-[#10B981]/30 text-[#059669]',
      dot: 'bg-[#10B981]',
      defaultLabel: 'Copied',
    },
  }[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-bold ${configs.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${configs.dot}`} />
      <span>{label || configs.defaultLabel}</span>
    </span>
  );
};
