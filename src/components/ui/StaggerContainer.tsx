import React, { ReactNode } from 'react';
import { motion, Variants } from 'motion/react';
import { usePrefersReducedMotion, useIsMobile, EASING } from '../../utils/motion';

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
 * Clean List Stagger Container (Track 3.6 — Apple / Linear Craft Standard)
 * - 35ms stagger per item (capped at 45ms so multi-card grids never exceed 240ms total delay)
 * - Subtle 8px upward slide + fade in 220ms cubic-bezier(0.22, 1, 0.36, 1)
 */
export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  staggerDelay = 0.035,
  initialDelay = 0,
  threshold = 0.1,
  once = true,
  id,
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();

  if (prefersReduced) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  const cappedStagger = Math.min(0.045, staggerDelay);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: isMobile ? Math.min(cappedStagger, 0.035) : cappedStagger,
        delayChildren: Math.min(0.12, initialDelay),
      },
    },
  };

  return (
    <motion.div
      id={id}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{
        once,
        amount: isMobile ? 0.04 : threshold,
        margin: '0px 0px -16px 0px',
      }}
      variants={containerVariants}
    >
      {children}
    </motion.div>
  );
};

export interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'blur';
  distance?: number;
  id?: string;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  direction = 'up',
  distance = 8,
  id,
}) => {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  const clampedDistance = Math.min(12, distance);

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y:
        direction === 'up' || direction === 'blur'
          ? clampedDistance
          : direction === 'down'
          ? -clampedDistance
          : 0,
      x: direction === 'left' ? -clampedDistance : direction === 'right' ? clampedDistance : 0,
      scale: direction === 'scale' ? 0.96 : direction === 'blur' ? 0.98 : 1,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.22,
        ease: EASING.outQuint,
      },
    },
  };

  return (
    <motion.div id={id} className={className} variants={itemVariants}>
      {children}
    </motion.div>
  );
};

export default StaggerContainer;
