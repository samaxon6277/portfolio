'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import MorphIcon from './MorphIcon';

export interface CustomCopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon-only';
  onCopied?: () => void;
}

export default function CustomCopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  className = '',
  variant = 'secondary',
  onCopied,
}: CustomCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (variant === 'icon-only') {
    return (
      <button
        type="button"
        onClick={handleCopy}
        className={`p-2 rounded-full transition-all duration-150 active:scale-[0.97] cursor-pointer ${
          copied
            ? 'badge-tint-mint'
            : 'bg-white hover:bg-[#F6F7FA] text-[#5B6475] hover:text-[#171A24] border border-slate-900/[0.07] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.05)]'
        } ${className}`}
        title={copied ? copiedLabel : label}
        aria-label={copied ? copiedLabel : label}
      >
        <MorphIcon stateKey={copied ? 'copied' : 'copy'}>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#065F46]" strokeWidth={2.25} />
          ) : (
            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
          )}
        </MorphIcon>
      </button>
    );
  }

  const baseStyle =
    'pl-3.5 pr-4 py-2 rounded-full text-xs font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer inline-flex items-center gap-2 select-none';
  const variantStyles = {
    primary: copied
      ? 'bg-[linear-gradient(180deg,#3EE09B_0%,#10B981_100%)] text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.32)]'
      : 'bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] hover:brightness-110 text-white shadow-[0_8px_18px_-4px_rgba(23,26,36,0.22)]',
    secondary: copied
      ? 'badge-tint-mint'
      : 'bg-white hover:bg-[#FAFBFD] text-[#171A24] border border-slate-900/[0.08] hover:border-[#6355E8]/30 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]',
    ghost: copied
      ? 'text-[#065F46] bg-emerald-50/80'
      : 'text-[#5B6475] hover:text-[#171A24] hover:bg-[#E9ECF1]/70',
    'icon-only': '',
  }[variant];

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`${baseStyle} ${variantStyles} ${className}`}
    >
      <MorphIcon stateKey={copied ? 'copied' : 'copy'}>
        {copied ? (
          <Check className="w-3.5 h-3.5 text-current" strokeWidth={2.25} />
        ) : (
          <Copy className="w-3.5 h-3.5 text-[#8C96A8]" strokeWidth={1.75} />
        )}
      </MorphIcon>
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
