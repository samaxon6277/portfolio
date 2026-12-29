'use client';

import { useEffect, useState } from 'react';
import { Expand, Globe } from 'lucide-react';
import { ProjectScreenshotItem, ShowcaseProject } from '../data/projects';

const THEME_STYLES: Record<
  ShowcaseProject['accentTheme'],
  {
    bg: string;
    orb: string;
    accent: string;
    accentSoft: string;
    bar: string;
    text: string;
    muted: string;
    border: string;
  }
> = {
  indigo: {
    bg: 'linear-gradient(145deg, #EEF2FF 0%, #E0E7FF 48%, #F8FAFC 100%)',
    orb: 'radial-gradient(circle, rgba(99,85,232,0.28) 0%, rgba(99,85,232,0) 70%)',
    accent: '#4F46E5',
    accentSoft: '#E0E7FF',
    bar: '#6366F1',
    text: '#1E1B4B',
    muted: '#4B5578',
    border: 'rgba(79,70,229,0.14)',
  },
  sky: {
    bg: 'linear-gradient(145deg, #ECFEFF 0%, #E0F2FE 48%, #F8FAFC 100%)',
    orb: 'radial-gradient(circle, rgba(2,132,199,0.26) 0%, rgba(2,132,199,0) 70%)',
    accent: '#0369A1',
    accentSoft: '#BAE6FD',
    bar: '#0EA5E9',
    text: '#0C254A',
    muted: '#3B5C78',
    border: 'rgba(2,132,199,0.14)',
  },
  mint: {
    bg: 'linear-gradient(145deg, #ECFDF5 0%, #D1FAE5 50%, #F8FAFC 100%)',
    orb: 'radial-gradient(circle, rgba(13,138,101,0.26) 0%, rgba(13,138,101,0) 70%)',
    accent: '#047857',
    accentSoft: '#A7F3D0',
    bar: '#10B981',
    text: '#06372C',
    muted: '#356054',
    border: 'rgba(5,150,105,0.14)',
  },
  amber: {
    bg: 'linear-gradient(145deg, #FFFBEB 0%, #FEF3C7 48%, #F8FAFC 100%)',
    orb: 'radial-gradient(circle, rgba(217,119,6,0.24) 0%, rgba(217,119,6,0) 70%)',
    accent: '#B45309',
    accentSoft: '#FDE68A',
    bar: '#F59E0B',
    text: '#451A03',
    muted: '#78502C',
    border: 'rgba(217,119,6,0.16)',
  },
};

export function TypographicProjectCover({
  title,
  sector,
  accentTheme,
  large = false,
}: {
  title: string;
  sector: string;
  accentTheme: ShowcaseProject['accentTheme'];
  large?: boolean;
}) {
  const palette = THEME_STYLES[accentTheme] || THEME_STYLES.indigo;

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-5 sm:p-7 text-left overflow-hidden select-none"
      style={{ background: palette.bg }}
    >
      {/* Subtle architectural hairline grid */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.42]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`sx-light-grid-${accentTheme}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke={palette.border} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#sx-light-grid-${accentTheme})`} />
      </svg>

      {/* Soft ambient accent orb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full"
        style={{ background: palette.orb }}
      />

      {/* Top sector label */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span
          className="text-[12px] sm:text-[12.5px] font-semibold truncate"
          style={{ color: palette.accent }}
        >
          {sector}
        </span>
        <span
          aria-hidden="true"
          className="w-8 h-1.5 rounded-full shrink-0"
          style={{ background: palette.bar, opacity: 0.7 }}
        />
      </div>

      {/* Elevated Soft-3D Mini Interface Card Preview */}
      <div
        aria-hidden="true"
        className="relative z-10 mt-auto rounded-2xl bg-white/92 backdrop-blur-sm border border-white p-4 sm:p-5 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.14),0_2px_6px_-2px_rgba(15,23,42,0.06)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.06]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
          </div>
          <div className="h-2 w-20 rounded-full" style={{ background: palette.accentSoft }} />
        </div>

        <div className="space-y-1.5">
          <div
            className={`font-display font-bold tracking-[-0.025em] leading-[1.12] [text-wrap:balance] ${
              large ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-[19px] sm:text-[22px]'
            }`}
            style={{ color: palette.text }}
          >
            {title}
          </div>
          <div className="flex items-center gap-2 pt-1.5">
            <span className="h-2 rounded-full w-24" style={{ background: palette.bar, opacity: 0.85 }} />
            <span className="h-2 rounded-full w-14 bg-slate-200" />
            <span className="h-2 rounded-full w-9 bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface DeviceScreenshotFrameProps {
  screenshot: ProjectScreenshotItem;
  projectTitle: string;
  sector: string;
  domainLabel?: string;
  accentTheme: ShowcaseProject['accentTheme'];
  index: number;
  total: number;
  eager?: boolean;
  onOpenLightbox: () => void;
}

