'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ProjectScreenshotItem } from '../data/projects';
import { useScrollLock } from '../utils/useScrollLock';
import { usePrefersReducedMotion } from '../utils/motion';
import FadeImage from './FadeImage';

interface ScreenshotLightboxProps {
  screenshots: ProjectScreenshotItem[];
  activeIndex: number | null;
  projectTitle: string;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export default function ScreenshotLightbox({
  screenshots,
  activeIndex,
  projectTitle,
  onChangeIndex,
  onClose,
}: ScreenshotLightboxProps) {
  const isOpen = activeIndex !== null && screenshots.length > 0;
  const prefersReduced = usePrefersReducedMotion();
  useScrollLock(isOpen);

  const dragStartX = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const didSwipe = useRef(false);

  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [slideDir, setSlideDir] = useState<number>(1);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());

  const safeIndex = isOpen
    ? Math.max(0, Math.min(activeIndex as number, screenshots.length - 1))
    : 0;
  const current = isOpen ? screenshots[safeIndex] : null;
  const canNavigate = screenshots.length > 1;

  const goNext = useCallback(() => {
    if (!canNavigate) return;
    setSlideDir(1);
    onChangeIndex((safeIndex + 1) % screenshots.length);
  }, [canNavigate, onChangeIndex, safeIndex, screenshots.length]);

  const goPrev = useCallback(() => {
    if (!canNavigate) return;
    setSlideDir(-1);
    onChangeIndex((safeIndex - 1 + screenshots.length) % screenshots.length);
  }, [canNavigate, onChangeIndex, safeIndex, screenshots.length]);

  // Reset drag state whenever slide changes or viewer closes
  useEffect(() => {
    setDragOffsetX(0);
    setIsDragging(false);
    dragStartX.current = null;
    dragStartY.current = null;
    pointerIdRef.current = null;
  }, [safeIndex, isOpen]);

  // Silently preload adjacent slides so swiping/arrowing is instant without blank waits
  useEffect(() => {
    if (!isOpen || !canNavigate) return;
    const prevIdx = (safeIndex - 1 + screenshots.length) % screenshots.length;
    const nextIdx = (safeIndex + 1) % screenshots.length;
    [prevIdx, nextIdx].forEach((idx) => {
      const url = screenshots[idx]?.url;
      if (!url) return;
      const preloader = new Image();
      preloader.referrerPolicy = 'no-referrer';
      preloader.src = url;
    });
  }, [isOpen, canNavigate, safeIndex, screenshots]);

