'use client';

import React from 'react';

export interface RadioOption<T extends string | number = string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
}

export interface CustomRadioGroupProps<T extends string | number = string> {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: RadioOption<T>[];
  layout?: 'horizontal' | 'vertical' | 'grid-2' | 'grid-3';
  className?: string;
}

export default function CustomRadioGroup<T extends string | number = string>({
  name,
  value,
  onChange,
  options,
  layout = 'vertical',
  className = ''
}: CustomRadioGroupProps<T>) {
  const getLayoutClass = () => {
    switch (layout) {
      case 'horizontal':
        return 'flex flex-wrap gap-3';
      case 'grid-2':
        return 'grid grid-cols-1 sm:grid-cols-2 gap-3';
      case 'grid-3':
        return 'grid grid-cols-1 sm:grid-cols-3 gap-3';
      case 'vertical':
      default:
        return 'flex flex-col gap-2.5';
    }
  };

  return (
    <div className={`${getLayoutClass()} ${className}`} role="radiogroup" aria-labelledby={name}>
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <label
            key={String(opt.value)}
            className={`relative flex items-start gap-3 p-3.5 rounded-[16px] border transition-all duration-200 cursor-pointer select-none text-left ${
              isSelected
                ? 'bg-white border-[#6355E8] text-[#171A24] shadow-[0_0_0_3px_rgba(99,85,232,0.12),0_10px_24px_-6px_rgba(23,26,36,0.06)]'
                : 'bg-[#F6F7FA] border-slate-900/[0.06] text-[#171A24] hover:border-[#6355E8]/30 hover:bg-white shadow-[0_2px_6px_-1px_rgba(23,26,36,0.03)]'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={String(opt.value)}
              checked={isSelected}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />

            {/* Soft-3D Radio Indicator */}
            <div
              className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                isSelected
                  ? 'border-[#6355E8] bg-[#6355E8]/10'
                  : 'border-[#8C96A8]/60 bg-[#E9ECF1]'
              }`}
            >
              {isSelected && (
                <div className="w-2 h-2 rounded-full bg-[#6355E8]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#171A24]">
                  {opt.label}
                </span>
                {opt.badge && (
                  <span
                    className={`text-[10px] font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-[#6355E8] text-white'
                        : 'bg-[#E9ECF1] text-[#5B6475]'
                    }`}
                  >
                    {opt.badge}
                  </span>
                )}
              </div>
              {opt.description && (
                <p className="text-[11px] leading-relaxed mt-0.5 text-[#5B6475]">
                  {opt.description}
                </p>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
