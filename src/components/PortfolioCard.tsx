'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Expand } from 'lucide-react';
import {
  ShowcaseProject,
  getProjectCardImage,
  getProjectScreenshots,
  getValidLiveUrl,
  resolveProjectStatusLabel,
} from '../data/projects';
import { TypographicProjectCover } from './DeviceScreenshotFrame';
import ScreenshotLightbox from './ScreenshotLightbox';
import ProjectDetailsModal from './ProjectDetailsModal';
import FadeImage from './FadeImage';
import { usePrefersReducedMotion } from '../utils/motion';

interface PortfolioCardProps {
  project: ShowcaseProject;
  eager?: boolean;
}

export default function PortfolioCard({ project, eager = false }: PortfolioCardProps) {
  const prefersReduced = usePrefersReducedMotion();
  const cardImageUrl = getProjectCardImage(project);
  const viewerScreenshots = getProjectScreenshots(project);
  const liveUrl = getValidLiveUrl(project.liveUrl);
  const safeStatus = resolveProjectStatusLabel(project.statusLabel, project.liveUrl);

  const [imgFailed, setImgFailed] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [cardImageUrl]);

  const hasCardImage = Boolean(cardImageUrl) && !imgFailed;
  const canOpenViewer = viewerScreenshots.length > 0;

  const handleOpenViewer = () => {
    if (!canOpenViewer) return;
    setViewerIndex(0);
  };

  return (
    <>
      {/* Thin 1px indigo frame as a real padded wrapper (physical padding
          cannot be clipped away like background-clip could). Kept at low
          alpha so the card reads clean and professional against the light
          canvas instead of shouting. Hover lift is deliberately gentle:
          a slow, even ease (no fast-start snap) over 4px, and the deeper
          hover shadow lives on an opacity-faded layer below so the browser
          never repaints a large blur mid-animation — that repaint plus the
          old easeOutQuint curve was the visible jhatka. */}
      <div
        className={`group relative flex h-full rounded-[25px] p-px bg-[linear-gradient(160deg,rgba(108,96,235,0.42)_0%,rgba(81,70,214,0.18)_45%,rgba(139,92,246,0.3)_100%)] shadow-[0_14px_34px_-18px_rgba(81,70,214,0.28),0_4px_14px_-8px_rgba(23,26,36,0.14)] ${
          prefersReduced
            ? ''
            : 'transition-transform duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-1'
        }`}
      >
      {/* Hover shadow layer: only its opacity animates (compositor-only). */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[25px] shadow-[0_26px_50px_-20px_rgba(81,70,214,0.38),0_10px_24px_-12px_rgba(23,26,36,0.2)] opacity-0 ${
          prefersReduced
            ? ''
            : 'transition-opacity duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:opacity-100'
        }`}
      />
      <article className="relative isolate flex flex-1 flex-col rounded-[24px] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7F8FD_100%)] overflow-hidden text-left">
        {/* Inset Landscape Hero Photo — Clicking Opens Play Store Viewer directly */}
        <div className="px-3 pt-3 shrink-0">
        <button
          type="button"
          onClick={handleOpenViewer}
          disabled={!canOpenViewer}
          aria-label={
            canOpenViewer
              ? `View screenshots for ${project.title}`
              : `${project.title} preview`
          }
          className={`relative block w-full aspect-[16/9] overflow-hidden rounded-[18px] bg-[#DDE3EE] shadow-[0_10px_24px_-12px_rgba(23,26,36,0.4)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5146D6] ${
            canOpenViewer ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          {/* No hover zoom on the banner: scaling cropped the demo's own
              side text. The card lift alone carries the hover motion. */}
          <div className="w-full h-full">
            {hasCardImage ? (
              <FadeImage
                src={cardImageUrl!}
                alt={project.imageAlt || project.title}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={eager ? 'high' : undefined}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top block rounded-[18px]"
              />
            ) : (
              <TypographicProjectCover
                title={project.title}
                sector={project.sector}
                accentTheme={project.accentTheme}
              />
            )}
          </div>

          {/* Hairline inset frame so light banners never melt into the card */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[18px] shadow-[inset_0_0_0_1px_rgba(23,26,36,0.14),inset_0_-18px_28px_-18px_rgba(23,26,36,0.28)]"
          />

          {canOpenViewer && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#0B1120]/78 text-white flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)] opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 ${
                prefersReduced
                  ? ''
                  : 'transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]'
              }`}
            >
              <Expand className="w-4 h-4" strokeWidth={2} />
            </span>
          )}
        </button>
        </div>

        {/* Clean Card Details Body */}
        <div className="flex flex-col flex-1 justify-between px-5 pb-5 pt-4 sm:px-6 sm:pb-6 gap-5 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4F5869] min-w-0">
              <span className="truncate">{project.sector}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap shrink-0">{safeStatus}</span>
            </div>

            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="block w-full text-left rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5146D6]"
            >
              <h3 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] leading-[1.22] text-[#171A24] hover:text-[#3730A3] transition-colors">
                {project.title}
              </h3>
            </button>

            {project.summary && (
              <p className="text-[14.5px] text-[#4B5565] leading-relaxed line-clamp-2">
                {project.summary}
              </p>
            )}
          </div>

          {/* Two Side-by-Side Actions: View Details (opens in-page modal) + Live Site (new tab if valid URL) */}
          <div
            className={`mt-auto pt-4 border-t border-[#5146D6]/[0.16] grid gap-2.5 ${
              liveUrl ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="min-h-[44px] px-4 py-2.5 rounded-full bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white text-[13.5px] sm:text-[14px] font-semibold inline-flex items-center justify-center transition-[transform,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.97] hover:shadow-[0_10px_20px_-8px_rgba(81,70,214,0.38)] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5146D6]"
            >
              View Details
            </button>

            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/live min-h-[44px] px-4 py-2.5 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#5146D6]/25 text-[#312E81] text-[13.5px] sm:text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 transition-[transform,background-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.97] hover:shadow-[0_10px_20px_-8px_rgba(79,70,229,0.28)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5146D6]"
              >
                <span>Live Site</span>
                <ArrowUpRight
                  className="w-4 h-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5"
                  strokeWidth={2}
                />
              </a>
            )}
          </div>
        </div>
      </article>
      </div>

      {/* Play Store Viewer when clicking the card photo */}
      <ScreenshotLightbox
        screenshots={viewerScreenshots}
        activeIndex={viewerIndex}
        projectTitle={project.title}
        onChangeIndex={setViewerIndex}
        onClose={() => setViewerIndex(null)}
      />

      {/* In-Page Details Card Modal when clicking View Details or title */}
      <ProjectDetailsModal
        project={project}
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
      />
    </>
  );
}
