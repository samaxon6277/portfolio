import React, { ReactNode, useMemo } from 'react';
import { motion, Variants } from 'motion/react';
import { usePrefersReducedMotion, useIsMobile, DURATION, EASING } from '../../utils/motion';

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
  duration = DURATION.emphasis,
  distance,
  threshold = 0.12,
  scale = false,
  once = true,
  id,
}) => {
  const prefersReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();

  // Compute mobile-calibrated motion distance
  const travelDistance = useMemo(() => {
    if (distance !== undefined) {
      return isMobile ? Math.min(distance, 16) : distance;
    }
    if (direction === 'left' || direction === 'right') {
      return isMobile ? 14 : 24;
    }
    return isMobile ? 14 : 20;
  }, [distance, direction, isMobile]);

  if (prefersReduced || direction === 'none') {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  const getInitialProps = () => {
    const base: Record<string, any> = { opacity: 0 };
    if (scale) base.scale = 0.96;

    switch (direction) {
      case 'up':
        base.y = travelDistance;
        break;
      case 'down':
        base.y = -travelDistance;
        break;
      case 'left':
        base.x = -travelDistance;
        break;
      case 'right':
        base.x = travelDistance;
        break;
      case 'scale':
        base.scale = isMobile ? 0.96 : 0.94;
        break;
      case 'blur':
        // Strict GPU-only replacement for scroll blur (zero paint cost)
        base.y = travelDistance * 0.6;
        base.scale = 0.98;
        break;
      case 'clip':
        base.clipPath = 'inset(100% 0% 0% 0%)';
        base.y = travelDistance * 0.5;
        break;
    }
    return base;
  };

  const getAnimateProps = () => {
    const base: Record<string, any> = {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
    };
    if (direction === 'clip') {
      base.clipPath = 'inset(0% 0% 0% 0%)';
    }
    return base;
  };

  const variants: Variants = {
    hidden: getInitialProps(),
    visible: {
      ...getAnimateProps(),
      transition: {
        duration,
        delay,
        ease: EASING.outQuint,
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
        amount: isMobile ? 0.04 : typeof threshold === 'number' ? threshold : 0.12,
        margin: '0px 0px -16px 0px',
      }}
      variants={variants}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
