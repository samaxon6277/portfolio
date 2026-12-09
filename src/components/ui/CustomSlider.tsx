import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import RollingNumber from './RollingNumber';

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
  valuePrefix?: string;
  formatValue?: (val: number) => string;
  minLabel?: string;
  maxLabel?: string;
  tickCount?: number;
  showTicks?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Tactile Tick-Marked Snapping Ruler Slider (Track 3.5 — Apple / Linear Craft Standard)
 * - Recessed #E9ECF1 track well with graduated major & minor vertical tick marks
 *   (8px major ticks, 4px minor ticks) that highlight in #6355E8 as the thumb passes them.
 * - Floating elevated white 3D thumb (#FFFFFF with top specular edge + soft shadow)
 *   that scales to scale(1.08) when grabbed/active.
 * - Origin-aware floating value pill tooltip above the thumb on drag/hover using <RollingNumber />.
 */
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
  valuePrefix = '',
  formatValue,
  minLabel,
  maxLabel,
  tickCount = 21,
  showTicks = true,
  disabled = false,
  className = '',
}: CustomSliderProps) {
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const percentage = Math.min(100, Math.max(0, ((value - min) / Math.max(0.0001, max - min)) * 100));
  const suffix = unit || valueSuffix;
  const formattedText = formatValue ? formatValue(value) : null;

  // Build graduated ruler ticks (major every 5th tick, minor in between)
  const ticks = useMemo(() => {
    const count = Math.max(5, Math.min(31, tickCount));
    return Array.from({ length: count }, (_, idx) => {
      const pct = (idx / (count - 1)) * 100;
      const isMajor = idx === 0 || idx === count - 1 || idx % 5 === 0;
      return { idx, pct, isMajor };
    });
  }, [tickCount]);

  const showFloatingTooltip = (isGrabbing || isHovered) && !disabled;

  return (
    <div
      className={`w-full space-y-2 text-left select-none ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      } ${className}`}
    >
      {(label || suffix || formatValue || valuePrefix) && (
        <div className="flex items-center justify-between text-xs gap-2">
          {label && (
            <label htmlFor={id} className="font-semibold text-[#171A24] tracking-tight">
              {label}
            </label>
          )}
          <span className="font-mono font-semibold text-[#3B2FD9] bg-white border border-slate-900/[0.06] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.05),inset_0_1px_0_rgba(255,255,255,1)] px-2.5 py-0.5 rounded-full text-[11px] tabular-nums inline-flex items-center">
            {formattedText !== null ? (
              formattedText
            ) : (
              <RollingNumber
                value={value}
                prefix={valuePrefix}
                suffix={suffix}
                decimals={step < 1 ? 1 : 0}
              />
            )}
          </span>
        </div>
      )}

      {/* Interactive Ruler Track Container */}
      <div
        className="relative pt-2 pb-3 flex flex-col justify-center"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Origin-Aware Floating Value Pill Tooltip Above Thumb */}
        <div className="relative w-full h-0 pointer-events-none">
          <AnimatePresence>
            {showFloatingTooltip && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  left: `${percentage}%`,
                  transformOrigin: 'bottom center',
                }}
                className="absolute -top-8 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded-full bg-[#171A24] text-white font-mono font-semibold text-[11px] shadow-[0_8px_18px_-4px_rgba(23,26,36,0.28)] whitespace-nowrap tabular-nums"
              >
                {formattedText !== null ? (
                  formattedText
                ) : (
                  <RollingNumber
                    value={value}
                    prefix={valuePrefix}
                    suffix={suffix}
                    decimals={step < 1 ? 1 : 0}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Recessed Track Well + Active Fill + Floating 3D Thumb */}
        <div className="relative h-6 flex items-center">
          {/* Debossed Track Well */}
          <div className="w-full h-2.5 rounded-full bg-[#E9ECF1] border border-slate-900/[0.05] shadow-[inset_0_1.5px_3px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.9)] overflow-hidden">
            {/* Active Soft-3D Indigo Fill */}
            <div
              className="h-full rounded-full transition-[width] duration-75 ease-out"
              style={{
                width: `${percentage}%`,
                background: 'linear-gradient(90deg, #6355E8 0%, #8B7CFF 100%)',
              }}
            />
          </div>

          {/* Floating Elevated Pure-White 3D Thumb */}
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 transition-transform duration-150 ease-out"
            style={{
              left: `${percentage}%`,
              transform: `translate(-50%, -50%) scale(${isGrabbing ? 1.08 : 1})`,
            }}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white border flex items-center justify-center transition-shadow duration-150 ${
                isGrabbing
                  ? 'border-[#6355E8] shadow-[0_0_0_4px_rgba(99,85,232,0.16),0_6px_14px_-2px_rgba(23,26,36,0.18),inset_0_1.5px_0_rgba(255,255,255,1)]'
                  : 'border-slate-900/[0.12] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.16),0_1px_3px_rgba(23,26,36,0.08),inset_0_1.5px_0_rgba(255,255,255,1)]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-150 ${
                  isGrabbing || isHovered ? 'bg-[#6355E8]' : 'bg-[#8C96A8]/60'
                }`}
              />
            </div>
          </div>

          {/* Native Range Input Overlay for Full Keyboard, Touch & Pointer Accessibility */}
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            onPointerDown={() => setIsGrabbing(true)}
            onPointerUp={() => setIsGrabbing(false)}
            onPointerCancel={() => setIsGrabbing(false)}
            onBlur={() => setIsGrabbing(false)}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30 m-0"
          />
        </div>

        {/* Graduated Major & Minor Ruler Ticks */}
        {showTicks && (
          <div className="relative w-full flex items-start justify-between px-1 mt-1 pointer-events-none" aria-hidden="true">
            {ticks.map((tick) => {
              const isPassed = tick.pct <= percentage + 0.5;
              return (
                <span
                  key={tick.idx}
                  className="inline-block rounded-full transition-colors duration-150"
                  style={{
                    width: tick.isMajor ? '1.5px' : '1px',
                    height: tick.isMajor ? '8px' : '4px',
                    backgroundColor: isPassed
                      ? tick.isMajor
                        ? '#6355E8'
                        : 'rgba(99, 85, 232, 0.55)'
                      : tick.isMajor
                      ? 'rgba(15, 23, 42, 0.2)'
                      : 'rgba(15, 23, 42, 0.1)',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[11px] font-mono text-[#8C96A8] tabular-nums">
          <span>{minLabel || `${valuePrefix}${min}${suffix}`}</span>
          <span>{maxLabel || `${valuePrefix}${max}${suffix}`}</span>
        </div>
      )}
    </div>
  );
}

export default CustomSlider;
