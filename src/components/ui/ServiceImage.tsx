'use client';

import React, { useState, useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';

interface ServiceImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  title: string;
  icon: LucideIcon;
  loading?: 'eager' | 'lazy';
  className?: string;
}

/**
 * Reliable service cover image with secondary WebP fallback and a styled deep-blue
 * icon-card fallback so a service card never displays an empty black box.
 */
export default function ServiceImage({
  src,
  fallbackSrc,
  alt,
  title,
  icon: Icon,
  loading = 'lazy',
  className = '',
}: ServiceImageProps) {
  const [activeSrc, setActiveSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setFailed(false);
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setFailed(true);
  };

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-2.5 px-4 text-center text-white select-none"
        style={{
          background:
            'linear-gradient(155deg, #06132E 0%, #0C2560 40%, #163C8C 72%, #0B1940 100%)',
        }}
      >
        <div className="w-12 h-12 rounded-2xl bg-white/[0.12] border border-white/[0.2] flex items-center justify-center shadow-[0_8px_24px_-6px_rgba(3,10,30,0.45)]">
          <Icon className="w-6 h-6 text-[#9EC1FF]" strokeWidth={1.8} />
        </div>
        <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      width={800}
      height={450}
      loading={loading}
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}
