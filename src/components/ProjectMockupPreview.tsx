import { ArrowUpRight, Globe, Layers, CheckCircle2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ShowcaseProject } from '../data/projects';
import { useScrollLock } from '../utils/useScrollLock';

const ACCENT_MAP: Record<ShowcaseProject['accentTheme'], { gradient: string; softBg: string; text: string }> = {
  indigo: {
    gradient: 'linear-gradient(145deg, #6B8BFF 0%, #5B7CFA 100%)',
    softBg: 'rgba(91, 124, 250, 0.10)',
    text: '#4B6BEB'
  },
  sky: {
    gradient: 'linear-gradient(145deg, #5DC9F5 0%, #38BDF8 100%)',
    softBg: 'rgba(56, 189, 248, 0.12)',
    text: '#0284C7'
  },
  mint: {
    gradient: 'linear-gradient(145deg, #47D7AA 0%, #27C393 100%)',
    softBg: 'rgba(39, 195, 147, 0.12)',
    text: '#0F9D73'
  },
  amber: {
    gradient: 'linear-gradient(145deg, #FBBF24 0%, #F59E0B 100%)',
    softBg: 'rgba(245, 158, 11, 0.12)',
    text: '#B45309'
  }
};

export function ProjectMockupFrame({ project }: { project: ShowcaseProject }) {
  const accent = ACCENT_MAP[project.accentTheme];

  return (
    <div className="rounded-[18px] bg-[#EEF0F4] p-3.5 border border-slate-900/[0.06] shadow-[inset_0_2px_5px_rgba(15,23,42,0.06)]">
      {/* Mini Browser Window Chrome */}
      <div className="bg-white rounded-[14px] border border-slate-900/[0.06] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="px-3.5 py-2.5 bg-[#F6F7FA] border-b border-slate-900/[0.06] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
          </div>
          <div className="px-2.5 py-0.5 rounded-full bg-white border border-slate-900/[0.06] text-[10.5px] font-medium text-[#5A6475] flex items-center gap-1 truncate max-w-[180px]">
            <Globe className="w-2.5 h-2.5 shrink-0 text-[#8E98A8]" strokeWidth={1.75} />
            <span className="truncate">{project.mockup.domain}</span>
          </div>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
            style={{ background: accent.softBg, color: accent.text }}
          >
            {project.mockup.primaryBadge}
          </span>
        </div>

        {/* Simulated UI Viewport */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-1.5">
            <div className="text-[14px] sm:text-[15px] font-semibold text-[#161922] leading-snug tracking-[-0.015em]">
              {project.mockup.heroHeading}
            </div>
            <div className="text-[12px] text-[#5A6475] leading-relaxed">
              {project.mockup.heroSub}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {project.mockup.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl bg-[#F6F7FA] border border-slate-900/[0.05] px-2.5 py-2 text-left"
              >
                <div className="text-[10px] text-[#8E98A8] truncate">{metric.label}</div>
                <div className="text-[12px] font-semibold text-[#161922] mt-0.5 truncate">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white"
              style={{ background: accent.gradient }}
            >
              {project.mockup.ctaLabel}
            </span>
            <span className="text-[11px] font-medium text-[#8E98A8] flex items-center gap-1">
              <Layers className="w-3 h-3" strokeWidth={1.75} />
              Custom UI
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

  if (!project) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-[#161922]/35 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 touch-none max-w-[100vw] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-preview-title"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        className="bento-surface max-w-2xl w-full max-w-[calc(100vw-24px)] p-5 sm:p-8 space-y-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#161922]">
                {project.statusLabel}
              </span>
              <span className="text-xs font-medium text-[#8E98A8]">{project.sector}</span>
            </div>
            <h2 id="project-preview-title" className="text-2xl font-bold text-[#161922]">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="soft-pill w-9 h-9 p-0 shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <ProjectMockupFrame project={project} />

        <div className="space-y-3">
          <p className="text-[15px] text-[#5A6475] leading-relaxed">{project.summary}</p>
          <div className="soft-card p-5 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#8E98A8]">
              Architecture Highlights
            </div>
            <ul className="space-y-2">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#161922]">
                  <CheckCircle2 className="w-4 h-4 text-[#27C393] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900/[0.06]">
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span key={tech} className="soft-pill-inset px-3 py-1 text-[12px] text-[#5A6475]">
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/contact?project=${encodeURIComponent(project.title)}`}
              className="soft-cta-indigo px-5 py-2.5 text-[13.5px]"
              onClick={onClose}
            >
              <span>Request Similar 48h Demo</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
