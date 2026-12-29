'use client';

import React from 'react';

interface PageHeroBannerProps {
  children: React.ReactNode;
  maxWidthClass?: string;
  className?: string;
  innerClassName?: string;
  id?: string;
}

/**
 * Shared edge-to-edge deep-blue header banner matching the Homepage Hero gradient.
 * Carries `data-dark-hero="true"` so Navbar blends transparently/borderlessly while
 * over the blue surface and transitions smoothly back to the light pill bar below it.
 */
export default function PageHeroBanner({
  children,
  maxWidthClass = 'max-w-7xl',
  className = '',
  innerClassName = '',
  id,
}: PageHeroBannerProps) {
  return (
    <section
      id={id}
      data-dark-hero="true"
      className={`sx-dark-hero-surface relative w-full max-w-full min-w-0 overflow-hidden text-white text-left pt-24 sm:pt-28 pb-10 sm:pb-14 ${className}`}
    >
      {/* Subtle Ambient Glow + Masked Hairline Grid (static on mobile for zero repaint jank) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute top-[6%] left-1/2 -translate-x-1/2 w-[92%] max-w-[1040px] h-[95%] rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 38%, rgba(81, 70, 214, 0.36) 0%, rgba(47, 124, 246, 0.24) 44%, transparent 74%)',
          }}
        />
        <div
          className="absolute -bottom-24 -right-20 w-[380px] h-[380px] rounded-full opacity-55"
          style={{
            background: 'radial-gradient(circle, rgba(82, 152, 250, 0.24) 0%, transparent 64%)',
          }}
        />
        <div className="absolute inset-0 sx-hero-grid-dark opacity-85" />
        <div className="hidden md:block absolute inset-0 sx-hero-grain opacity-[0.025]" />
      </div>

      <div className={`relative z-10 ${maxWidthClass} mx-auto px-4 sm:px-6 ${innerClassName}`}>
        {children}
      </div>
    </section>
  );
}
