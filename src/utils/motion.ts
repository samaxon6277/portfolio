/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * SAMAXON DIGITAL SOLUTIONS — UNIFIED 60FPS GPU MOTION & INERTIA SCROLL SYSTEM
 *
 * Strictly GPU-composited properties (transform, opacity, clip-path, stroke-dashoffset).
 * Zero layout-thrashing animations. Respects `prefers-reduced-motion` at every layer.
 */

import { useState, useEffect, useRef } from 'react';
import type { Transition, Variants } from 'motion/react';

// Calibrated duration scale in seconds (Snappy Apple/Linear 150ms–280ms discipline)
export const DURATION = {
  instant: 0.08,    // 80ms  - immediate press response
  micro: 0.16,      // 160ms - button hover/press, tooltips, toggles, icon morphs
  standard: 0.22,   // 220ms - route transitions, tab indicators, popovers, cards
  emphasis: 0.26,   // 260ms - modal entrances, drawers, odometer rolls, reveals
  cinematic: 0.42,  // 420ms - hero & SVG score ring reveals
} as const;

// Precision mathematical bezier curves & tactile spring physics
export const EASING = {
  // Signature smooth settling curve for enter/exit transitions
  outQuint: [0.22, 1, 0.36, 1] as const,
  // High-energy deceleration curve
  outExpo: [0.16, 1, 0.3, 1] as const,
  // Balanced on-screen morphing & sliding pill curve
  inOutCubic: [0.4, 0, 0.2, 1] as const,
  // Balanced standard curve
  standard: [0.25, 0.1, 0.25, 1] as const,
  // Signature Tactile Spring (stiffness: 420, damping: 30, mass: 0.78)
  springTactile: { type: 'spring', stiffness: 420, damping: 30, mass: 0.78 } as const,
  // Snappy spring for quick micro-states & sliding pills
  springSnappy: { type: 'spring', stiffness: 480, damping: 34, mass: 0.72 } as const,
  // Gentle spring for floating modals & drawers
  springGentle: { type: 'spring', stiffness: 320, damping: 28, mass: 0.85 } as const,
};

// Reusable standard transitions
export const TRANSITIONS = {
  micro: {
    duration: DURATION.micro,
    ease: EASING.outQuint,
  } as Transition,
  standard: {
    duration: DURATION.standard,
    ease: EASING.outQuint,
  } as Transition,
  morph: {
    duration: DURATION.standard,
    ease: EASING.inOutCubic,
  } as Transition,
  emphasis: {
    duration: DURATION.emphasis,
    ease: EASING.outQuint,
  } as Transition,
  cinematic: {
    duration: DURATION.cinematic,
    ease: EASING.outQuint,
  } as Transition,
  springPress: EASING.springSnappy as Transition,
  springTactile: EASING.springTactile as Transition,
};

/**
 * Hook to detect and listen for user's OS-level reduced motion preference
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReduced;
}

/**
 * Helper to check if current viewport is mobile (width < 640px)
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

/**
 * Hook for smooth eased numeric score/metric count-up (0 -> targetValue) at 60fps
 */
export function useAnimatedCounter(targetValue: number, durationMs = 750): number {
  const prefersReduced = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(prefersReduced ? targetValue : 0);
  const previousTargetRef = useRef<number>(0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(targetValue);
      previousTargetRef.current = targetValue;
      return;
    }

    const startValue = previousTargetRef.current;
    const delta = targetValue - startValue;
    if (delta === 0) {
      setDisplayValue(targetValue);
      return;
    }

    let startTime: number | null = null;
    let rafId = 0;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / Math.max(100, durationMs));
      // Out-Quint easing: 1 - (1 - t)^5
      const eased = 1 - Math.pow(1 - progress, 5);
      const current = Math.round(startValue + delta * eased);
      setDisplayValue(current);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(targetValue);
        previousTargetRef.current = targetValue;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetValue, durationMs, prefersReduced]);

  return displayValue;
}

// Module-level controller reference so programmatic scroll resets sync with inertia state
let globalInertiaController: {
  scrollTo: (top: number, immediate?: boolean) => void;
  resize: () => void;
} | null = null;

/**
 * Programmatically scroll to a Y position while keeping the inertia engine synchronized
 */
export function smoothScrollTo(top: number, immediate = false) {
  if (typeof window === 'undefined') return;
  if (globalInertiaController) {
    globalInertiaController.scrollTo(top, immediate);
  } else {
    window.scrollTo({ top, left: 0, behavior: immediate ? 'instant' : 'smooth' });
  }
}

