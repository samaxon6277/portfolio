import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { ShowcaseProject, getProjectScreenshots, getValidLiveUrl } from '../data/projects';
import { TypographicProjectCover } from './DeviceScreenshotFrame';
import { usePrefersReducedMotion } from '../utils/motion';

interface PortfolioCardProps {
  project: ShowcaseProject;
  eager?: boolean;
}

export default function PortfolioCard({ project, eager = false }: PortfolioCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const screenshots = getProjectScreenshots(project);
  const primaryShot = screenshots[0];
  const secondaryShot = screenshots[1];
  const hasMultipleShots = screenshots.length > 1;
  const liveUrl = getValidLiveUrl(project.liveUrl);

  const [hovered, setHovered] = useState(false);
  const [tapShowSecond, setTapShowSecond] = useState(false);
  const [primaryFailed, setPrimaryFailed] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);
  const [primaryPortrait, setPrimaryPortrait] = useState(false);
  const [secondaryPortrait, setSecondaryPortrait] = useState(false);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setPrimaryFailed(false);
    setSecondaryFailed(false);
  }, [primaryShot?.url, secondaryShot?.url]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const showSecond = hasMultipleShots && !secondaryFailed && (hovered || tapShowSecond);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || !cardRef.current) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      setTilt({
        rx: Number((-py * 4.5).toFixed(2)),
        ry: Number((px * 5.2).toFixed(2)),
      });
    });
  };

  const handleMouseEnter = () => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      setHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    setTilt({ rx: 0, ry: 0 });
  };

  const handleToggleSecondShot = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setTapShowSecond((prev) => !prev);
  };

  const caseStudyPath = `/projects/${encodeURIComponent(project.id)}`;
  const hasPrimaryImage = Boolean(primaryShot?.url) && !primaryFailed;

  const isShotPortrait = (shot: { device?: string } | undefined, detected: boolean) =>
    shot?.device === 'mobile' ? true : shot?.device === 'desktop' ? false : detected;

  const cardTransform =
    prefersReduced || (tilt.rx === 0 && tilt.ry === 0)
      ? 'perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)'
      : `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(0, -4px, 0)`;

  return (
    <article
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: cardTransform }}
      className="group relative flex flex-col h-full rounded-[24px] bg-white border border-slate-900/[0.06] shadow-[0_12px_30px_-14px_rgba(15,23,42,0.12)] hover:shadow-[0_26px_54px_-18px_rgba(15,23,42,0.22)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform overflow-hidden text-left"
    >
      {/* Full-Width Fixed-Aspect Showcase Image with Smooth Hover Crossfade + Zoom */}
      <Link
        to={caseStudyPath}
        aria-label={`Open ${project.title} case study`}
        className="relative block w-full aspect-[16/10] overflow-hidden bg-[#E9ECF2] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#5146D6]"
      >
        {hasPrimaryImage ? (
          <>
            {/* Primary Screenshot */}
            {isShotPortrait(primaryShot, primaryPortrait) ? (
              <div className="absolute inset-0 bg-[#E6E9F2] flex items-center justify-center p-4">
                <img
                  src={primaryShot.url}
                  alt={primaryShot.caption || project.imageAlt || project.title}
                  loading={eager ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onLoad={(e) => {
                    setPrimaryPortrait(
                      e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05
                    );
                  }}
                  onError={() => setPrimaryFailed(true)}
                  className={`h-full w-auto max-w-full object-contain rounded-xl shadow-[0_12px_28px_-8px_rgba(15,23,42,0.28)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showSecond ? 'opacity-0 scale-[1.03]' : 'opacity-100 group-hover:scale-[1.035]'
                  }`}
                />
              </div>
            ) : (
              <img
                src={primaryShot.url}
                alt={primaryShot.caption || project.imageAlt || project.title}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  setPrimaryPortrait(
                    e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05
                  );
                }}
                onError={() => setPrimaryFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showSecond ? 'opacity-0 scale-[1.05]' : 'opacity-100 group-hover:scale-[1.045]'
                }`}
              />
            )}

            {/* Secondary Screenshot Crossfade Layer */}
            {hasMultipleShots && secondaryShot && !secondaryFailed && (
              isShotPortrait(secondaryShot, secondaryPortrait) ? (
                <div
                  aria-hidden={!showSecond}
                  className={`absolute inset-0 bg-[#E6E9F2] flex items-center justify-center p-4 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showSecond ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <img
                    src={secondaryShot.url}
                    alt={secondaryShot.caption || `${project.title} second preview`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onLoad={(e) => {
                      setSecondaryPortrait(
                        e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05
                      );
                    }}
                    onError={() => setSecondaryFailed(true)}
                    className={`h-full w-auto max-w-full object-contain rounded-xl shadow-[0_12px_28px_-8px_rgba(15,23,42,0.28)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      showSecond ? 'scale-[1.03]' : 'scale-100'
                    }`}
                  />
                </div>
              ) : (
                <img
                  src={secondaryShot.url}
                  alt={secondaryShot.caption || `${project.title} second preview`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  aria-hidden={!showSecond}
                  onLoad={(e) => {
                    setSecondaryPortrait(
                      e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05
                    );
                  }}
                  onError={() => setSecondaryFailed(true)}
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showSecond
                      ? 'opacity-100 scale-[1.04]'
                      : 'opacity-0 scale-100 pointer-events-none'
                  }`}
                />
              )
            )}
          </>
        ) : (
          /* Intentional Editorial Typographic Cover — zero blank blue boxes */
          <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
            <TypographicProjectCover
              title={project.title}
              sector={project.sector}
              accentTheme={project.accentTheme}
            />
          </div>
        )}

        {/* Touch-Friendly Preview Switcher when 2+ Screenshots Exist */}
        {hasMultipleShots && (
          <button
            type="button"
            onClick={handleToggleSecondShot}
            aria-label={showSecond ? 'Show first screenshot' : 'Preview second screenshot'}
            className="absolute bottom-3 right-3 z-10 min-h-[34px] px-3 rounded-full bg-[#111520]/75 hover:bg-[#111520]/90 text-white text-[12px] font-medium backdrop-blur-sm inline-flex items-center gap-1.5 transition-opacity duration-200 cursor-pointer tabular-nums"
          >
            <span>{showSecond ? '2' : '1'} / {screenshots.length}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-80" strokeWidth={2} />
          </button>
        )}
      </Link>

      {/* Clean Editorial Details Body — zero duplicate mockup, zero pill clutter */}
      <div className="flex flex-col flex-1 justify-between p-5 sm:p-6 gap-5 min-w-0">
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#596273] min-w-0">
            <span className="truncate">{project.sector}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap shrink-0">{project.statusLabel}</span>
          </div>

          <Link
            to={caseStudyPath}
            className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5146D6] rounded"
          >
            <h3 className="font-display text-[21px] sm:text-[23px] font-bold tracking-[-0.02em] leading-[1.2] text-[#171A24] group-hover:text-[#3730A3] transition-colors">
              {project.title}
            </h3>
          </Link>

          {project.summary && (
            <p className="text-[14.5px] text-[#4B5565] leading-relaxed line-clamp-1">
              {project.summary}
            </p>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-slate-900/[0.07] flex items-center justify-between gap-3">
          <Link
            to={caseStudyPath}
            className="min-h-[42px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#171A24] hover:text-[#5146D6] transition-colors whitespace-nowrap"
          >
            <span>View Case Study</span>
            <ChevronRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
          </Link>

          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-cta-indigo min-h-[42px] px-4 sm:px-5 py-2 text-[13.5px] whitespace-nowrap shrink-0"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
