'use client';

import React, { useCallback } from 'react';
import { Minus, Plus } from 'lucide-react';

interface SleekLuxurySliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  minLabel?: string;
  midLabel?: string;
  maxLabel?: string;
  unit?: string;
}

export default function SleekLuxurySlider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue,
  minLabel,
  midLabel,
  maxLabel,
  unit = '',
}: SleekLuxurySliderProps) {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min || 1)) * 100));

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVal = Number(e.target.value);
      onChange(newVal);
    },
    [onChange]
  );

  const stepDown = () => {
    const next = Math.max(min, value - step);
    const precision = step.toString().split('.')[1]?.length || 0;
    onChange(Number(next.toFixed(precision)));
  };

  const stepUp = () => {
    const next = Math.min(max, value + step);
    const precision = step.toString().split('.')[1]?.length || 0;
    onChange(Number(next.toFixed(precision)));
  };

  const displayValStr = formatValue ? formatValue(value) : `${value}${unit ? ` ${unit}` : ''}`;

  return (
    <div
      className="space-y-2.5 select-none"
      id={`sleek-slider-${label.replace(/\s+/g, '-').toLowerCase()}`}
    >
      {/* Top Row: Label & Floating Pill Value */}
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#171A24] tracking-tight">{label}</label>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono font-semibold text-[#8C95A6] bg-[#E9ECF1] px-2 py-0.5 rounded-full">
            {Math.round(percentage)}%
          </span>
          <span className="text-xs sm:text-sm font-mono font-bold text-[#6355E8] bg-white px-3 py-1 rounded-full border border-slate-900/[0.06] shadow-[0_2px_6px_rgba(23,26,36,0.05)]">
            {displayValStr}
          </span>
        </div>
      </div>

      {/* Main Track & Tactile Stepper Controls */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={stepDown}
          disabled={value <= min}
          aria-label="Decrease value"
          className="w-8 h-8 rounded-full bg-white hover:bg-[#F6F7FA] disabled:opacity-40 disabled:cursor-not-allowed border border-slate-900/[0.06] text-[#5B6475] hover:text-[#171A24] active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-[0_2px_6px_rgba(23,26,36,0.05)]"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        {/* Recessed Groove Track + Glossy 3D Circular Thumb */}
        <div className="flex-1 relative py-3 flex items-center group cursor-pointer touch-none">
          <div className="w-full h-2.5 bg-[#E9ECF1] shadow-[inset_0_1px_3px_rgba(23,26,36,0.08)] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6355E8] to-[#38BDF8] transition-all duration-75 ease-out rounded-full"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none transition-all duration-75 ease-out"
            style={{ left: `${percentage}%` }}
          >
            <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white border-2 border-[#6355E8] shadow-[0_4px_10px_rgba(99,85,232,0.3)] flex items-center justify-center group-hover:scale-110 transition-transform">
              <div className="w-1.5 h-1.5 rounded-full bg-[#6355E8]" />
            </div>
          </div>

          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            aria-label={label}
          />
        </div>

        <button
          type="button"
          onClick={stepUp}
          disabled={value >= max}
          aria-label="Increase value"
          className="w-8 h-8 rounded-full bg-white hover:bg-[#F6F7FA] disabled:opacity-40 disabled:cursor-not-allowed border border-slate-900/[0.06] text-[#5B6475] hover:text-[#171A24] active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-[0_2px_6px_rgba(23,26,36,0.05)]"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Boundary Marks */}
      <div className="flex justify-between text-[11px] font-mono text-[#8C95A6] px-1">
        <span>{minLabel || `${min}${unit ? ` ${unit}` : ''}`}</span>
        {midLabel && <span className="hidden sm:inline">{midLabel}</span>}
        <span>{maxLabel || `${max}${unit ? ` ${unit}` : ''}`}</span>
      </div>
    </div>
  );
}
