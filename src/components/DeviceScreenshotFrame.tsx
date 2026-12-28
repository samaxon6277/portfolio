import { useState } from 'react';
import { Expand, Globe } from 'lucide-react';
import { ProjectScreenshotItem, ShowcaseProject } from '../data/projects';

const THEME_GRADIENTS: Record<ShowcaseProject['accentTheme'], string> = {
  indigo: 'linear-gradient(145deg, #1E1B4B 0%, #3730A3 52%, #0F172A 100%)',
  sky: 'linear-gradient(145deg, #0C254A 0%, #0369A1 54%, #081A33 100%)',
  mint: 'linear-gradient(145deg, #06372C 0%, #0D8A65 54%, #041F1A 100%)',
  amber: 'linear-gradient(145deg, #3B1F06 0%, #B45309 54%, #1C130B 100%)',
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
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 text-left text-white overflow-hidden select-none"
      style={{ background: THEME_GRADIENTS[accentTheme] }}
    >
      {/* Subtle architectural hairline grid */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.14]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`sx-grid-${accentTheme}`} width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="white" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#sx-grid-${accentTheme})`} />
      </svg>

      {/* Subtle diagonal sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 text-[12px] sm:text-[13px] font-medium text-white/80">
        {sector}
      </div>

      <div className="relative z-10 space-y-2 max-w-xl">
        <div
          className={`font-display font-bold tracking-[-0.03em] leading-[1.06] text-white [text-wrap:balance] ${
            large ? 'text-2xl sm:text-4xl lg:text-5xl' : 'text-2xl sm:text-[28px]'
          }`}
        >
          {title}
        </div>
      </div>

      <div className="relative z-10 h-px w-16 bg-white/35" aria-hidden="true" />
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

              {/* Subtle Expand Hint on Hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#131620]/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-sm"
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
