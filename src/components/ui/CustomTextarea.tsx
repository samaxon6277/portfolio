'use client';

import React from 'react';

export interface CustomTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  description?: string;
  error?: string;
  hasError?: boolean;
  showCount?: boolean;
  maxLength?: number;
  containerClassName?: string;
  topRightAction?: React.ReactNode;
}

export default function CustomTextarea({
  id,
  label,
  description,
  error,
  hasError = false,
  showCount = false,
  maxLength,
  containerClassName = '',
  className = '',
  required,
  disabled,
  value,
  topRightAction,
  ...props
}: CustomTextareaProps) {
  const charCount = typeof value === 'string' ? value.length : 0;
  const isError = Boolean(error) || hasError;

  return (
    <div className={`w-full text-left ${containerClassName}`}>
      {(label || topRightAction || showCount) && (
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {label ? (
            <label
              htmlFor={id}
              className="block text-xs font-semibold text-[#171A24] tracking-tight"
            >
              {label} {required && <span className="text-[#6355E8]">*</span>}
            </label>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            {showCount && (
              <span className="text-[11px] font-mono text-[#8C96A8]">
                {charCount}
                {maxLength ? ` / ${maxLength}` : ''} chars
              </span>
            )}
            {topRightAction}
          </div>
        </div>
      )}

      {description && !label && (
        <p className="text-xs text-[#5B6475] mb-1.5">{description}</p>
      )}

      <textarea
        id={id}
        disabled={disabled}
        required={required}
        maxLength={maxLength}
        value={value}
        className={`w-full rounded-[14px] p-3.5 text-xs font-medium text-[#171A24] placeholder-[#8C96A8] transition-all duration-200 leading-relaxed ${
          disabled
            ? 'bg-[#E9ECF1]/60 text-[#8C96A8] border border-slate-900/5 cursor-not-allowed opacity-60'
            : isError
            ? 'bg-white border border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15'
            : 'bg-[#E9ECF1] border border-slate-900/[0.06] hover:border-[#6355E8]/30 focus:bg-white focus:border-[#6355E8] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.05),0_1px_0_0_rgba(255,255,255,0.85)] focus:shadow-[0_0_0_3.5px_rgba(99,85,232,0.14),0_10px_24px_-6px_rgba(23,26,36,0.05)]'
        } ${className}`}
        {...props}
      />

      {error && <p className="mt-1.5 text-[11px] font-medium text-rose-600">{error}</p>}
      {description && label && !error && (
        <p className="mt-1.5 text-[11px] text-[#5B6475]">{description}</p>
      )}
    </div>
  );
}
