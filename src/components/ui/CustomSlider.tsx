import React from 'react';

export interface CustomSliderProps {
  id?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (val: number) => void;
  label?: string;
  unit?: string;
  valueSuffix?: string;
  formatValue?: (val: number) => string;
  minLabel?: string;
  maxLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function CustomSlider({
  id,
  min,
  max,
  step = 1,
  value,
  onChange,
  label,
  unit = '',
  valueSuffix = '',
  formatValue,
  minLabel,
  maxLabel,
  disabled = false,
  className = ''
}: CustomSliderProps) {
  const percentage = Math.min(100, Math.max(0, ((value - min) / Math.max(1, max - min)) * 100));
  const suffix = unit || valueSuffix;
  const displayValue = formatValue ? formatValue(value) : `${value}${suffix}`;

  return (
    <div className={`w-full space-y-2 text-left ${disabled ? 'opacity-50 pointer-events-none' : ''} ${className}`}>
      {(label || suffix || formatValue) && (
        <div className="flex items-center justify-between text-xs">
          {label && (
            <label htmlFor={id} className="font-semibold text-[#171A24] tracking-tight">
              {label}
            </label>
          )}
          <span className="font-mono font-semibold text-[#6355E8] bg-white border border-slate-900/[0.06] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.05)] px-2.5 py-0.5 rounded-full text-[11px]">
            {displayValue}
          </span>
        </div>
      )}

      <div className="relative flex items-center py-1">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer outline-none bg-[#E9ECF1] accent-[#6355E8] shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]"
          style={{
            background: `linear-gradient(to right, #6355E8 0%, #7C6FF6 ${percentage}%, #E9ECF1 ${percentage}%, #E9ECF1 100%)`
          }}
        />
      </div>

      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[11px] font-mono text-[#8C96A8]">
          <span>{minLabel || `${min}${suffix}`}</span>
          <span>{maxLabel || `${max}${suffix}`}</span>
        </div>
      )}
    </div>
  );
}

export default CustomSlider;

