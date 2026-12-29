'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Globe, CheckCircle2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ShowcaseProject } from '../data/projects';
import { useScrollLock } from '../utils/useScrollLock';

const ACCENT_MAP: Record<ShowcaseProject['accentTheme'], { gradient: string; softBg: string; text: string }> = {
  indigo: {
    gradient: 'linear-gradient(145deg, #6559E4 0%, #5146D6 100%)',
    softBg: 'rgba(81, 70, 214, 0.10)',
    text: '#4338CA'
  },
  sky: {
    gradient: 'linear-gradient(145deg, #3B82F6 0%, #0284C7 100%)',
    softBg: 'rgba(2, 132, 199, 0.11)',
    text: '#0369A1'
  },
  mint: {
    gradient: 'linear-gradient(145deg, #10B981 0%, #0D8A65 100%)',
    softBg: 'rgba(13, 138, 101, 0.12)',
    text: '#065F46'
  },
  amber: {
    gradient: 'linear-gradient(145deg, #D97706 0%, #B45309 100%)',
    softBg: 'rgba(217, 119, 6, 0.12)',
    text: '#92400E'
  }
};

export function ProjectMockupFrame({ project, eager = false }: { project: ShowcaseProject; eager?: boolean }) {
  const accent = ACCENT_MAP[project.accentTheme];
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.image]);

  return (
    <div className="rounded-[18px] bg-[#EEF0F4] p-2.5 sm:p-3 border border-slate-900/[0.06] shadow-[inset_0_2px_5px_rgba(15,23,42,0.05)]">
      {/* Mini Browser Window Chrome */}
      <div className="bg-white rounded-[14px] border border-slate-900/[0.06] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="px-3 py-2 bg-[#F6F7FA] border-b border-slate-900/[0.06] flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
          </div>
          <div className="flex-1 min-w-0 max-w-[60%] px-2 py-0.5 rounded-full bg-white border border-slate-900/[0.06] text-[10.5px] sm:text-[11px] font-medium text-[#4B5565] flex items-center gap-1">
            <Globe className="w-2.5 h-2.5 shrink-0 text-[#596273]" strokeWidth={1.75} />
            <span className="truncate leading-tight">{project.mockup.domain}</span>
          </div>
          <span
            className="text-[10.5px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0"
            style={{ background: accent.softBg, color: accent.text }}
          >
            {project.statusLabel}
          </span>
        </div>

        {/* Crisp 16:9 Showcase Image with graceful visual fallback */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0F2347]">
          {project.image && !imgFailed ? (
            <img
              src={project.image}
              alt={project.imageAlt || project.title}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          ) : (
            <div
              role="img"
              aria-label={project.imageAlt || project.title}
              className="w-full h-full flex flex-col items-center justify-center gap-2 px-5 text-center text-white select-none"
              style={{
                background:
                  'linear-gradient(155deg, #06132E 0%, #0C2560 45%, #163C8C 78%, #0B1940 100%)',
              }}
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF]">
                {project.sector}
              </span>
              <span className="font-display font-bold text-base sm:text-lg leading-snug text-white max-w-xs">
                {project.title}
              </span>
              <span className="text-[11.5px] text-white/75">
                Interactive concept preview
              </span>
            </div>
          )}
        </div>

        {/* Compact UI Caption & Metrics Strip */}
        <div className="p-3.5 sm:p-4 space-y-3 text-left">
          <div className="space-y-1">
            <div className="text-[14px] sm:text-[14.5px] font-semibold text-[#171A24] leading-snug tracking-[-0.015em]">
              {project.mockup.heroHeading}
            </div>
            <div className="text-[12px] text-[#4B5565] leading-relaxed line-clamp-2">
              {project.mockup.heroSub}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {project.mockup.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl bg-[#F6F7FA] border border-slate-900/[0.05] px-2 py-1.5 text-left min-w-0"
              >
                <div className="text-[10.5px] text-[#596273] leading-tight truncate">
                  {metric.label}
                </div>
                <div className="text-[11.5px] font-semibold text-[#171A24] mt-0.5 leading-tight tabular-nums truncate">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white whitespace-nowrap"
              style={{ background: accent.gradient }}
            >
              {project.mockup.ctaLabel}
            </span>
            <span className="text-[11px] font-medium text-[#596273] truncate max-w-[140px]">
              {project.sector}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectPreviewModal({
  project,
  onClose
}: {
  project: ShowcaseProject | null;
  onClose: () => void;
}) {
  useScrollLock(Boolean(project));
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialogEl = dialogRef.current;

    const getFocusable = () => {
      if (!dialogEl) return [];
      return Array.from(
        dialogEl.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const raf = window.requestAnimationFrame(() => {
      const focusables = getFocusable();
      focusables[0]?.focus();
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogEl?.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogEl?.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKey);
      previouslyFocused?.focus?.();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          data-lenis-prevent
          data-modal-dialog="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[120] bg-[#0B1220]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 touch-none max-w-[100vw] overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-preview-title"
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            ref={dialogRef}
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="bento-surface sx-modal-scroll max-w-2xl w-full max-w-[calc(100vw-24px)] max-h-[88dvh] flex flex-col overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header with always-visible Close button */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-5 sm:px-7 py-4 bg-[#F6F7FA]/98 backdrop-blur-sm border-b border-slate-900/[0.06] shrink-0">
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#596273]">
                  <span className="font-semibold text-[#171A24]">{project.statusLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium">{project.sector}</span>
                </div>
                <h2 id="project-preview-title" className="text-xl sm:text-2xl font-bold text-[#171A24] leading-snug">
                  {project.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="soft-pill w-10 h-10 p-0 shrink-0 cursor-pointer flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.9} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="px-5 sm:px-7 py-5 space-y-5 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y flex-1">
              <div className="rounded-[16px] overflow-hidden border border-slate-900/[0.06] bg-[#0F2347] aspect-[16/9] max-h-[260px] w-full">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.imageAlt || project.title}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center gap-1.5 px-5 text-center text-white"
                    style={{ background: 'linear-gradient(155deg, #06132E 0%, #0C2560 55%, #0B1940 100%)' }}
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF]">{project.sector}</span>
                    <span className="font-display font-bold text-lg text-white">{project.title}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3.5">
                <p className="text-[14.5px] sm:text-[15px] text-[#4B5565] leading-relaxed">{project.summary}</p>
                <div className="soft-card p-4 sm:p-5 space-y-2.5">
                  <div className="text-[12px] font-semibold text-[#596273]">
                    Architecture Highlights
                  </div>
                  <ul className="space-y-2">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[13.5px] sm:text-[14px] text-[#171A24]">
                        <CheckCircle2 className="w-4 h-4 text-[#0D8A65] shrink-0 mt-0.5" strokeWidth={1.9} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-900/[0.07]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[#596273]">
                  {project.techStack.map((tech, idx) => (
                    <span key={tech} className="inline-flex items-center gap-2.5">
                      <span>{tech}</span>
                      {idx < project.techStack.length - 1 && <span aria-hidden="true">·</span>}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {project.liveUrl && /^https?:\/\//i.test(project.liveUrl) && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="soft-pill min-h-[42px] px-4 py-2 text-[13.5px] whitespace-nowrap"
                    >
                      <Globe className="w-4 h-4 text-[#5146D6] shrink-0" strokeWidth={1.85} />
                      <span>Open Live Demo</span>
                    </a>
                  )}
                  <Link
                    to={`/contact?project=${encodeURIComponent(project.title)}`}
                    className="soft-cta-indigo min-h-[42px] px-5 py-2 text-[13.5px] whitespace-nowrap"
                    onClick={onClose}
                  >
                    <span>Request Similar 48h Demo</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
