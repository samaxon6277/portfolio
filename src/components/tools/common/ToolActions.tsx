'use client';

import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  RotateCcw,
  Trash2,
  AlignLeft,
  Upload,
  Loader2,
} from 'lucide-react';

interface ButtonBaseProps {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  title?: string;
}

export const CopyButton: React.FC<
  ButtonBaseProps & {
    textToCopy?: string;
    onCopySuccess?: () => void;
    label?: string;
    successLabel?: string;
  }
> = ({
  textToCopy,
  onClick,
  onCopySuccess,
  disabled = false,
  className = '',
  label = 'Copy',
  successLabel = 'Copied!',
  id,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (disabled) return;
    if (textToCopy !== undefined) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        onCopySuccess?.();
        setTimeout(() => setCopied(false), 2000);
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        onCopySuccess?.();
        setTimeout(() => setCopied(false), 2000);
      }
    } else if (onClick) {
      onClick();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      id={id}
      onClick={handleCopy}
      disabled={disabled}
      aria-label={label}
      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer select-none active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
        copied
          ? 'bg-[#10B981]/15 text-[#059669] border border-[#10B981]/30'
          : 'soft-pill-secondary'
      } ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#10B981] stroke-[2.5]" />
          <span>{successLabel}</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-[#5146D6]" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export const DownloadButton: React.FC<
  ButtonBaseProps & {
    onDownload: () => void;
    label?: string;
    loading?: boolean;
  }
> = ({
  onDownload,
  disabled = false,
  loading = false,
  className = '',
  label = 'Download',
  id,
}) => {
  return (
    <button
      type="button"
      id={id}
      onClick={onDownload}
      disabled={disabled || loading}
      aria-label={label}
      className={`soft-pill-primary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold transition-all cursor-pointer select-none active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Download className="w-3.5 h-3.5" />
      )}
      <span>{label}</span>
    </button>
  );
};

export const ResetButton: React.FC<
  ButtonBaseProps & {
    onReset: () => void;
    label?: string;
  }
> = ({
  onReset,
  disabled = false,
  className = '',
  label = 'Reset',
  id,
}) => {
  return (
    <button
      type="button"
      id={id}
      onClick={onReset}
      disabled={disabled}
      aria-label={label}
      className={`soft-pill-secondary inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer select-none active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      <RotateCcw className="w-3.5 h-3.5 text-[#5B6475]" />
      <span>{label}</span>
    </button>
  );
};

export const ClearButton: React.FC<
  ButtonBaseProps & {
    onClear: () => void;
    label?: string;
  }
> = ({
  onClear,
  disabled = false,
  className = '',
  label = 'Clear',
  id,
}) => {
  return (
    <button
      type="button"
      id={id}
      onClick={onClear}
      disabled={disabled}
      aria-label={label}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#DC2626] bg-[#EF5B5B]/10 hover:bg-[#EF5B5B]/15 border border-[#EF5B5B]/20 transition-colors cursor-pointer select-none active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      <Trash2 className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
};

export const FormatButton: React.FC<
  ButtonBaseProps & {
    onFormat: () => void;
    label?: string;
  }
> = ({
  onFormat,
  disabled = false,
  className = '',
  label = 'Format',
  id,
}) => {
  return (
    <button
      type="button"
      id={id}
      onClick={onFormat}
      disabled={disabled}
      aria-label={label}
      className={`soft-pill-secondary inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer select-none active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      <AlignLeft className="w-3.5 h-3.5 text-[#5146D6]" />
      <span>{label}</span>
    </button>
  );
};

export const UploadButton: React.FC<{
  onFileSelect: (file: File) => void;
  accept?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}> = ({
  onFileSelect,
  accept,
  label = 'Upload File',
  disabled = false,
  className = '',
  id,
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        id={id ? `${id}-input` : undefined}
      />
      <button
        type="button"
        id={id}
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-label={label}
        className={`soft-pill-secondary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold transition-all cursor-pointer select-none active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      >
        <Upload className="w-3.5 h-3.5 text-[#5146D6]" />
        <span>{label}</span>
      </button>
    </>
  );
};