export default function DeviceScreenshotFrame({
  screenshot,
  projectTitle,
  sector,
  domainLabel,
  accentTheme,
  index,
  total,
  eager = false,
  onOpenLightbox,
}: DeviceScreenshotFrameProps) {
  const [autoPortrait, setAutoPortrait] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
    setAutoPortrait(false);
  }, [screenshot.url]);

  const isMobileFrame =
    screenshot.device === 'mobile'
      ? true
      : screenshot.device === 'desktop'
      ? false
      : autoPortrait;

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setAutoPortrait(naturalHeight > naturalWidth * 1.05);
    }
  };

  const formattedNum = String(index + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <figure className="space-y-4">
      {isMobileFrame ? (
        /* Realistic Sleek Phone Frame */
        <div className="flex justify-center py-4 sm:py-6 px-4 rounded-[26px] bg-[#E6E9F0] border border-slate-900/[0.06]">
          <button
            type="button"
            onClick={onOpenLightbox}
            aria-label={`Open ${screenshot.caption || projectTitle} in fullscreen`}
            className="group relative w-full max-w-[330px] rounded-[42px] bg-[#131620] p-[11px] shadow-[0_30px_60px_-20px_rgba(15,23,42,0.42),0_0_0_1px_rgba(255,255,255,0.08)_inset] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5146D6]"
          >
            {/* Dynamic Island / Speaker */}
            <div className="flex justify-center pt-1.5 pb-2" aria-hidden="true">
              <div className="w-24 h-[18px] rounded-full bg-black/90 flex items-center justify-end pr-2">
                <span className="w-2 h-2 rounded-full bg-[#1F2A44]" />
              </div>
            </div>

            {/* Screen */}
            <div className="relative rounded-[30px] overflow-hidden bg-white aspect-[9/19.2]">
              {!imgFailed ? (
                <img
                  src={screenshot.url}
                  alt={screenshot.caption || `${projectTitle} mobile screen ${index + 1}`}
                  loading={eager ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onLoad={handleLoad}
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              ) : (
                <TypographicProjectCover
                  title={screenshot.caption || projectTitle}
                  sector={sector}
                  accentTheme={accentTheme}
                />
              )}

              {/* Subtle Expand Hint */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#131620]/75 text-white flex items-center justify-center opacity-85 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-sm"
              >
                <Expand className="w-4 h-4" strokeWidth={1.9} />
              </span>
            </div>

            {/* Home Indicator */}
            <div className="flex justify-center pt-2.5 pb-0.5" aria-hidden="true">
              <div className="w-28 h-1 rounded-full bg-white/30" />
            </div>
          </button>
        </div>
      ) : (
        /* Realistic Browser / Laptop Frame */
        <div className="space-y-0">
          <button
            type="button"
            onClick={onOpenLightbox}
            aria-label={`Open ${screenshot.caption || projectTitle} in fullscreen`}
            className="group relative block w-full rounded-[20px] sm:rounded-[24px] bg-[#161923] p-2 sm:p-3 pb-2.5 sm:pb-3 shadow-[0_28px_60px_-22px_rgba(15,23,42,0.38)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5146D6]"
          >
            <div className="rounded-[12px] sm:rounded-[15px] overflow-hidden bg-white">
              {/* Clean Browser Chrome Bar */}
              <div className="px-3.5 py-2.5 bg-[#F4F6FA] border-b border-slate-900/[0.07] flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>

                <div className="flex-1 min-w-0 max-w-md px-3 py-1 rounded-md bg-white border border-slate-900/[0.06] text-[12px] font-medium text-[#596273] flex items-center justify-center gap-1.5">
                  <Globe className="w-3 h-3 shrink-0" strokeWidth={1.8} />
                  <span className="truncate">{domainLabel || sector}</span>
                </div>

                <span
                  aria-hidden="true"
                  className="text-[#596273] group-hover:text-[#171A24] transition-colors shrink-0 flex items-center gap-1 text-[12px] font-medium"
                >
                  <Expand className="w-3.5 h-3.5" strokeWidth={1.85} />
                  <span className="hidden sm:inline">Expand</span>
                </span>
              </div>

              {/* Screenshot Canvas — zero awkward cropping */}
              <div className="relative w-full bg-[#F1F3F7] aspect-[16/10] overflow-hidden">
                {!imgFailed ? (
                  <img
                    src={screenshot.url}
                    alt={screenshot.caption || `${projectTitle} desktop screen ${index + 1}`}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onLoad={handleLoad}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                  />
                ) : (
                  <TypographicProjectCover
                    title={screenshot.caption || projectTitle}
                    sector={sector}
                    accentTheme={accentTheme}
                    large
                  />
                )}
              </div>
            </div>
          </button>

          {/* Subtle Laptop Base Lip */}
          <div className="mx-auto w-[88%] h-2 sm:h-2.5 rounded-b-xl bg-gradient-to-b from-[#CBD2DE] to-[#E2E6EF] shadow-[0_6px_14px_-4px_rgba(15,23,42,0.18)]" aria-hidden="true" />
        </div>
      )}

      {/* Clean Unboxed Caption Metadata */}
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 px-1 text-[13px]">
        <span className="font-medium text-[#171A24]">
          {screenshot.caption || `${projectTitle} — Screen ${formattedNum}`}
        </span>
        <span className="text-[#596273] tabular-nums whitespace-nowrap">
          {formattedNum} / {formattedTotal}
          <span aria-hidden="true"> · </span>
          {isMobileFrame ? 'Mobile' : 'Desktop'}
        </span>
      </figcaption>
    </figure>
  );
}
