'use client';

import React, { useLayoutEffect, useRef, useState, useEffect, useCallback } from 'react';
import { usePrefersReducedMotion } from '../../utils/motion';

export interface SlidingPillGeometry {
  left: number;
  width: number;
  visible: boolean;
  ready: boolean;
}

/**
 * Zero-glitch horizontal sliding pill measurement hook.
 * Measures ONLY local `offsetLeft` and `offsetWidth` inside the track container.
 * Never touches Y-axis projection, completely eliminating Framer Motion `layoutId`
 * vertical jumps, scroll-to-top flying glitches, and lazy-route freezes.
 */
export function useSlidingPill<T extends string = string>(
  activeId: T | null | undefined,
  deps: React.DependencyList = []
) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<T, HTMLElement>>(new Map());
  const hasMeasuredOnceRef = useRef(false);
  const prefersReduced = usePrefersReducedMotion();

  const [pill, setPill] = useState<SlidingPillGeometry>({
    left: 0,
    width: 0,
    visible: false,
    ready: false,
  });

  const registerItem = useCallback(
    (id: T) => (el: HTMLElement | null) => {
      if (el) {
        itemRefs.current.set(id, el);
      } else {
        itemRefs.current.delete(id);
      }
    },
    []
  );

  const measure = useCallback(() => {
    if (!activeId) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const activeEl = itemRefs.current.get(activeId);
    if (!activeEl) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const nextLeft = activeEl.offsetLeft;
    const nextWidth = activeEl.offsetWidth;

    if (nextWidth <= 0) return;

    const enableTransition = hasMeasuredOnceRef.current && !prefersReduced;
    hasMeasuredOnceRef.current = true;

    setPill((prev) => {
      if (
        prev.left === nextLeft &&
        prev.width === nextWidth &&
        prev.visible === true &&
        prev.ready === enableTransition
      ) {
        return prev;
      }
      return {
        left: nextLeft,
        width: nextWidth,
        visible: true,
        ready: enableTransition,
      };
    });
  }, [activeId, prefersReduced]);

  useLayoutEffect(() => {
    measure();
  }, [measure, ...deps]);

  useEffect(() => {
    measure();

    const trackEl = trackRef.current;
    let ro: ResizeObserver | null = null;

    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        measure();
      });
      if (trackEl) ro.observe(trackEl);
      itemRefs.current.forEach((el) => ro?.observe(el));
    }

    // Re-measure once web fonts finish loading so pill width is pixel-accurate
    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      (document as Document & { fonts: FontFaceSet }).fonts.ready
        .then(() => {
          if (!cancelled) measure();
        })
        .catch(() => {});
    }

    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, ...deps]);

  return {
    trackRef,
    registerItem,
    pill,
    remeasure: measure,
  };
}

export interface SlidingPillIndicatorProps {
  pill: SlidingPillGeometry;
  className?: string;
  insetY?: number;
}

/**
 * Persistent absolute background pill locked strictly to the horizontal axis.
 * Vertical position is locked with `top` and `bottom` inset so it can never jump vertically.
 */
export const SlidingPillIndicator: React.FC<SlidingPillIndicatorProps> = ({
  pill,
  className = 'rounded-full soft-inset-active',
  insetY = 4,
}) => {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 z-0 will-change-[transform,width,opacity] ${className}`}
      style={{
        top: `${insetY}px`,
        bottom: `${insetY}px`,
        width: `${pill.width}px`,
        opacity: pill.visible ? 1 : 0,
        transform: `translate3d(${pill.left}px, 0, 0)`,
        transition: pill.ready
          ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease'
          : 'opacity 200ms ease',
      }}
    />
  );
};

export interface SlidingPillItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface SlidingPillTrackProps<T extends string = string> {
  items: ReadonlyArray<SlidingPillItem<string>>;
  activeId: T;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (id: any) => void;
  trackClassName?: string;
  pillClassName?: string;
  buttonClassName?: string;
  activeButtonClassName?: string;
  inactiveButtonClassName?: string;
  insetY?: number;
  ariaLabel?: string;
}

export function SlidingPillTrack<T extends string = string>({
  items,
  activeId,
  onChange,
  trackClassName = 'p-1 bg-[#E9ECF1] rounded-full inline-flex items-center gap-1 border border-slate-900/[0.05] shadow-[var(--elev-inset)] overflow-x-auto scrollbar-none',
  pillClassName = 'rounded-full bg-white shadow-[0_4px_12px_-2px_rgba(23,26,36,0.10),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]',
  buttonClassName = 'px-3.5 py-1.5 rounded-full text-xs font-semibold',
  activeButtonClassName = 'text-[#171A24] font-bold',
  inactiveButtonClassName = 'text-[#5B6475] hover:text-[#171A24]',
  insetY = 4,
  ariaLabel,
}: SlidingPillTrackProps<T>) {
  const { trackRef, registerItem, pill } = useSlidingPill<T>(activeId, [items.length]);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      data-lenis-prevent
      className={`relative ${trackClassName}`}
    >
      <SlidingPillIndicator pill={pill} className={pillClassName} insetY={insetY} />

      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={registerItem(item.id as T)}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={item.ariaLabel}
            disabled={item.disabled}
            onClick={() => !item.disabled && onChange(item.id as T)}
            className={`relative z-10 shrink-0 transition-colors duration-200 cursor-pointer select-none inline-flex items-center gap-2 whitespace-nowrap ${buttonClassName} ${
              item.disabled
                ? 'text-[#8C96A8]/50 cursor-not-allowed'
                : isActive
                ? activeButtonClassName
                : inactiveButtonClassName
            }`}
          >
            {item.icon && <span className="shrink-0 inline-flex items-center">{item.icon}</span>}
            <span className="shrink-0 whitespace-nowrap">{item.label}</span>
            {item.badge !== undefined && item.badge !== null && (
              <span className="shrink-0 inline-flex items-center">{item.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SlidingPillTrack;
