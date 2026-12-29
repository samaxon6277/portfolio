'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { usePrefersReducedMotion } from '../../utils/motion';

export interface RollingNumberProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Locale for number formatting (defaults to 'en-IN' for Indian rupee / standard comma grouping, or pass 'en-US' / false) */
  locale?: string | false;
  /** Animate from 0 on initial mount (useful for hero stats & score rings; false for live calculators) */
  animateOnMount?: boolean;
  /** Base roll duration in ms per column (default 660ms; combined with stagger totals ~660–880ms) */
  durationMs?: number;
  /** Stagger delay in ms between adjacent digit columns, rightmost starts first (default 38ms) */
  staggerMs?: number;
  className?: string;
}

const STRIP_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as const;
const CELL_PCT = 100 / STRIP_DIGITS.length; // 1/11 ≈ 9.0909%

function mod10(n: number): number {
  return ((n % 10) + 10) % 10;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

interface OdometerDigitProps {
  target: number;
  direction: 1 | -1;
  colIndexFromRight: number;
  animateOnMount: boolean;
  durationMs: number;
  delayMs: number;
  isNewColumn: boolean;
}

/**
 * Single vertical mechanical odometer reel (0–9 + seamless wrap '0').
 * Runs purely on GPU transform via rAF against a DOM ref so React never re-renders per frame.
 * Rapid value changes interrupt and retarget smoothly from the exact live floating-point position.
 */
const OdometerDigit: React.FC<OdometerDigitProps> = ({
  target,
  direction,
  animateOnMount,
  durationMs,
  delayMs,
  isNewColumn,
}) => {
  const stripRef = useRef<HTMLSpanElement>(null);
  const initialPos = isNewColumn || animateOnMount ? 0 : target;
  const currentPosRef = useRef<number>(initialPos);
  const rafRef = useRef<number | null>(null);
  const hasAnimatedMountRef = useRef(false);

  const applyTransform = (pos: number) => {
    const el = stripRef.current;
    if (!el) return;
    const wrapped = mod10(pos);
    el.style.transform = `translate3d(0, ${-wrapped * CELL_PCT}%, 0)`;
  };

  // Paint initial position immediately without flash
  useEffect(() => {
    applyTransform(currentPosRef.current);
  }, []);

  useEffect(() => {
    const shouldSkipFirst = !hasAnimatedMountRef.current && !animateOnMount && !isNewColumn;
    hasAnimatedMountRef.current = true;

    if (shouldSkipFirst) {
      currentPosRef.current = target;
      applyTransform(target);
      return;
    }

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const startPos = mod10(currentPosRef.current);
    const shortDiff = Math.min(mod10(target - startPos), mod10(startPos - target));

    // If column is essentially already resting at target digit, snap cleanly with no jitter
    if (shortDiff < 0.004) {
      currentPosRef.current = target;
      applyTransform(target);
      return;
    }

    let delta: number;
    if (direction >= 0) {
      // Increase: always roll UP (forward through 8 -> 9 -> 0 -> 1)
      delta = mod10(target - startPos);
    } else {
      // Decrease: always roll DOWN (backward through 1 -> 0 -> 9 -> 8)
      delta = -mod10(startPos - target);
    }

    if (Math.abs(delta) < 0.004) {
      currentPosRef.current = target;
      applyTransform(target);
      return;
    }

    const startTime = performance.now() + delayMs;

    const tick = (now: number) => {
      if (now < startTime) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / Math.max(120, durationMs));
      const eased = easeOutQuart(progress);
      const nextPos = startPos + delta * eased;

      currentPosRef.current = mod10(nextPos);
      applyTransform(currentPosRef.current);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        currentPosRef.current = target;
        applyTransform(target);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [target, direction, animateOnMount, isNewColumn, durationMs, delayMs]);

  return (
    <span
      className="relative inline-block overflow-hidden align-baseline"
      style={{
        height: '1.2em',
        lineHeight: '1.2em',
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, #000 13%, #000 87%, transparent 100%)',
        maskImage:
          'linear-gradient(to bottom, transparent 0%, #000 13%, #000 87%, transparent 100%)',
        animation: isNewColumn ? 'sxOdoColEnter 260ms cubic-bezier(0.22, 1, 0.36, 1) both' : undefined,
      }}
    >
      {/* Invisible reference glyph reserves exact uniform digit width (no horizontal shift) */}
      <span className="invisible inline-block select-none" style={{ lineHeight: '1.2em' }}>
        8
      </span>
      <span
        ref={stripRef}
        className="absolute left-0 top-0 flex flex-col items-center w-full select-none will-change-transform"
        style={{
          transform: `translate3d(0, ${-mod10(initialPos) * CELL_PCT}%, 0)`,
          backfaceVisibility: 'hidden',
        }}
      >
        {STRIP_DIGITS.map((digit, i) => (
          <span
            key={i}
            className="flex items-center justify-center w-full"
            style={{ height: '1.2em', lineHeight: '1.2em' }}
          >
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
};

/**
 * True Mechanical Odometer-Style Rolling Counter
 * - Every digit sits on an independent 0–9 vertical reel with seamless 9↔0 wrap.
 * - Rolls UP when value increases and DOWN when value decreases.
 * - Staggered right-to-left (ones digit starts first) with smooth 660–880ms ease-out.
 * - Preserves static Indian grouping commas (en-IN), currency symbols, and suffixes.
 * - Fully accessible (aria-label on wrapper, aria-hidden on reels) & respects prefers-reduced-motion.
 */
export default function RollingNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  locale = 'en-IN',
  animateOnMount = false,
  durationMs = 660,
  staggerMs = 38,
  className = '',
}: RollingNumberProps) {
  const prefersReduced = usePrefersReducedMotion();

  const numericValue = useMemo(() => {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    const parsed = Number(String(value).replace(/[^0-9.-]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  }, [value]);

  const prevNumericRef = useRef<number>(numericValue);
  const directionRef = useRef<1 | -1>(1);
  const lastUpdateTimeRef = useRef<number>(0);
  const prevDigitCountRef = useRef<number>(0);
  const isFirstRenderRef = useRef<boolean>(true);

  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const rapidDrag = !isFirstRenderRef.current && now - lastUpdateTimeRef.current < 130;

  if (numericValue !== prevNumericRef.current) {
    directionRef.current = numericValue > prevNumericRef.current ? 1 : -1;
    prevNumericRef.current = numericValue;
    lastUpdateTimeRef.current = now;
  }

  const formattedString = useMemo(() => {
    if (typeof value === 'string') {
      return value;
    }
    if (!Number.isFinite(value)) {
      return '0';
    }
    if (locale === false) {
      return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
    }
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }, [value, decimals, locale]);

  const characters = useMemo(() => formattedString.split(''), [formattedString]);

  // Assign stable right-to-left digit column indices (commas/periods do NOT shift digit indices)
  const tokens = useMemo(() => {
    let digitIdxFromRight = 0;
    const reversed = [...characters].reverse().map((char) => {
      const parsed = Number.parseInt(char, 10);
      const isDigit = !Number.isNaN(parsed) && char >= '0' && char <= '9';
      if (isDigit) {
        const colIdx = digitIdxFromRight;
        digitIdxFromRight += 1;
        return { char, isDigit: true as const, digit: parsed, colIdx };
      }
      return { char, isDigit: false as const, digit: -1, colIdx: -1 };
    });
    return {
      list: reversed.reverse(),
      digitCount: digitIdxFromRight,
    };
  }, [characters]);

  const previousDigitCount = isFirstRenderRef.current
    ? tokens.digitCount
    : prevDigitCountRef.current;

  useEffect(() => {
    isFirstRenderRef.current = false;
    prevDigitCountRef.current = tokens.digitCount;
  }, [tokens.digitCount]);

  const effectiveStagger = rapidDrag ? Math.min(18, staggerMs) : staggerMs;
  const effectiveDuration = rapidDrag ? Math.min(540, durationMs) : durationMs;

  return (
    <span
      className={`inline-flex items-center tabular-nums whitespace-nowrap ${className}`}
      style={{ fontVariantNumeric: 'tabular-nums', lineHeight: '1.2em' }}
      aria-label={`${prefix}${formattedString}${suffix}`}
    >
      {prefix && (
        <span className="inline-block whitespace-pre" aria-hidden="true">
          {prefix}
        </span>
      )}

      {prefersReduced ? (
        <span aria-hidden="true">{formattedString}</span>
      ) : (
        <span className="inline-flex items-center" aria-hidden="true">
          {tokens.list.map((token, idx) => {
            if (!token.isDigit) {
              const sepKey = `sep-${tokens.list.length - idx}-${token.char}`;
              return (
                <span key={sepKey} className="inline-block" style={{ lineHeight: '1.2em' }}>
                  {token.char}
                </span>
              );
            }

            const isNewColumn = !isFirstRenderRef.current && token.colIdx >= previousDigitCount;
            const delayMs = Math.min(token.colIdx * effectiveStagger, 220);

            return (
              <OdometerDigit
                key={`odo-col-${token.colIdx}`}
                target={token.digit}
                direction={directionRef.current}
                colIndexFromRight={token.colIdx}
                animateOnMount={animateOnMount}
                durationMs={effectiveDuration}
                delayMs={delayMs}
                isNewColumn={isNewColumn}
              />
            );
          })}
        </span>
      )}

      {suffix && (
        <span className="inline-block whitespace-pre" aria-hidden="true">
          {suffix}
        </span>
      )}
    </span>
  );
}
