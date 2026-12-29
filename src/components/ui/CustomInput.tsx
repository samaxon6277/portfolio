'use client';

import React from 'react';
import CustomDatePicker from './CustomDatePicker';

export interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
  hasError?: boolean;
  leftIcon?: React.ReactNode;
  startIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  endIcon?: React.ReactNode;
  containerClassName?: string;
}

export default function CustomInput({
  id,
  label,
  description,
  error,
  hasError = false,
  leftIcon,
  startIcon,
  rightElement,
  endIcon,
  containerClassName = '',
  className = '',
  required,
  disabled,
  ...props
}: CustomInputProps) {
  // Native date/time pickers are browser-default UI — always render the custom calendar.
  if (props.type === 'date' || props.type === 'datetime-local') {
    const { type: _t, value, onChange, min, max, placeholder, ...rest } = props as any;
    return (
      <div className={`w-full text-left ${containerClassName}`}>
        {label && (
          <label htmlFor={id} className="block text-xs font-semibold text-[#171A24] tracking-tight mb-1.5">
            {label} {required && <span className="text-[#5146D6]">*</span>}
          </label>
        )}
        <CustomDatePicker
          id={id}
          value={String(value ?? '')}
          withTime={props.type === 'datetime-local'}
          min={min ? String(min) : undefined}
          max={max ? String(max) : undefined}
          placeholder={placeholder || (props.type === 'datetime-local' ? 'Select date & time' : 'Select date')}
          disabled={disabled}
          ariaLabel={label}
          onChange={(v) => onChange?.({ target: { value: v } } as any)}
        />
        {error && <p className="mt-1.5 text-[11px] font-medium text-rose-600">{error}</p>}
      </div>
    );
  }

  const resolvedLeftIcon = leftIcon || startIcon;
  const resolvedRightElement = rightElement || endIcon;
  const isError = Boolean(error) || hasError;

  return (
    <div className={`w-full text-left ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#171A24] tracking-tight mb-1.5"
        >
          {label} {required && <span className="text-[#5146D6]">*</span>}
        </label>
      )}

      {description && !label && (
        <p className="text-xs text-[#5B6475] mb-1.5">{description}</p>
      )}

      <div className="relative flex items-center">
        {resolvedLeftIcon && (
          <div className="absolute left-3.5 text-[#8C96A8] pointer-events-none flex items-center">
            {resolvedLeftIcon}
          </div>
        )}

        <input
          id={id}
          disabled={disabled}
          required={required}
          className={`w-full rounded-[14px] text-xs font-medium text-[#171A24] placeholder-[#8C96A8] transition-all duration-200 ${
            resolvedLeftIcon ? 'pl-10' : 'pl-3.5'
          } ${resolvedRightElement ? 'pr-10' : 'pr-3.5'} py-2.5 ${
            disabled
              ? 'bg-[#E9ECF1]/60 text-[#8C96A8] border border-slate-900/5 cursor-not-allowed opacity-60'
              : isError
              ? 'bg-white border border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15'
              : 'bg-[#E9ECF1] border border-slate-900/[0.06] hover:border-[#5146D6]/30 focus:bg-white focus:border-[#5146D6] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.05),0_1px_0_0_rgba(255,255,255,0.85)] focus:shadow-[0_0_0_3.5px_rgba(81,70,214,0.14),0_10px_24px_-6px_rgba(23,26,36,0.05)]'
          } ${className}`}
          {...props}
        />

        {resolvedRightElement && (
          <div className="absolute right-2.5 flex items-center">
            {resolvedRightElement}
          </div>
        )}
      </div>

      {error && <p className="mt-1.5 text-[11px] font-medium text-rose-600">{error}</p>}
      {description && label && !error && (
        <p className="mt-1.5 text-[11px] text-[#5B6475]">{description}</p>
      )}
    </div>
  );
}
