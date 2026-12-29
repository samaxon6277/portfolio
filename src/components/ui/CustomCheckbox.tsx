'use client';

import React from 'react';
import { Check } from 'lucide-react';

export interface CustomCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function CustomCheckbox({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = ''
}: CustomCheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex items-start gap-3 cursor-pointer select-none group ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center shrink-0 mt-0.5">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`w-5 h-5 rounded-[8px] border flex items-center justify-center transition-all duration-200 ${
            checked
              ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] border-[#5146D6] shadow-[0_4px_10px_-2px_rgba(81,70,214,0.35)]'
              : 'bg-[#E9ECF1] border-slate-900/[0.1] group-hover:border-[#5146D6]/50 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]'
          } ${disabled ? 'bg-[#E9ECF1]/50' : ''}`}
        >
          {checked && (
            <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.75} />
          )}
        </div>
      </div>

      {(label || description) && (
        <div className="text-left leading-tight">
          {label && (
            <span className="text-xs font-semibold text-[#171A24] block group-hover:text-[#5146D6] transition-colors">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[11px] text-[#5B6475] block mt-0.5 leading-normal font-normal">
              {description}
            </span>
          )}
        </div>
      )}
    </label>
  );
}

export default CustomCheckbox;

