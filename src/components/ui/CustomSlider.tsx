'use client';

import React, { useState, useMemo, useRef, useCallback } from 'react';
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

const THUMB_HALF_PX = 10; // Matches w-5 h-5 (20px) constant thumb radius

/**
 * Tactile Precision Slider (Apple / Linear Craft Standard)
 * - Clean top row: label left, top-right tabular value pill right (zero floating tooltip overlap).
 * - Full 44px touch/click hit area with pointer capture for instant click-to-jump and smooth
 *   zero-lag dragging even from exact minimum/maximum edges.
 * - Track rail is inset by half the thumb width (10px) so the 20px thumb is never clipped,
 *   never shrinks, and stays mathematically centered on the track line and fill edge at all values.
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
  tickCount = 5,
  showTicks = false,
  disabled = false,
  className = '',
}: CustomSliderProps) {
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const safeSpan = Math.max(0.0001, max - min);
  const clampedValue = Math.min(max, Math.max(min, value));
  const percentage = Math.min(100, Math.max(0, ((clampedValue - min) / safeSpan) * 100));
  const suffix = unit || valueSuffix;
  const formattedText = formatValue ? formatValue(clampedValue) : null;

  const snapValue = useCallback(
    (raw: number) => {
      const clamped = Math.min(max, Math.max(min, raw));
      if (step <= 0) return clamped;
      const steps = Math.round((clamped - min) / step);
      const snapped = min + steps * step;
      // Guard floating-point drift (e.g. 0.30000000000000004)
      const precision = (String(step).split('.')[1] || '').length;
      const rounded = precision > 0 ? Number(snapped.toFixed(precision)) : Math.round(snapped);
      return Math.min(max, Math.max(min, rounded));
    },
    [min, max, step]
  );

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const rail = railRef.current;
      if (!rail || disabled) return;
      const rect = rail.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const next = snapValue(min + ratio * safeSpan);
      onChange(next);
    },
    [disabled, min, safeSpan, snapValue, onChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore environments without pointer capture support
    }
    setIsGrabbing(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGrabbing || disabled) return;
    updateFromClientX(e.clientX);
  };

  const endGrab = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGrabbing) return;
    setIsGrabbing(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
  };

  const ticks = useMemo(() => {
    const count = Math.max(2, Math.min(21, tickCount));
    return Array.from({ length: count }, (_, idx) => {
      const pct = (idx / (count - 1)) * 100;
      return { idx, pct };
    });
  }, [tickCount]);

  return (
    <div
      className={`w-full space-y-2 text-left select-none ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      } ${className}`}
    >
      {(label || suffix || formatValue || valuePrefix) && (
        <div className="flex items-center justify-between gap-3">
          {label && (
            <label
              htmlFor={id}
              className="text-[13px] font-semibold text-[#171A24] tracking-tight leading-snug"
            >
              {label}
            </label>
          )}
          <span className="font-sans font-semibold text-[#3B2FD9] bg-white border border-slate-900/[0.08] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.06),inset_0_1px_0_rgba(255,255,255,1)] px-3 py-1 rounded-full text-[12.5px] tracking-[-0.01em] tabular-nums inline-flex items-center whitespace-nowrap shrink-0 leading-none">
            {formattedText !== null ? (
              formattedText
            ) : (
              <RollingNumber
                value={clampedValue}
                prefix={valuePrefix}
                suffix={suffix}
                decimals={step < 1 ? 1 : 0}
              />
            )}
          </span>
        </div>
      )}

      {/* 44px Hit Area Track Container — Click-to-jump + Pointer Capture Drag */}
      <div
        className="relative w-full h-11 flex items-center cursor-pointer touch-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endGrab}
        onPointerCancel={endGrab}
      >
        {/* Inner Rail Inset by exact half-thumb width (10px) so thumb center maps 0%..100% with zero clipping */}
        <div
          ref={railRef}
          className="relative w-full h-2 flex items-center"
          style={{
            marginLeft: `${THUMB_HALF_PX}px`,
            marginRight: `${THUMB_HALF_PX}px`,
          }}
        >
          {/* Debossed Track Well — Full width behind fill, matching exact thumb center bounds */}
          <div className="relative w-full h-2 rounded-full bg-[#E3E7EE] shadow-[inset_0_1px_2.5px_rgba(15,23,42,0.10),0_1px_0_rgba(255,255,255,0.92)]">
            {/* Active Soft-3D Indigo Fill — Always terminates strictly at thumb center (zero drag lag) */}
            <div
              className="absolute inset-y-0 left-0 rounded-full pointer-events-none"
              style={{
                width: `${percentage}%`,
                background: 'linear-gradient(90deg, #5146D6 0%, #7C70F2 100%)',
                transition: isGrabbing ? 'none' : 'width 120ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>

          {/* Constant-Size Elevated White Thumb — Strictly centered vertically & horizontally on rail point */}
          <div
            className="pointer-events-none absolute top-1/2 z-20 will-change-transform"
            style={{
              left: `${percentage}%`,
              width: `${THUMB_HALF_PX * 2}px`,
              height: `${THUMB_HALF_PX * 2}px`,
              transform: `translate(-50%, -50%) scale(${isGrabbing ? 1.12 : 1})`,
              transition: isGrabbing
                ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'left 120ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white border-2 flex items-center justify-center transition-[border-color,box-shadow] duration-150 ${
                isGrabbing || isFocused
                  ? 'border-[#5146D6] shadow-[0_0_0_4px_rgba(81,70,214,0.18),0_2px_6px_rgba(23,26,36,0.14)]'
                  : isHovered
                  ? 'border-[#5146D6]/85 shadow-[0_0_0_3px_rgba(81,70,214,0.10),0_2px_5px_rgba(23,26,36,0.12)]'
                  : 'border-[#5146D6] shadow-[0_2px_5px_rgba(23,26,36,0.12)]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-150 ${
                  isGrabbing || isHovered || isFocused ? 'bg-[#5146D6]' : 'bg-[#5146D6]/75'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Accessible Visually-Hidden Native Range Input for Keyboard Arrow Navigation & Screen Readers */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clampedValue}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => onChange(snapValue(Number(e.target.value)))}
          aria-valuetext={formattedText ?? `${valuePrefix}${clampedValue}${suffix}`}
          className="sr-only"
        />
      </div>

      {/* Optional Rail-Aligned Subtle Tick Marks */}
      {showTicks && (
        <div
          className="relative h-1.5 pointer-events-none"
          style={{
            marginLeft: `${THUMB_HALF_PX}px`,
            marginRight: `${THUMB_HALF_PX}px`,
          }}
          aria-hidden="true"
        >
          {ticks.map((tick) => {
            const isPassed = tick.pct <= percentage + 0.5;
            return (
              <span
                key={tick.idx}
                className="absolute top-0 -translate-x-1/2 w-[3px] h-[3px] rounded-full transition-colors duration-150"
                style={{
                  left: `${tick.pct}%`,
                  backgroundColor: isPassed ? '#5146D6' : 'rgba(15, 23, 42, 0.16)',
                }}
              />
            );
          })}
        </div>
      )}

      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[11.5px] font-mono text-[#596273] tabular-nums">
          <span>{minLabel || `${valuePrefix}${min}${suffix}`}</span>
          <span>{maxLabel || `${valuePrefix}${max}${suffix}`}</span>
        </div>
      )}
    </div>
  );
}

export default CustomSlider;
