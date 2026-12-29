'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { DURATION, EASING } from '../../utils/motion';

export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  id?: string;
  description?: string;
  helperText?: string;
  error?: string;
  isValid?: boolean;
  icon?: React.ReactNode;
  multiline?: boolean;
  rows?: number;
  containerClassName?: string;
  children?: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  id,
  description,
  helperText,
  error,
  isValid,
  icon,
  multiline = false,
  rows = 4,
  required,
  className = '',
  containerClassName = '',
  children,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  // Wrapper Mode: when children are provided (used by tools like InvoiceGenerator, QrCodeGenerator, etc.)
  if (children) {
    return (
      <div className={`w-full text-left space-y-1.5 ${containerClassName} ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold text-[#171A24] tracking-tight"
          >
            {label}
            {required && <span className="text-[#5146D6] ml-1">*</span>}
          </label>
        )}

        {description && (
          <p className="text-[11px] text-[#5B6475] leading-normal">{description}</p>
        )}

        <div>{children}</div>

        {error && (
          <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1 pt-0.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" strokeWidth={2} />
            <span>{error}</span>
          </p>
        )}

        {helperText && !error && (
          <p className="text-[11px] text-[#5B6475] pt-0.5">{helperText}</p>
        )}
      </div>
    );
  }

  // Standalone Input/Textarea Mode
  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const inputBaseClasses = `w-full rounded-[14px] text-sm font-medium text-[#171A24] placeholder-[#8C96A8] transition-all duration-200 outline-none ${
    icon ? 'pl-11' : 'pl-4'
  } pr-10 py-3 ${
    error
      ? 'bg-white border border-rose-400 shadow-[0_0_0_3px_rgba(244,63,94,0.12)]'
      : isFocused
      ? 'bg-white border border-[#5146D6] shadow-[0_0_0_3.5px_rgba(81,70,214,0.14),0_10px_24px_-6px_rgba(23,26,36,0.06)]'
      : isValid
      ? 'bg-white border border-emerald-400/70 shadow-[0_2px_6px_-1px_rgba(16,185,129,0.08)]'
      : 'bg-[#E9ECF1] border border-slate-900/[0.06] hover:border-[#5146D6]/30 shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.05),0_1px_0_0_rgba(255,255,255,0.85)]'
  } ${className}`;

  const resolvedHelperText = helperText || description;

  return (
    <div className={`w-full text-left ${containerClassName}`}>
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor={id}
            className={`block text-xs font-semibold tracking-tight transition-colors duration-150 ${
              error
                ? 'text-rose-600'
                : isFocused
                ? 'text-[#5146D6]'
                : 'text-[#171A24]'
            }`}
          >
            {label}
            {required && <span className="text-[#5146D6] ml-1">*</span>}
          </label>

          {isValid && !error && (
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[11px] font-medium text-emerald-600 flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
              Ready
            </motion.span>
          )}
        </div>
      )}

      <div className="relative">
        {icon && (
          <div
            className={`absolute left-3.5 ${
              multiline ? 'top-3.5' : 'top-1/2 -translate-y-1/2'
            } transition-colors duration-150 pointer-events-none ${
              error
                ? 'text-rose-500'
                : isFocused
                ? 'text-[#5146D6]'
                : 'text-[#8C96A8]'
            }`}
          >
            {icon}
          </div>
        )}

        {multiline ? (
          <textarea
            id={id}
            rows={rows}
            required={required}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={inputBaseClasses}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            required={required}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={inputBaseClasses}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        <div
          className={`absolute right-3.5 ${
            multiline ? 'top-3.5' : 'top-1/2 -translate-y-1/2'
          } pointer-events-none flex items-center`}
        >
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div
                key="error-icon"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: DURATION.micro, ease: EASING.outExpo }}
              >
                <AlertCircle className="w-4 h-4 text-rose-500" strokeWidth={2} />
              </motion.div>
            ) : isValid ? (
              <motion.div
                key="valid-icon"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: DURATION.micro, ease: EASING.outExpo }}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500" strokeWidth={2} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="error-msg"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: DURATION.micro }}
            className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1"
          >
            {error}
          </motion.p>
        ) : resolvedHelperText ? (
          <motion.p
            key="helper-msg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-1.5 text-xs text-[#5B6475]"
          >
            {resolvedHelperText}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

export default FormField;
