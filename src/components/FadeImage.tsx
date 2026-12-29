'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';

interface FadeImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
  onLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  onError?: () => void;
  onClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
}

export default function FadeImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  draggable,
  onLoad,
  onError,
  onClick,
}: FadeImageProps) {
  const prefersReduced = usePrefersReducedMotion();
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setLoaded(true);
    onLoad?.(e);
  };

  const opacityClass = prefersReduced || loaded ? 'opacity-100' : 'opacity-0';
  const transitionClass = prefersReduced
    ? ''
    : 'transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]';

  const imgEl = (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      draggable={draggable}
      onLoad={handleLoad}
      onError={onError}
      onClick={onClick}
      className={`${className} ${opacityClass} ${transitionClass}`}
    />
  );

  if (wrapperClassName) {
    return (
      <div className={`relative bg-[#E9ECF2] ${wrapperClassName}`}>
        {imgEl}
      </div>
    );
  }

  return imgEl;
}