/**
 * Synchronously resets scroll position to Y = 0 and cancels any active inertia rAF loop
 * so route transitions and lazy-loaded pages never fight the user's wheel input.
 */
export function resetScrollToTop() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem('samaxon_tools_scroll_pos');
    sessionStorage.removeItem('samaxon_last_tool_id');
    sessionStorage.removeItem('samaxon_home_scroll_pos');
  } catch {}
  if (globalInertiaController) {
    globalInertiaController.scrollTo(0, true);
  }
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

/**
 * Recalculates page height bounds in the inertia scroll engine after lazy route mount
 */
export function resizeSmoothScroll() {
  if (typeof window === 'undefined') return;
  globalInertiaController?.resize();
}

/**
 * Inspects whether a wheel event occurred inside a scrollable child container or a
 * `[data-lenis-prevent]` zone so inner modals, dropdowns, and code panels scroll natively.
 */
function shouldPreventInertiaHijack(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof HTMLElement)) return false;

  let el: HTMLElement | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    if (
      el.hasAttribute('data-lenis-prevent') ||
      el.getAttribute('role') === 'listbox' ||
      el.getAttribute('role') === 'dialog' ||
      el.getAttribute('role') === 'alertdialog' ||
      el.getAttribute('role') === 'menu' ||
      el.tagName === 'TEXTAREA' ||
      el.tagName === 'PRE'
    ) {
      return true;
    }

    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollableY =
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      el.scrollHeight > el.clientHeight + 1;

    if (isScrollableY) {
      const canScrollUp = deltaY < 0 && el.scrollTop > 0;
      const canScrollDown =
        deltaY > 0 && Math.ceil(el.scrollTop + el.clientHeight) < el.scrollHeight;
      if (canScrollUp || canScrollDown) {
        return true;
      }
    }

    el = el.parentElement;
  }

  return false;
}

/**
 * Global 60fps Native Compositor Scroll Controller
 * - Uses the browser's hardware-accelerated compositor thread for zero-stutter, zero-bounce wheel & trackpad scrolling
 * - Keeps smoothScrollTo / resetScrollToTop / resizeSmoothScroll APIs 100% compatible across all pages
 */
export function useSmoothInertiaScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    globalInertiaController = {
      scrollTo: (top: number, immediate = false) => {
        const clamped = Math.max(0, top);
        if (immediate) {
          window.scrollTo(0, clamped);
          document.documentElement.scrollTop = clamped;
          document.body.scrollTop = clamped;
        } else {
          window.scrollTo({ top: clamped, left: 0, behavior: 'smooth' });
        }
      },
      resize: () => {
        // Native browser compositor handles layout height updates automatically
      },
    };

    return () => {
      globalInertiaController = null;
    };
  }, []);
}

// Route & Tab View Transition Variants (240ms fade + 12px upward settle, GPU only)
export const routeTransitionVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.standard,
      ease: EASING.outQuint,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: DURATION.micro,
      ease: EASING.outQuint,
    },
  },
};

// Staggered Container Variants (35ms–40ms stagger capped so lists never feel sluggish)
export const staggerContainer = (staggerChildren = 0.038, delayChildren = 0): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: Math.min(0.045, staggerChildren),
      delayChildren,
    },
  },
});

// GPU-Only Editorial Reveal Variants (Strict transform, opacity, clip-path)
export const revealFadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

export const revealFadeDown: Variants = {
  hidden: { opacity: 0, y: -18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

export const revealFadeLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

export const revealFadeRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

export const revealFadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.standard,
      ease: EASING.outQuint,
    },
  },
};

export const revealScaleUp: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

// Replaced blur with GPU-pure transform + opacity to guarantee 60fps
export const revealBlurSharp: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

export const revealClipUp: Variants = {
  hidden: { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)', y: 14 },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    y: 0,
    transition: {
      duration: DURATION.emphasis,
      ease: EASING.outQuint,
    },
  },
};

// Tactile Button Hover & Press Presets
export const buttonTactilePhysics = {
  rest: { y: 0, scale: 1 },
  hover: { y: -2, scale: 1.012, transition: { duration: DURATION.micro, ease: EASING.outQuint } },
  tap: { y: 1, scale: 0.97, transition: { duration: DURATION.instant } },
};

// Card Hover Physics (No layout thrash, GPU transform only)
export const cardElevationPhysics = {
  rest: { y: 0, transition: { duration: DURATION.standard, ease: EASING.outQuint } },
  hover: { y: -4, transition: { duration: DURATION.standard, ease: EASING.outQuint } },
};
