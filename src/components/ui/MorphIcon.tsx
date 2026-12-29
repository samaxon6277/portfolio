'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '../../utils/motion';

interface MorphIconProps {
  /** Unique key representing the current icon state (e.g. 'copy' | 'copied', 'menu' | 'close', 'send' | 'loading' | 'sent') */
  stateKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Apple / Linear Craft Soft Icon Morph Transition
 * Never hard-cut swap icons between states.
 * Outgoing icon exits via opacity: 0; transform: scale(0.75); filter: blur(2px) (150ms)
 * Incoming icon enters via opacity: 1; transform: scale(1); filter: blur(0px) (180ms cubic-bezier(0.22, 1, 0.36, 1))
 */
export default function MorphIcon({ stateKey, children, className = '' }: MorphIconProps) {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return (
      <span className={`inline-flex items-center justify-center ${className}`}>
        {children}
      </span>
    );
  }

  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={stateKey}
          initial={{ opacity: 0, scale: 0.75, filter: 'blur(2px)' }}
          animate={{
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            transition: {
              duration: 0.18,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          exit={{
            opacity: 0,
            scale: 0.75,
            filter: 'blur(2px)',
            transition: {
              duration: 0.15,
              ease: [0.4, 0, 0.2, 1],
            },
          }}
          className="inline-flex items-center justify-center will-change-[transform,opacity,filter]"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