  // Keyboard navigation: Escape to close, ArrowLeft/ArrowRight to slide
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight' && canNavigate) {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' && canNavigate) {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, canNavigate, goNext, goPrev, onClose]);

  const beginDrag = (clientX: number, clientY: number) => {
    didSwipe.current = false;
    dragStartX.current = clientX;
    dragStartY.current = clientY;
    if (canNavigate) {
      setIsDragging(true);
    }
  };

  const moveDrag = (clientX: number, clientY: number) => {
    if (dragStartX.current === null || dragStartY.current === null) return;
    const dx = clientX - dragStartX.current;
    const dy = clientY - dragStartY.current;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      didSwipe.current = true;
      if (canNavigate) {
        setDragOffsetX(Math.max(-180, Math.min(180, dx)));
      }
    }
  };

  const endDrag = (clientX: number, clientY: number) => {
    if (dragStartX.current === null) return;
    const dx = clientX - dragStartX.current;
    const dy = dragStartY.current !== null ? clientY - dragStartY.current : 0;
    dragStartX.current = null;
    dragStartY.current = null;
    pointerIdRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (canNavigate && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      didSwipe.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    beginDrag(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    moveDrag(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.changedTouches.length !== 1) return;
    endDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !canNavigate) return;
    if ((e.target as HTMLElement).closest('button')) return;
    pointerIdRef.current = e.pointerId;
    beginDrag(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || pointerIdRef.current !== e.pointerId) return;
    moveDrag(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || pointerIdRef.current !== e.pointerId) return;
    endDrag(e.clientX, e.clientY);
  };

  const handlePointerCancel = (e: React.PointerEvent) => {
    if (pointerIdRef.current !== e.pointerId) return;
    dragStartX.current = null;
    dragStartY.current = null;
    pointerIdRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (typeof document === 'undefined') {
    return null;
  }

  const captionText = current?.caption?.trim() || '';

  return createPortal(
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          key="sx-screenshot-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} photo viewer`}
          data-modal-dialog="true"
          data-lenis-prevent
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
          }
          onClick={handleBackdropClick}
          className="fixed inset-0 z-[9999] w-full max-w-[100vw] h-[100dvh] bg-[#070B16]/96 flex flex-col select-none overflow-hidden box-border"
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
            paddingLeft: 'max(1rem, env(safe-area-inset-left))',
            paddingRight: 'max(1rem, env(safe-area-inset-right))',
          }}
        >
          {/* Top Bar — always pinned inside viewport with prominent Close (X) */}
          <div className="relative z-20 flex items-center justify-between gap-3 w-full max-w-6xl mx-auto px-1 pb-3 shrink-0 pointer-events-none">
            <div className="min-w-0 text-left pointer-events-auto">
              <div className="flex items-center gap-2.5 text-[13px] text-white/90">
                <span className="tabular-nums font-bold text-white shrink-0">
                  {safeIndex + 1} / {screenshots.length}
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="truncate font-medium text-white/90">
                  {projectTitle}
                </span>
              </div>
              {captionText && (
                <p className="text-[13px] sm:text-[14px] text-white/75 truncate mt-0.5">
                  {captionText}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close photo viewer"
              className="pointer-events-auto min-w-[44px] min-h-[44px] px-3.5 sm:px-4 rounded-full bg-white text-[#0B1120] hover:bg-slate-100 hover:scale-[1.04] active:scale-95 text-[13.5px] font-bold shadow-[0_10px_28px_-6px_rgba(0,0,0,0.65)] inline-flex items-center justify-center gap-1.5 transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="w-5 h-5 shrink-0" strokeWidth={2.4} />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>

          {/* Full-Height Center Stage — ZERO thumbnail strip so tall 9:16 photos display completely uncropped */}
          <div
            className="relative flex-1 min-h-0 min-w-0 w-full max-w-7xl mx-auto flex items-center justify-center overflow-hidden touch-pan-y"
            onClick={handleBackdropClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            {canNavigate && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photo"
                className="hidden sm:flex absolute left-1 lg:left-3 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/14 hover:bg-white/26 hover:scale-[1.06] active:scale-95 text-white items-center justify-center transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft className="w-6 h-6" strokeWidth={2.2} />
              </button>
            )}

            <div
              onClick={handleBackdropClick}
              className={`w-full h-full min-h-0 min-w-0 box-border flex items-center justify-center px-3 sm:px-20 pt-3 pb-5 sm:py-6 ${
                canNavigate ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              <AnimatePresence mode="wait" initial={false} custom={slideDir}>
                <motion.div
                  key={`${current.id}-${safeIndex}`}
                  custom={slideDir}
                  initial={
                    prefersReduced
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0, x: slideDir * 36 }
                  }
                  animate={{
                    opacity: 1,
                    x: dragOffsetX,
                  }}
                  exit={
                    prefersReduced
                      ? { opacity: 0, x: 0 }
                      : { opacity: 0, x: slideDir * -36 }
                  }
                  transition={
                    isDragging || prefersReduced
                      ? { duration: 0 }
                      : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
                  }
                  onClick={handleBackdropClick}
                  className="w-full h-full min-h-0 min-w-0 box-border flex items-center justify-center"
                >
                  {failedUrls.has(current.url) ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="px-6 py-8 rounded-2xl bg-white/10 text-center space-y-2 max-w-md"
                    >
                      <div className="text-base font-semibold text-white">
                        {captionText || projectTitle}
                      </div>
                      <p className="text-sm text-white/75">
                        This photo could not be loaded right now. Try switching to another slide or closing the viewer.
                      </p>
                    </div>
                  ) : (
                    <FadeImage
                      src={current.url}
                      alt={captionText || `${projectTitle} screenshot ${safeIndex + 1}`}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      draggable={false}
                      onClick={(e) => e.stopPropagation()}
                      onError={() =>
                        setFailedUrls((prev) => {
                          const next = new Set(prev);
                          next.add(current.url);
                          return next;
                        })
                      }
                      className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl shadow-[0_24px_80px_-16px_rgba(0,0,0,0.85)]"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {canNavigate && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photo"
                className="hidden sm:flex absolute right-1 lg:right-3 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/14 hover:bg-white/26 hover:scale-[1.06] active:scale-95 text-white items-center justify-center transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight className="w-6 h-6" strokeWidth={2.2} />
              </button>
            )}
          </div>

          {/* Slim Mobile-Only Prev/Next Row — NO thumbnail strip, never covers the photo */}
          {canNavigate && (
            <div className="relative z-20 flex sm:hidden items-center justify-center gap-3 pt-3 shrink-0 pointer-events-auto">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photo"
                className="min-h-[44px] px-4 rounded-full bg-white/16 active:bg-white/28 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
                <span>Prev</span>
              </button>
              <span className="text-[13px] font-semibold text-white/85 tabular-nums px-1">
                {safeIndex + 1} / {screenshots.length}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photo"
                className="min-h-[44px] px-4 rounded-full bg-white/16 active:bg-white/28 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
