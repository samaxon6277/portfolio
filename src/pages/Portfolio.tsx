import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import SlidingPillTrack from '../components/ui/SlidingPillTrack';
import { SHOWCASE_PROJECTS, ShowcaseCategory, ShowcaseProject } from '../data/projects';
import { ProjectMockupFrame, ProjectPreviewModal } from '../components/ProjectMockupPreview';

type FilterTab = 'all' | ShowcaseCategory;

const FILTERS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'websites', label: 'Websites' },
  { id: 'web-apps', label: 'Web Apps' },
  { id: 'concept-demos', label: 'Concept Demos' }
];

export default function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);

  const visibleProjects =
    activeFilter === 'all'
      ? SHOWCASE_PROJECTS
      : SHOWCASE_PROJECTS.filter((project) => project.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pt-24 sm:pt-28 pb-20" id="work-page">
      <SEO
        title="Work & Live Demos | SamaXon Digital Solutions"
        description="Explore interactive live demos and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon."
        canonicalPath="/projects"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Header Bento Block */}
        <section className="bento-surface p-7 sm:p-10 space-y-6 text-left">
          <div className="space-y-3 max-w-2xl">
            <span className="section-eyebrow block">Work &amp; Showcase</span>
            <h1 className="text-[32px] sm:text-[44px] font-bold text-[#161922] leading-[1.12]">
              Live demos &amp; concept builds.
            </h1>
            <p className="text-[15.5px] sm:text-[16.5px] text-[#5A6475] leading-relaxed">
              Honest examples of the interfaces, booking flows, and automation systems we build. Every client project starts with a custom clickable staging demo delivered in 48 hours.
            </p>
          </div>

          {/* Recessed Zero-Glitch Sliding Filter Pills */}
          <SlidingPillTrack
            items={FILTERS}
            activeId={activeFilter}
            onChange={setActiveFilter}
            ariaLabel="Filter projects by category"
            insetY={5}
            trackClassName="inline-flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-[#EAECEF] border border-slate-900/[0.06] shadow-[var(--shadow-inset)] overflow-x-auto scrollbar-none max-w-full"
            pillClassName="rounded-full bg-white shadow-[var(--shadow-pill-raised)] border border-slate-900/[0.05]"
            buttonClassName="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[13.5px] font-semibold"
            activeButtonClassName="text-[#161922] font-bold"
            inactiveButtonClassName="text-[#5A6475] hover:text-[#161922]"
          />
        </section>

        {/* Showcase Cards Grid */}
        <section aria-label="Project showcase grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="bento-surface p-5 sm:p-6 flex flex-col justify-between gap-6 text-left transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-5">
                <ProjectMockupFrame project={project} />

                <div className="space-y-2.5 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#161922]">
                      {project.statusLabel}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#8E98A8]">{project.sector}</span>
                  </div>

                  <h2 className="text-[21px] font-semibold text-[#161922] leading-snug">
                    {project.title}
                  </h2>

                  <p className="text-[14.5px] text-[#5A6475] leading-relaxed">
                    {project.summary}
                  </p>

                  <ul className="space-y-1.5 pt-1">
                    {project.highlights.slice(0, 2).map((point) => (
                      <li key={point} className="flex items-start gap-2 text-[13.5px] text-[#161922]">
                        <CheckCircle2 className="w-4 h-4 text-[#27C393] shrink-0 mt-0.5" strokeWidth={1.75} />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-1 pt-4 border-t border-slate-900/[0.06] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="soft-pill-inset px-2.5 py-1 text-[11.5px] text-[#5A6475]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="soft-pill px-4 py-2 text-[13.5px] text-[#161922]"
                >
                  <span>View Live Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5B7CFA]" strokeWidth={2} />
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Bottom Custom Demo CTA */}
        <section className="soft-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-[#161922]">
              Want to see a custom demo tailored to your own business?
            </h2>
            <p className="text-[15px] text-[#5A6475]">
              Share a quick brief and we will send you a private, clickable preview built around your brand within 48 hours.
            </p>
          </div>
          <Link to="/contact" className="soft-cta-dark px-6 py-3.5 text-[14.5px] shrink-0 self-start md:self-center">
            <span>Request Free 48h Demo</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </section>
      </div>

      <ProjectPreviewModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
