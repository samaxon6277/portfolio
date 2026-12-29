'use client';

import React from 'react';

export interface CustomSwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export default function CustomSwitch({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = ''
}: CustomSwitchProps) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center justify-between gap-4 cursor-pointer select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      {(label || description) && (
        <div className="text-left">
          {label && (
            <span className="text-xs font-semibold text-[#171A24] block">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[11px] text-[#5B6475] block mt-0.5">
              {description}
            </span>
          )}
        </div>
      )}

      <div className="relative inline-block w-11 h-6 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`w-11 h-6 rounded-full transition-all duration-200 ease-in-out border ${
            checked
              ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] border-[#5146D6]/40 shadow-[0_4px_12px_-2px_rgba(81,70,214,0.35)]'
              : 'bg-[#E9ECF1] border-slate-900/[0.06] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.08)]'
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ease-in-out mt-[3px] ml-[3px] shadow-[0_2px_5px_rgba(23,26,36,0.18)] ${
              checked ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </div>
      </div>
    </label>
  );
}
