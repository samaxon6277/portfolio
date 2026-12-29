'use client';

import React, { ReactNode, createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion, useIsMobile } from '../../utils/motion';

interface StaggerContextValue {
  visible: boolean;
  staggerMs: number;
  initialDelayMs: number;
  registerIndex: () => number;
}

const StaggerContext = createContext<StaggerContextValue | null>(null);

export interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  initialDelay?: number;
  threshold?: number;
  once?: boolean;
  id?: string;
}

/**
 * Reliable GPU-composited Stagger Container for grids and card lists.
 * Uses IntersectionObserver + immediate viewport check + safety fallback so
 * items never stay stuck hidden in sandboxed preview iframes.
 */
export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  staggerDelay = 0.04,
  initialDelay = 0,
  threshold = 0.01,
  once = true,
  id,
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);
  const indexCounterRef = useRef(0);
  const [isVisible, setIsVisible] = useState<boolean>(() => prefersReduced);

  // Reset counter on render so child indices remain deterministic
  indexCounterRef.current = 0;

  useEffect(() => {
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const reveal = () => setIsVisible(true);

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight || document.documentElement.clientHeight || 900;
      if (rect.top < viewH + 80 && rect.bottom > -80) {
        reveal();
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 900)) {
              reveal();
              if (once && observer) observer.disconnect();
            } else if (!once) {
              setIsVisible(false);
            }
          }
        },
        {
          root: null,
          rootMargin: '0px 0px 80px 0px',
          threshold: Math.min(0.15, Math.max(0.01, threshold)),
        }
      );
      observer.observe(el);
    }

    const onScroll = () => {
      if (checkInView() && once && observer) {
        observer.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const safetyTimer = window.setTimeout(reveal, 1200);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReduced, threshold, once]);

  if (prefersReduced) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  const staggerMs = Math.round(Math.min(0.055, Math.max(0.025, isMobile ? Math.min(staggerDelay, 0.035) : staggerDelay)) * 1000);
  const initialDelayMs = Math.round(Math.min(0.12, Math.max(0, initialDelay)) * 1000);

  return (
    <StaggerContext.Provider
      value={{
        visible: isVisible,
        staggerMs,
        initialDelayMs,
        registerIndex: () => indexCounterRef.current++,
      }}
    >
      <div ref={ref} id={id} className={className}>
        {children}
      </div>
    </StaggerContext.Provider>
  );
};

export interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'blur';
  distance?: number;
  index?: number;
  id?: string;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  direction = 'up',
  distance = 18,
  index,
  id,
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const ctx = useContext(StaggerContext);
  const indexRef = useRef<number | null>(null);

  if (indexRef.current === null) {
    indexRef.current = index !== undefined ? index : ctx ? ctx.registerIndex() : 0;
  }

  if (prefersReduced || !ctx) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  const itemIndex = Math.min(indexRef.current, 5);
  const delayMs = ctx.initialDelayMs + Math.min(180, itemIndex * ctx.staggerMs);
  const dist = Math.min(14, distance);

  const getHiddenTransform = () => {
    switch (direction) {
      case 'down':
        return `translate3d(0, -${dist}px, 0)`;
      case 'left':
        return `translate3d(-${dist}px, 0, 0)`;
      case 'right':
        return `translate3d(${dist}px, 0, 0)`;
      case 'scale':
        return 'translate3d(0, 12px, 0) scale(0.96)';
      case 'blur':
        return `translate3d(0, ${dist * 0.75}px, 0) scale(0.98)`;
      case 'up':
      default:
        return `translate3d(0, ${dist}px, 0)`;
    }
  };

  return (
    <div
      id={id}
      className={className}
      style={{
        opacity: ctx.visible ? 1 : 0,
        transform: ctx.visible ? 'translate3d(0, 0, 0) scale(1)' : getHiddenTransform(),
        transition: `opacity 320ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 320ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: ctx.visible ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
};

export default StaggerContainer;
