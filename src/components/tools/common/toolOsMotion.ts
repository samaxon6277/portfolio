/**
 * SAMAXON TOOL OS — 60FPS GPU MOTION SYSTEM & DESIGN TOKENS
 *
 * Strictly GPU-composited properties (opacity, transform) with full
 * `prefers-reduced-motion` compliance and unified Phase 3 physics.
 */

import { useState, useEffect } from 'react';
import type { Transition, Variants } from 'motion/react';

// Motion Durations (s)
export const DURATION = {
  micro: 0.14,     // 140ms - hover, tap, icon toggles
  standard: 0.24,  // 240ms - dropdowns, cards, tab switches
  emphasis: 0.38,  // 380ms - modals, command palette, panel transitions
  cinematic: 0.55, // 550ms - hero reveals, SVG rings
} as const;

// Easing Curves (Cubic-Bezier) & Tactile Springs
export const EASING = {
  outExpo: [0.16, 1, 0.3, 1] as const,
  outQuint: [0.22, 1, 0.36, 1] as const,
  inOutSine: [0.37, 0, 0.63, 1] as const,
  springTactile: { type: 'spring', stiffness: 380, damping: 28, mass: 0.8 } as const,
  springSnappy: { type: 'spring', stiffness: 460, damping: 32, mass: 0.75 } as const,
  springGentle: { type: 'spring', stiffness: 260, damping: 24, mass: 0.9 } as const,
} as const;

// Reusable Transitions
export const TRANSITIONS = {
  micro: {
    duration: DURATION.micro,
    ease: EASING.outQuint,
  } as Transition,
  standard: {
    duration: DURATION.standard,
    ease: EASING.outQuint,
  } as Transition,
  emphasis: {
    duration: DURATION.emphasis,
    ease: EASING.outQuint,
  } as Transition,
  springPress: EASING.springSnappy as Transition,
  springTactile: EASING.springTactile as Transition,
};

// Accessible Reduced-Motion Hook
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

// Motion Animation Variants (GPU-only)
export const VARIANTS = {
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: TRANSITIONS.standard },
    exit: { opacity: 0, transition: TRANSITIONS.micro },
  } as Variants,

  fadeUp: {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: TRANSITIONS.standard },
    exit: { opacity: 0, y: -8, transition: TRANSITIONS.micro },
  } as Variants,

  fadeScale: {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1, transition: TRANSITIONS.standard },
    exit: { opacity: 0, scale: 0.97, transition: TRANSITIONS.micro },
  } as Variants,

  cardHover: {
    rest: { y: 0, transition: TRANSITIONS.standard },
    hover: { y: -4, transition: TRANSITIONS.standard },
  } as Variants,

  commandPalette: {
    hidden: { opacity: 0, scale: 0.97, y: -10 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: DURATION.standard, ease: EASING.outQuint },
    },
    exit: {
      opacity: 0,
      scale: 0.97,
      y: -8,
      transition: { duration: DURATION.micro, ease: 'easeIn' },
    },
  } as Variants,

  resultPulse: {
    idle: { scale: 1 },
    success: {
      scale: [1, 1.03, 1],
      transition: { duration: 0.28, ease: 'easeInOut' },
    },
    error: {
      x: [0, -4, 4, -4, 4, 0],
      transition: { duration: 0.32, ease: 'easeInOut' },
    },
  } as Variants,
};
