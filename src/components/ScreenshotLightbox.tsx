import { useEffect, useRef, useState } from 'react';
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
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());
  const [detectedPortrait, setDetectedPortrait] = useState<Record<string, boolean>>({});

  const safeIndex = isOpen
    ? Math.max(0, Math.min(activeIndex as number, screenshots.length - 1))
    : 0;
  const current = isOpen ? screenshots[safeIndex] : null;
  const canNavigate = screenshots.length > 1;

  const goNext = () => {
    if (!canNavigate) return;
    onChangeIndex((safeIndex + 1) % screenshots.length);
  };

  const goPrev = () => {
    if (!canNavigate) return;
    onChangeIndex((safeIndex - 1 + screenshots.length) % screenshots.length);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && canNavigate) {
        e.preventDefault();
        onChangeIndex((safeIndex + 1) % screenshots.length);
      } else if (e.key === 'ArrowLeft' && canNavigate) {
        e.preventDefault();
        onChangeIndex((safeIndex - 1 + screenshots.length) % screenshots.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, safeIndex, screenshots.length, canNavigate, onChangeIndex, onClose]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canNavigate || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null || e.touches.length !== 1) {
      return;
    }
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDragOffsetX(Math.max(-140, Math.min(140, dx)));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = touchStartY.current !== null ? e.changedTouches[0].clientY - touchStartY.current : 0;
    touchStartX.current = null;
    touchStartY.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const resolvedDeviceLabel = (shot: ProjectScreenshotItem) => {
    if (shot.device === 'mobile') return 'Mobile view';
    if (shot.device === 'desktop') return 'Desktop view';
    return detectedPortrait[shot.id] ? 'Mobile view' : 'Desktop view';
  };

  return (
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
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[140] bg-[#070B16]/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 select-none overflow-hidden"
          onClick={onClose}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4 w-full max-w-6xl mx-auto pb-3 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 text-left">
              <div className="text-[12px] sm:text-[13px] font-medium text-white/70 truncate flex items-center gap-2">
                <span className="tabular-nums font-semibold text-white">
                  {safeIndex + 1} / {screenshots.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  {resolvedDeviceLabel(current) === 'Mobile view' ? (
                    <Smartphone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                  ) : (
                    <Monitor className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                  )}
                  <span>{resolvedDeviceLabel(current)}</span>
                </span>
              </div>
              <div className="text-[14px] sm:text-[16px] font-semibold text-white truncate mt-0.5">
                {current.caption || projectTitle}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close fullscreen gallery"
              className="w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          {/* Center Stage with Swipe + Arrows */}
          <div
            className="relative flex-1 min-h-0 flex items-center justify-center w-full max-w-6xl mx-auto"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {canNavigate && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous screenshot"
                className="hidden sm:flex absolute left-0 lg:left-2 z-10 w-12 h-12 rounded-full bg-white/12 hover:bg-white/24 active:scale-95 text-white items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft className="w-6 h-6" strokeWidth={2} />
              </button>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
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
                    : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                }
                className="w-full h-full flex items-center justify-center px-1 sm:px-16"
              >
                {failedUrls.has(current.url) ? (
                  <div className="px-6 py-10 rounded-2xl bg-white/8 text-center space-y-2 max-w-md">
                    <div className="text-base font-semibold text-white">
                      {current.caption || projectTitle}
                    </div>
                    <p className="text-sm text-white/70">
                      This screenshot could not be loaded right now. Try switching to another slide.
                    </p>
                  </div>
                ) : (
                  <img
                    src={current.url}
                    alt={current.caption || `${projectTitle} screenshot ${safeIndex + 1}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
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
                    className="max-h-[70dvh] sm:max-h-[74dvh] max-w-full w-auto h-auto object-contain rounded-xl shadow-[0_24px_80px_-16px_rgba(0,0,0,0.75)]"
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {canNavigate && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next screenshot"
                className="hidden sm:flex absolute right-0 lg:right-2 z-10 w-12 h-12 rounded-full bg-white/12 hover:bg-white/24 active:scale-95 text-white items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight className="w-6 h-6" strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Bottom Controls + Thumbnail Filmstrip */}
          <div
            className="w-full max-w-6xl mx-auto pt-3 space-y-2.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {canNavigate && (
              <div className="flex sm:hidden items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous screenshot"
                  className="min-h-[44px] px-5 rounded-full bg-white/14 active:bg-white/24 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next screenshot"
                  className="min-h-[44px] px-5 rounded-full bg-white/14 active:bg-white/24 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            )}

            {canNavigate && (
              <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto scrollbar-none pb-1 px-1">
                {screenshots.map((shot, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => onChangeIndex(idx)}
                      aria-label={`View screenshot ${idx + 1}`}
                      className={`relative h-12 sm:h-14 w-16 sm:w-20 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-white opacity-100 scale-105'
                          : 'opacity-45 hover:opacity-80'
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
    </AnimatePresence>
  );
}
