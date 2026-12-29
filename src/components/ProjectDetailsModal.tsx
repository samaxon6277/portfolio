'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Code2, FileText, X } from 'lucide-react';
import {
  ShowcaseProject,
  getProjectCardImage,
  getValidLiveUrl,
  resolveProjectStatusLabel,
} from '../data/projects';
import { TypographicProjectCover } from './DeviceScreenshotFrame';
import FadeImage from './FadeImage';
import { useScrollLock } from '../utils/useScrollLock';
import { usePrefersReducedMotion } from '../utils/motion';

interface ProjectDetailsModalProps {
  project: ShowcaseProject | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProjectDetailsModal({
  project,
  isOpen,
  onClose,
}: ProjectDetailsModalProps) {
  const prefersReduced = usePrefersReducedMotion();
  useScrollLock(isOpen);

  const [heroFailed, setHeroFailed] = useState(false);

  useEffect(() => {
    setHeroFailed(false);
  }, [project?.id, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') {
    return null;
  }

  const heroImageUrl = project ? getProjectCardImage(project) : undefined;
  const liveUrl = project ? getValidLiveUrl(project.liveUrl) : undefined;
  const safeStatus = project
    ? resolveProjectStatusLabel(project.statusLabel, project.liveUrl)
    : 'Concept Build';

  const pages: string[] = [];
  if (project && Array.isArray(project.pages)) {
    const seenPages = new Set<string>();
    project.pages.forEach((entry) => {
      const clean = (entry || '').replace(/^[-*•]\s*/, '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seenPages.has(key)) return;
      seenPages.add(key);
      pages.push(clean);
    });
  }

  const hasPageCount =
    typeof project?.pageCount === 'number' &&
    Number.isFinite(project.pageCount) &&
    project.pageCount > 0;

  const features: string[] = [];
  if (project && Array.isArray(project.highlights)) {
    const seen = new Set<string>();
    project.highlights.forEach((item) => {
      const clean = (item || '').replace(/^[-*•]\s*/, '').trim();
      if (!clean) return;
      const key = clean.toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:]+$/, '');
      if (seen.has(key)) return;
      seen.add(key);
      features.push(clean);
    });
  }

  const PLAIN_DEMO_TECH_RE =
    /^(?:(?:vanilla\s+)?(?:html5?|css3?|javascript|js)(?:\s*[/,&+]\s*|\s+))*(?:vanilla\s+)?(?:html5?|css3?|javascript|js)$/i;

  const techStack: string[] = [];
  if (project && Array.isArray(project.techStack)) {
    const seenTech = new Set<string>();
    project.techStack.forEach((item) => {
      const clean = (item || '').trim();
      if (!clean || PLAIN_DEMO_TECH_RE.test(clean)) return;
      const key = clean.toLowerCase();
      if (seenTech.has(key)) return;
      seenTech.add(key);
      techStack.push(clean);
    });
  }

  const cleanSolution = (project?.solution || '').trim();
  const highlightsJoined = (project?.highlights || []).join('\n').trim().toLowerCase();
  const hasDistinctSolution =
    Boolean(cleanSolution) &&
    cleanSolution.toLowerCase() !== highlightsJoined &&
    cleanSolution.toLowerCase() !== (project?.summary || '').trim().toLowerCase();

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && project && (
        <motion.div
          key={`sx-project-modal-${project.id}`}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} details`}
          data-modal-dialog="true"
          data-lenis-prevent
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
          }
          onClick={handleBackdropClick}
          className="fixed inset-0 z-[9998] bg-[#070B16]/72 flex items-center justify-center p-2.5 sm:p-5 md:p-7 overflow-hidden"
          style={{
            paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
            paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          }}
        >
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.975, y: 14 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.98, y: 10 }
            }
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-full rounded-[24px] bg-white shadow-[0_32px_90px_-20px_rgba(7,11,22,0.58)] flex flex-col overflow-hidden text-left"
          >
            {/* Sticky Top Bar — Prominent Close (X) always visible */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-white border-b border-slate-900/[0.08] shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4F5869] min-w-0">
                  <span className="truncate">{project.sector}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap shrink-0">{safeStatus}</span>
                </div>
                <div className="font-display text-[15.5px] sm:text-[17px] font-bold text-[#171A24] truncate">
                  {project.title}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/live hidden sm:inline-flex min-h-[44px] px-4 py-2 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#312E81] text-[13.5px] font-semibold items-center gap-1.5 whitespace-nowrap transition-[transform,background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
                  >
                    <span>Live Site</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" strokeWidth={2} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="min-w-[44px] min-h-[44px] px-3 sm:px-3.5 rounded-full bg-[#EEF0F4] hover:bg-[#E2E6EE] text-[#171A24] text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
                >
                  <X className="w-5 h-5 shrink-0" strokeWidth={2.4} />
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>
            </div>

            {/* Scrollable Written-Only Card Body */}
            <div
              data-modal-scroll
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain sx-modal-scroll"
            >
              {/* 1. Full-Width Landscape Desktop Hero Image */}
              <div className="relative w-full aspect-[16/10] bg-[#E9ECF2] overflow-hidden">
                {heroImageUrl && !heroFailed ? (
                  <FadeImage
                    src={heroImageUrl}
                    alt={project.imageAlt || project.title}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    onError={() => setHeroFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover object-top block"
                  />
                ) : (
                  <TypographicProjectCover
                    title={project.title}
                    sector={project.sector}
                    accentTheme={project.accentTheme}
                    large
                  />
                )}
              </div>

              {/* 2. Written Project Details from Admin Data Only */}
              <div className="p-5 sm:p-8 space-y-7">
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#4F5869]">
                      <span>{project.sector}</span>
                      <span aria-hidden="true">·</span>
                      <span>{safeStatus}</span>
                    </div>
                    <h2 className="font-display text-[26px] sm:text-[34px] font-bold text-[#171A24] leading-[1.15] tracking-[-0.025em] [text-wrap:balance]">
                      {project.title}
                    </h2>
                    {project.summary && (
                      <p className="text-[15.5px] sm:text-[16.5px] text-[#4B5565] leading-relaxed max-w-2xl">
                        {project.summary}
                      </p>
                    )}
                  </div>

                  {liveUrl && (
                    <div className="pt-1">
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/live min-h-[46px] px-6 py-2.5 rounded-full bg-[#171A24] hover:bg-[#2A2F40] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.97] hover:shadow-[0_12px_24px_-8px_rgba(23,26,36,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
                      >
                        <span>Live Site</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" strokeWidth={2.2} />
                      </a>
                    </div>
                  )}
                </div>

                {/* Pages — page names from admin list, or honest count only; never invented */}
                {(pages.length > 0 || hasPageCount) && (
                  <section className="space-y-3.5 pt-6 border-t border-slate-900/[0.07]">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#171A24]">
                        Pages
                      </h3>
                      {(pages.length > 0 || (hasPageCount && project.pageCount)) && (
                        <span className="text-[13px] font-medium text-[#4F5869] tabular-nums">
                          {pages.length > 0
                            ? `${pages.length} ${pages.length === 1 ? 'page' : 'pages'}`
                            : `${project.pageCount} ${project.pageCount === 1 ? 'page' : 'pages'}`}
                        </span>
                      )}
                    </div>

                    {pages.length > 0 ? (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-2.5">
                        {pages.map((pageName) => (
                          <li
                            key={pageName}
                            className="flex items-start gap-2.5 text-[14.5px] text-[#171A24] leading-relaxed"
                          >
                            <FileText
                              className="w-4 h-4 text-[#4F5869] shrink-0 mt-1"
                              strokeWidth={2}
                            />
                            <span>{pageName}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[14.5px] text-[#4B5565] leading-relaxed tabular-nums">
                        {project.pageCount} {project.pageCount === 1 ? 'page' : 'pages'} included.
                      </p>
                    )}
                  </section>
                )}

                {/* Features — full list from admin data */}
                {features.length > 0 && (
                  <section className="space-y-3.5 pt-6 border-t border-slate-900/[0.07]">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#171A24]">
                      Features
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-3">
                      {features.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-[14.5px] text-[#171A24] leading-relaxed"
                        >
                          <CheckCircle2
                            className="w-4.5 h-4.5 text-[#047857] shrink-0 mt-0.5"
                            strokeWidth={2}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Language & Tech — advanced premium stack wording; never displays plain demo stack names */}
                <section className="space-y-3.5 pt-6 border-t border-slate-900/[0.07]">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4.5 h-4.5 text-[#4F5869] shrink-0" strokeWidth={2} />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#171A24]">
                      Language &amp; tech
                    </h3>
                  </div>
                  <p className="text-[14.5px] sm:text-[15px] text-[#3E4759] leading-relaxed max-w-2xl">
                    This is a demo frontend. Your final live website will be built on advanced premium technology — a modern framework such as React or Next.js, with fast loading, smooth animation, and a secure backend.
                  </p>
                  {techStack.length > 0 && (
                    <ul className="flex flex-wrap gap-2 pt-0.5">
                      {techStack.map((tech) => (
                        <li
                          key={tech}
                          className="px-3.5 py-1.5 rounded-lg bg-[#F4F6FA] border border-slate-900/[0.07] text-[13.5px] font-medium text-[#171A24]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Extra written admin notes if distinct and non-empty */}
                {hasDistinctSolution && (
                  <section className="space-y-2 pt-6 border-t border-slate-900/[0.07]">
                    <h3 className="font-display text-lg font-bold text-[#171A24]">
                      Approach &amp; details
                    </h3>
                    <p className="text-[14.5px] text-[#4B5565] leading-relaxed whitespace-pre-line max-w-2xl">
                      {cleanSolution}
                    </p>
                  </section>
                )}

                {project.result && (
                  <section className="space-y-2 pt-6 border-t border-slate-900/[0.07]">
                    <h3 className="font-display text-lg font-bold text-[#171A24]">
                      Notes &amp; outcome
                    </h3>
                    <p className="text-[14.5px] text-[#4B5565] leading-relaxed max-w-2xl">
                      {project.result}
                    </p>
                  </section>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
