'use client';

import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion, useIsMobile } from '../../utils/motion';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'blur' | 'clip' | 'none';

export interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  threshold?: number;
  scale?: boolean;
  once?: boolean;
  id?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  duration = 0.34,
  distance,
  threshold = 0.01,
  scale = false,
  once = true,
  id,
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => prefersReduced || direction === 'none');

  useEffect(() => {
    if (prefersReduced || direction === 'none') {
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

    // Reveal immediately if already inside or above the viewport on mount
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

    // Passive scroll fallback for sandboxed iframes where IO can lag
    const onScroll = () => {
      if (checkInView() && once && observer) {
        observer.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Safety timer: never leave content permanently invisible
    const safetyTimer = window.setTimeout(reveal, 1200);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReduced, direction, threshold, once]);

  if (prefersReduced || direction === 'none') {
    return (
      <div id={id} data-sx-reveal-root className={className}>
        {children}
      </div>
    );
  }

  const dist =
    distance !== undefined
      ? isMobile
        ? Math.min(distance, 10)
        : Math.min(distance, 16)
      : isMobile
      ? 10
      : 14;

  const getHiddenTransform = () => {
    const scalePart = scale || direction === 'scale' || direction === 'blur' ? ' scale(0.98)' : '';
    switch (direction) {
      case 'down':
        return `translate3d(0, -${dist}px, 0)${scalePart}`;
      case 'left':
        return `translate3d(-${dist}px, 0, 0)${scalePart}`;
      case 'right':
        return `translate3d(${dist}px, 0, 0)${scalePart}`;
      case 'scale':
        return 'translate3d(0, 10px, 0) scale(0.98)';
      case 'blur':
      case 'clip':
      case 'up':
      default:
        return `translate3d(0, ${dist}px, 0)${scalePart}`;
    }
  };

  const durationMs = Math.round(Math.min(0.42, Math.max(0.24, duration)) * 1000);
  const delayMs = Math.round(Math.min(0.18, Math.max(0, delay)) * 1000);

  return (
    <div
      ref={ref}
      data-sx-reveal-root
      id={id}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : getHiddenTransform(),
        transition: `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: isVisible ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
