import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import SlidingPillTrack from '../components/ui/SlidingPillTrack';
import ScrollReveal from '../components/ui/ScrollReveal';
import { StaggerContainer, StaggerItem } from '../components/ui/StaggerContainer';
import { ShowcaseCategory } from '../data/projects';
import { useLiveShowcaseProjects } from '../utils/useLiveSiteData';
import PortfolioCard from '../components/PortfolioCard';
import PageHeroBanner from '../components/ui/PageHeroBanner';

type FilterTab = 'all' | ShowcaseCategory;

const BASE_FILTERS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'websites', label: 'Websites' },
  { id: 'web-apps', label: 'Web Apps' },
  { id: 'concept-demos', label: 'Concept Builds' },
];

function matchesFilter(project: { category: ShowcaseCategory; statusLabel?: string }, filter: FilterTab): boolean {
  if (filter === 'all') return true;
  if (filter === 'concept-demos') {
    return (
      project.category === 'concept-demos' ||
      (project.statusLabel || '').toLowerCase() === 'concept build'
    );
  }
  return project.category === filter;
}

export default function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const liveProjects = useLiveShowcaseProjects();

  const filtersWithCounts = BASE_FILTERS.map((f) => ({
    id: f.id,
    label: f.label,
    badge: (
      <span
        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full leading-none tabular-nums ${
          activeFilter === f.id
            ? 'bg-[#0B1736]/10 text-[#0B1736] font-bold'
            : 'bg-white/15 text-blue-100'
        }`}
      >
        {liveProjects.filter((p) => matchesFilter(p, f.id)).length}
      </span>
    ),
  }));

  const visibleProjects = liveProjects.filter((project) => matchesFilter(project, activeFilter));

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pb-12 sm:pb-16 overflow-x-clip" id="work-page">
      <SEO
        title="Work & Live Demos | SamaXon Digital Solutions"
        description="Explore interactive live demos, client deployments, and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon."
        canonicalPath="/projects"
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-6">
        <div className="space-y-3 max-w-2xl">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
            Work &amp; Showcase
          </span>
          <h1 className="text-[32px] sm:text-[44px] font-bold text-white leading-[1.12] [text-wrap:balance]">
            Live demos &amp; concept builds.
          </h1>
          <p className="text-[15.5px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed">
            Explore full-screen case studies, mobile and desktop views, and live demos. Every client project starts with a custom clickable demo delivered in 48 hours.
          </p>
        </div>

        {/* Interactive Category Filter Control */}
        <SlidingPillTrack
          items={filtersWithCounts}
          activeId={activeFilter}
          onChange={setActiveFilter}
          ariaLabel="Filter projects by category"
          insetY={5}
          trackClassName="inline-flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-white/[0.10] border border-white/[0.14] overflow-x-auto scrollbar-none max-w-full"
          pillClassName="rounded-full bg-white shadow-[0_6px_16px_-4px_rgba(3,9,24,0.35)]"
          buttonClassName="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap shrink-0"
          activeButtonClassName="text-[#0B1736] font-bold"
          inactiveButtonClassName="text-[#D6E3FF] hover:text-white"
        />
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-14">
        {/* Single Unified Showcase Grid — each project appears strictly once */}
        <section aria-label="Project showcase grid">
          {visibleProjects.length === 0 ? (
            <div className="bento-surface p-10 text-center space-y-3">
              <h2 className="text-xl font-bold text-[#171A24]">
                No projects in this category yet
              </h2>
              <p className="text-[14.5px] text-[#4B5565]">
                Switch back to All to inspect every published project and case study.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="soft-pill min-h-[44px] px-5 py-2.5 text-[13.5px] cursor-pointer"
                >
                  Show All Projects
                </button>
              </div>
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-8 items-stretch">
              {visibleProjects.map((project, index) => (
                <StaggerItem key={project.id} className="h-full">
                  <PortfolioCard project={project} eager={index < 2} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </section>

        {/* Bottom Custom Demo CTA */}
        <ScrollReveal>
          <section className="soft-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-[22px] sm:text-[26px] font-bold text-[#171A24] [text-wrap:balance]">
                Want to see a custom demo tailored to your own business?
              </h2>
              <p className="text-[15px] text-[#4B5565]">
                Share a quick brief and we will send you a private, clickable preview built around your brand within 48 hours.
              </p>
            </div>
            <Link
              to="/contact"
              className="soft-cta-dark min-h-[48px] px-6 py-3 text-[14.5px] shrink-0 self-start md:self-center whitespace-nowrap"
            >
              <span>Request Free 48h Demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
            </Link>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
