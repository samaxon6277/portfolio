import React from 'react';
import { usePrefersReducedMotion } from '../../utils/motion';

interface RollingNumberProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Locale for number formatting (defaults to 'en-IN' for Indian rupee / standard comma grouping, or pass 'en-US' / false) */
  locale?: string | false;
  className?: string;
}

/**
 * Smooth Vertical Odometer Digit Column Roller (Apple / Linear Craft Standard)
 * - Each numeric digit (0–9) sits inside an overflow: hidden vertical slot of height 1em
 * - Rolls smoothly via transform: translate3d(0, -N * 10%, 0) over 260ms cubic-bezier(0.22, 1, 0.36, 1)
 * - Enforces font-variant-numeric: tabular-nums so surrounding layouts never jitter by 1px
 */
export default function RollingNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  locale = 'en-IN',
  className = '',
}: RollingNumberProps) {
  const prefersReduced = usePrefersReducedMotion();

  const formattedString = React.useMemo(() => {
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

  const characters = React.useMemo(() => formattedString.split(''), [formattedString]);

  return (
    <span
      className={`inline-flex items-baseline tabular-nums ${className}`}
      style={{ fontVariantNumeric: 'tabular-nums' }}
      aria-label={`${prefix}${formattedString}${suffix}`}
    >
      {prefix && <span className="inline-block whitespace-pre">{prefix}</span>}

      <span className="inline-flex items-baseline" aria-hidden="true">
        {characters.map((char, index) => {
          const digit = Number.parseInt(char, 10);
          const isNumericDigit = !Number.isNaN(digit) && char >= '0' && char <= '9';
          // Key from the right so hundred/ten/unit columns maintain stable identity as numbers grow/shrink
          const positionFromRight = characters.length - index;

          if (!isNumericDigit || prefersReduced) {
            return (
              <span
                key={`sep-${positionFromRight}-${char}`}
                className="inline-block"
              >
                {char}
              </span>
            );
          }

          return (
            <span
              key={`digit-col-${positionFromRight}`}
              className="relative inline-block overflow-hidden align-baseline"
              style={{
                height: '1em',
                lineHeight: 1,
              }}
            >
              {/* Invisible placeholder digit keeps exact character width */}
              <span className="invisible inline-block select-none">8</span>
              <span
                className="absolute left-0 top-0 flex flex-col items-center w-full select-none will-change-transform"
                style={{
                  transform: `translate3d(0, -${digit * 10}%, 0)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                  backfaceVisibility: 'hidden',
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span
                    key={n}
                    className="flex items-center justify-center"
                    style={{ height: '1em', lineHeight: 1 }}
                  >
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>

      {suffix && <span className="inline-block whitespace-pre">{suffix}</span>}
    </span>
  );
}
