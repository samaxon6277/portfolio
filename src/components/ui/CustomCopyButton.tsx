import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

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
  copiedLabel = 'Copied!',
  className = '',
  variant = 'secondary',
  onCopied
}: CustomCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (variant === 'icon-only') {
    return (
      <button
        type="button"
        onClick={handleCopy}
        className={`p-2 rounded-full transition-all duration-200 cursor-pointer ${
          copied
            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
            : 'bg-white hover:bg-[#F6F7FA] text-[#5B6475] hover:text-[#171A24] border border-slate-900/[0.07] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.05)]'
        } ${className}`}
        title={copied ? copiedLabel : label}
        aria-label={copied ? copiedLabel : label}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
        ) : (
          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
        )}
      </button>
    );
  }

  const baseStyle =
    'px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer flex items-center gap-2';
  const variantStyles = {
    primary: copied
      ? 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.32)]'
      : 'bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] hover:brightness-110 text-white shadow-[0_8px_18px_-4px_rgba(23,26,36,0.22)]',
    secondary: copied
      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      : 'bg-white hover:bg-[#FAFBFD] text-[#171A24] border border-slate-900/[0.08] hover:border-[#6355E8]/30 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]',
    ghost: copied
      ? 'text-emerald-600 bg-emerald-50/70'
      : 'text-[#5B6475] hover:text-[#171A24] hover:bg-[#E9ECF1]/70',
    'icon-only': ''
  }[variant];

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`${baseStyle} ${variantStyles} ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-current" strokeWidth={2.25} />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-[#8C96A8]" strokeWidth={1.75} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
