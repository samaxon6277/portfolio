import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X, Monitor, Smartphone } from 'lucide-react';
import { ProjectScreenshotItem } from '../data/projects';
import { useScrollLock } from '../utils/useScrollLock';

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
  useScrollLock(isOpen);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());
  const [detectedPortrait, setDetectedPortrait] = useState<Record<string, boolean>>({});

  const safeIndex = isOpen
    ? Math.max(0, Math.min(activeIndex as number, screenshots.length - 1))
    : 0;
  const current = isOpen ? screenshots[safeIndex] : null;
  const canNavigate = screenshots.length > 1;

  const goNext = useCallback(() => {
    if (!canNavigate) return;
    onChangeIndex((safeIndex + 1) % screenshots.length);
  }, [canNavigate, onChangeIndex, safeIndex, screenshots.length]);

  const goPrev = useCallback(() => {
    if (!canNavigate) return;
    onChangeIndex((safeIndex - 1 + screenshots.length) % screenshots.length);
  }, [canNavigate, onChangeIndex, safeIndex, screenshots.length]);

  // Reset drag state whenever slide changes or viewer closes
  useEffect(() => {
    setDragOffsetX(0);
    setIsDragging(false);
    touchStartX.current = null;
    touchStartY.current = null;
  }, [safeIndex, isOpen]);

  // Keyboard navigation: Escape to close, ArrowLeft/ArrowRight to switch slides
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && canNavigate) {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' && canNavigate) {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, canNavigate, goNext, goPrev, onClose]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    didSwipe.current = false;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    if (canNavigate) {
      setIsDragging(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null || e.touches.length !== 1) {
      return;
    }
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      didSwipe.current = true;
      if (canNavigate) {
        setDragOffsetX(Math.max(-140, Math.min(140, dx)));
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy =
      touchStartY.current !== null ? e.changedTouches[0].clientY - touchStartY.current : 0;
    touchStartX.current = null;
    touchStartY.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (canNavigate && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      didSwipe.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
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

  const resolvedDeviceLabel = (shot: ProjectScreenshotItem) => {
    if (shot.device === 'mobile') return 'Mobile view';
    if (shot.device === 'desktop') return 'Desktop view';
    return detectedPortrait[shot.id] ? 'Mobile view' : 'Desktop view';
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          key="sx-screenshot-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} screenshot viewer`}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleBackdropClick}
          className="fixed inset-0 z-[9999] w-full max-w-[100vw] h-[100dvh] bg-[#070B16]/95 backdrop-blur-md flex flex-col justify-between select-none overflow-hidden box-border"
          style={{
            paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
            paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
          }}
        >
          {/* Top Bar — always pinned inside visible viewport */}
          <div className="relative z-20 flex items-center justify-between gap-3 w-full max-w-6xl mx-auto px-1 pb-2.5 sm:pb-3 shrink-0 pointer-events-none">
            <div className="min-w-0 text-left pointer-events-auto">
              <div className="text-[12px] sm:text-[13px] font-medium text-white/75 truncate flex items-center gap-2">
                <span className="tabular-nums font-bold text-white bg-white/12 px-2 py-0.5 rounded-full">
                  {safeIndex + 1} / {screenshots.length}
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/80">
                  {resolvedDeviceLabel(current) === 'Mobile view' ? (
                    <Smartphone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                  ) : (
                    <Monitor className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                  )}
                  <span>{resolvedDeviceLabel(current)}</span>
                </span>
              </div>
              <div className="text-[14px] sm:text-[16px] font-semibold text-white truncate mt-1">
                {current.caption || projectTitle}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close fullscreen gallery"
              className="pointer-events-auto min-w-[44px] min-h-[44px] px-3 sm:px-4 rounded-full bg-white text-[#0B1120] hover:bg-slate-100 active:scale-95 text-[13px] font-bold shadow-[0_10px_28px_-6px_rgba(0,0,0,0.65)] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="w-4.5 h-4.5 shrink-0" strokeWidth={2.4} />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>

          {/* Center Stage — tapping empty dark space around the photo closes lightbox */}
          <div
            className="relative flex-1 min-h-0 min-w-0 w-full max-w-6xl mx-auto flex items-center justify-center overflow-hidden"
            onClick={handleBackdropClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {canNavigate && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous screenshot"
                className="hidden sm:flex absolute left-1 lg:left-2 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/15 hover:bg-white/28 active:scale-95 border border-white/15 text-white items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft className="w-6 h-6" strokeWidth={2.2} />
              </button>
            )}

            <div
              onClick={handleBackdropClick}
              className="w-full h-full min-h-0 flex items-center justify-center px-1 sm:px-16 py-1"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${current.id}-${safeIndex}`}
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    x: dragOffsetX,
                  }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={
                    isDragging
                      ? { duration: 0 }
                      : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
                  }
                  onClick={handleBackdropClick}
                  className="w-full h-full min-h-0 flex items-center justify-center"
                >
                  {failedUrls.has(current.url) ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="px-6 py-8 rounded-2xl bg-white/10 border border-white/15 text-center space-y-2 max-w-md"
                    >
                      <div className="text-base font-semibold text-white">
                        {current.caption || projectTitle}
                      </div>
                      <p className="text-sm text-white/75">
                        This screenshot could not be loaded right now. Try switching to another slide or closing the viewer.
                      </p>
                    </div>
                  ) : (
                    <img
                      src={current.url}
                      alt={current.caption || `${projectTitle} screenshot ${safeIndex + 1}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onClick={(e) => e.stopPropagation()}
                      onLoad={(e) => {
                        const isPortrait =
                          e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05;
                        setDetectedPortrait((prev) =>
                          prev[current.id] === isPortrait
                            ? prev
                            : { ...prev, [current.id]: isPortrait }
                        );
                      }}
                      onError={() =>
                        setFailedUrls((prev) => {
                          const next = new Set(prev);
                          next.add(current.url);
                          return next;
                        })
                      }
                      className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl shadow-[0_24px_80px_-16px_rgba(0,0,0,0.8)]"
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
                aria-label="Next screenshot"
                className="hidden sm:flex absolute right-1 lg:right-2 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/15 hover:bg-white/28 active:scale-95 border border-white/15 text-white items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight className="w-6 h-6" strokeWidth={2.2} />
              </button>
            )}
          </div>

          {/* Bottom Controls + Thumbnail Filmstrip — always visible inside 100dvh */}
          <div className="relative z-20 w-full max-w-6xl mx-auto pt-2.5 sm:pt-3 space-y-2 shrink-0 pointer-events-none">
            {canNavigate && (
              <div className="flex sm:hidden items-center justify-center gap-3 pointer-events-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous screenshot"
                  className="min-h-[42px] px-4 rounded-full bg-white/16 active:bg-white/28 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
                  <span>Prev</span>
                </button>
                <span className="text-[12px] font-semibold text-white/80 tabular-nums px-1">
                  {safeIndex + 1} / {screenshots.length}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next screenshot"
                  className="min-h-[42px] px-4 rounded-full bg-white/16 active:bg-white/28 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
                </button>
              </div>
            )}

            {canNavigate && (
              <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto scrollbar-none pb-0.5 px-1 pointer-events-auto">
                {screenshots.map((shot, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={`${shot.id}-thumb-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeIndex(idx);
                      }}
                      aria-label={`View screenshot ${idx + 1}`}
                      aria-current={active ? 'true' : undefined}
                      className={`relative h-11 sm:h-13 w-14 sm:w-20 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer bg-white/10 ${
                        active
                          ? 'ring-2 ring-white opacity-100 scale-105'
                          : 'opacity-45 hover:opacity-85'
                      }`}
                    >
                      <img
                        src={shot.url}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
