import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import SlidingPillTrack from '../components/ui/SlidingPillTrack';
import ScrollReveal from '../components/ui/ScrollReveal';
import { StaggerContainer, StaggerItem } from '../components/ui/StaggerContainer';
import { ShowcaseCategory, ShowcaseProject } from '../data/projects';
import { useLiveShowcaseProjects } from '../utils/useLiveSiteData';
import { ProjectMockupFrame, ProjectPreviewModal } from '../components/ProjectMockupPreview';
import PageHeroBanner from '../components/ui/PageHeroBanner';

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

  const liveProjects = useLiveShowcaseProjects();

  const visibleProjects =
    activeFilter === 'all'
      ? liveProjects
      : liveProjects.filter((project) => project.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pb-8 sm:pb-10 overflow-x-clip" id="work-page">
      <SEO
        title="Work & Live Demos | SamaXon Digital Solutions"
        description="Explore interactive live demos and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon."
        canonicalPath="/projects"
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-6">
        <div className="space-y-3 max-w-2xl">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
            Work &amp; Showcase
          </span>
          <h1 className="text-[32px] sm:text-[44px] font-bold text-white leading-[1.12]">
            Live demos &amp; concept builds.
          </h1>
          <p className="text-[15.5px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed">
            Honest examples of the interfaces, booking flows, and automation systems we build. Every client project starts with a custom clickable staging demo delivered in 48 hours.
          </p>
        </div>

        {/* High-Contrast Sliding Filter Pills */}
        <SlidingPillTrack
          items={FILTERS}
          activeId={activeFilter}
          onChange={setActiveFilter}
          ariaLabel="Filter projects by category"
          insetY={5}
          trackClassName="inline-flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-white/[0.10] border border-white/[0.14] overflow-x-auto scrollbar-none max-w-full"
          pillClassName="rounded-full bg-white shadow-[0_6px_16px_-4px_rgba(3,9,24,0.35)]"
          buttonClassName="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[13.5px] font-semibold"
          activeButtonClassName="text-[#0B1736] font-bold"
          inactiveButtonClassName="text-[#D6E3FF] hover:text-white"
        />
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-12">

        {/* Showcase Cards Grid */}
        <section aria-label="Project showcase grid">
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {visibleProjects.map((project) => (
              <StaggerItem key={project.id} className="h-full">
                <article className="group bento-surface soft-card-hover p-5 sm:p-6 flex flex-col justify-between gap-6 text-left h-full">
                  <div className="space-y-5">
                    <ProjectMockupFrame project={project} />

                    <div className="space-y-2.5 px-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#596273]">
                        <span className="font-semibold text-[#171A24]">
                          {project.statusLabel}
                        </span>
                        <span className="font-medium">{project.sector}</span>
                      </div>

                      <h2 className="text-[21px] font-semibold text-[#171A24] leading-snug">
                        {project.title}
                      </h2>

                      <p className="text-[14.5px] text-[#4B5565] leading-relaxed">
                        {project.summary}
                      </p>

                      <ul className="space-y-1.5 pt-1">
                        {project.highlights.slice(0, 2).map((point) => (
                          <li key={point} className="flex items-start gap-2 text-[13.5px] text-[#171A24]">
                            <CheckCircle2 className="w-4 h-4 text-[#0D8A65] shrink-0 mt-0.5" strokeWidth={1.9} />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-auto px-1 pt-4 border-t border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#596273]">
                      {project.techStack.map((tech, idx) => (
                        <span key={tech} className="inline-flex items-center gap-2.5">
                          <span>{tech}</span>
                          {idx < project.techStack.length - 1 && <span aria-hidden="true">·</span>}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="soft-pill min-h-[42px] px-4 py-2 text-[13.5px] text-[#171A24] cursor-pointer whitespace-nowrap"
                    >
                      <span>Inspect Concept</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={2} />
                    </button>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* Bottom Custom Demo CTA */}
        <ScrollReveal>
          <section className="soft-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-[22px] sm:text-[26px] font-bold text-[#171A24]">
                Want to see a custom demo tailored to your own business?
              </h2>
              <p className="text-[15px] text-[#4B5565]">
                Share a quick brief and we will send you a private, clickable preview built around your brand within 48 hours.
              </p>
            </div>
            <Link to="/contact" className="soft-cta-dark min-h-[48px] px-6 py-3 text-[14.5px] shrink-0 self-start md:self-center whitespace-nowrap">
              <span>Request Free 48h Demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
            </Link>
          </section>
        </ScrollReveal>
      </div>

      <ProjectPreviewModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
