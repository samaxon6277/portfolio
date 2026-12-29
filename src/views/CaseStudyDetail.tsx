'use client';

import React, { useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle, CheckCircle2, TrendingUp, Award, Cpu,
  AlertTriangle, ShieldCheck, ChevronRight
} from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import NotFound from './NotFound';
import { useLiveShowcaseProjects } from '../utils/useLiveSiteData';
import {
  ProjectScreenshotItem,
  ShowcaseProject,
  getProjectCardImage,
  getProjectScreenshots,
  getValidLiveUrl,
  resolveProjectStatusLabel,
} from '../data/projects';
import { TypographicProjectCover } from '../components/DeviceScreenshotFrame';
import PortfolioCard from '../components/PortfolioCard';
import ScreenshotLightbox from '../components/ScreenshotLightbox';
import FadeImage from '../components/FadeImage';
import { usePrefersReducedMotion } from '../utils/motion';

interface CaseStudyDetails {
  id: string;
  clientName: string;
  industry: string;
  title: string;
  metaTitle: string;
  metaDesc: string;
  targetKeywords: string;
  problem: string;
  solution: string;
  techStack: string[];
  results: string[];
  beforeMetrics: string[];
  afterMetrics: string[];
  detailedStory: {
    sectionHeading: string;
    paragraphs: string[];
  }[];
  testimonial: {
    quote: string;
    author: string;
    role: string;
    photoUrl?: string;
  };
  screenshotUrl: string;
}

const DETAILED_CASE_STUDIES: Record<string, CaseStudyDetails> = {
  'case-1': {
    id: 'case-1',
    clientName: 'Event Venue & Banquet Booking Platform (Concept)',
    industry: 'Concept / Reference Architecture — Banquet Hall & Event Spaces',
    title: 'Concept: A Direct Inquiry & Menu Estimator Website for Banquet Venues',
    metaTitle: 'Banquet Hall Website Design Concept | SamaXon',
    metaDesc: 'A concept / reference architecture by SamaXon showing how a banquet venue website can present galleries, menu estimates, date inquiries, and direct WhatsApp lead routing.',
    targetKeywords: 'wedding banquet hall website design Noida, venue booking system India, marriage garden portal development, party lawn cost estimator',
    problem: 'This concept addresses a common scenario: a banquet venue depends on listing directories and static brochures, with no interactive way for families to estimate per-plate menu costs or ask about date availability. Slow, heavy gallery pages and a basic contact form make it hard for visitors to compare packages and send a clear, qualified inquiry.',
    solution: 'The reference design is a fast, mobile-first website with a lazy-loaded photo gallery, an interactive menu cost estimator (menu tiers, live stations, plate counts), a date availability inquiry form, and structured lead routing to WhatsApp, email, or a CRM so the venue team receives the full package breakdown with every inquiry.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'WhatsApp / Telegram Lead Alerts', 'Structured Data (JSON-LD)'],
    beforeMetrics: [
      'Dependence on listing directories for visibility',
      'Static brochures with no menu cost estimation',
      'Heavy gallery pages that load slowly on mobile',
      'Unstructured inquiries with missing event details'
    ],
    afterMetrics: [
      'Direct inquiry flow owned by the venue',
      'Interactive per-plate menu estimator',
      'Optimized, lazy-loaded mobile gallery',
      'Structured inquiry with package breakdown'
    ],
    results: [
      'Concept design for clear, direct inquiry routing',
      'Interactive menu estimation before a venue visit',
      'Date availability inquiry in one structured form',
      'Full source code and domain ownership on handover'
    ],
    detailedStory: [
      {
        sectionHeading: 'The Problem This Concept Addresses',
        paragraphs: [
          'Wedding venues often rely on third-party listing platforms for discovery. Those platforms control the lead relationship and present the venue alongside many competitors, while the venue itself has no direct channel to explain its packages clearly.',
          'In this reference scenario, the venue has a strong physical space but a weak digital presence: slow galleries, no pricing guidance, and a generic contact form. Families cannot estimate costs or check dates, so inquiries arrive incomplete or not at all.'
        ]
      },
      {
        sectionHeading: 'Gallery, Menu Estimator & Package Clarity',
        paragraphs: [
          'The concept pairs a premium, high-contrast visual design with an optimized, lazy-loaded gallery so photos stay sharp without slowing mobile pages.',
          'An interactive plate menu estimator lets hosts choose menu tiers, add live stations, adjust plate counts, and see an instant estimate. Clear package information helps families plan budgets before visiting and helps the venue qualify inquiries.'
        ]
      },
      {
        sectionHeading: 'Date Inquiries & Structured Lead Routing',
        paragraphs: [
          'A date availability inquiry form captures the event date, guest count, and package choices in one structured submission instead of scattered phone calls and chat threads.',
          'Each inquiry can be routed instantly to WhatsApp, email, or a CRM with the full breakdown attached, so the sales team can respond with context instead of asking basic questions again.'
        ]
      },
      {
        sectionHeading: 'Local Search Foundations',
        paragraphs: [
          'The reference build includes semantic page structure, LocalBusiness and FAQ structured data, OpenGraph cards, and a sitemap, giving search engines clear information about the venue, its location, and its services.',
          'This is a concept / reference architecture, not a report of results for a named client. A live build for a real venue would use that venue\u2019s own name, photos, packages, and verified information.'
        ]
      }
    ],
    testimonial: {
      quote: 'This page describes a concept / reference architecture and the design intent behind it. It is not a client testimonial, and no client results are claimed.',
      author: 'SamaXon Digital Solutions',
      role: 'Concept / Reference Architecture',
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg'
  },
  'case-2': {
    id: 'case-2',
    clientName: 'Boutique Resort Direct Booking Showcase (Concept)',
    industry: 'Concept / Reference Architecture — Resorts & Boutique Stays',
    title: 'Concept: A Direct Booking Website for Boutique Resorts & Heritage Stays',
    metaTitle: 'Boutique Resort Website Design Concept | SamaXon',
    metaDesc: 'A concept / reference architecture by SamaXon showing room comparison, seasonal tariff estimation, and direct booking inquiry capture for boutique resorts and heritage stays.',
    targetKeywords: 'boutique resort web design Delhi, luxury hotel booking engine India, heritage hotel portal development, commission-free resort booking',
    problem: 'This concept addresses a common scenario: a boutique resort receives most bookings through online travel agencies, while its own website has slow, uncompressed gallery pages, no room comparison, and no direct booking inquiry flow. Guests who find the property directly still have to book elsewhere.',
    solution: 'The reference design is a mobile-first resort website with optimized imagery, a room category comparison matrix, seasonal tariff estimation, amenity and experience pages, and a direct booking inquiry flow that captures guest details for the property team from the first contact.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Calendar / iCal Sync Options', 'Structured Data (JSON-LD)'],
    beforeMetrics: [
      'Bookings dependent on third-party travel platforms',
      'Slow mobile galleries with uncompressed images',
      'No direct room comparison or tariff guidance',
      'No guest contact details before check-in'
    ],
    afterMetrics: [
      'Direct booking inquiry channel owned by the property',
      'Optimized responsive imagery for mobile networks',
      'Room, amenity, and seasonal tariff comparison',
      'Guest inquiry details captured at first contact'
    ],
    results: [
      'Concept design for direct booking inquiry capture',
      'Clear room and amenity comparison on mobile',
      'Seasonal tariff estimation before inquiry',
      'Full source code and domain ownership on handover'
    ],
    detailedStory: [
      {
        sectionHeading: 'The Problem This Concept Addresses',
        paragraphs: [
          'Boutique resorts and heritage stays are often discovered through large travel platforms, where the property appears as one listing among many and the guest relationship belongs to the platform.',
          'In this reference scenario, the property\u2019s own website does not offer a credible alternative: galleries load slowly, rooms are hard to compare, and there is no direct way to ask about dates and tariffs.'
        ]
      },
      {
        sectionHeading: 'Immersive Presentation, Mobile-First',
        paragraphs: [
          'The concept uses editorial layouts, optimized responsive images, and clear room storytelling so the property\u2019s character comes through on a phone without heavy page weight.',
          'Each room category shows layout, amenities, occupancy, and seasonal tariff guidance side by side, helping guests choose confidently before sending an inquiry.'
        ]
      },
      {
        sectionHeading: 'Direct Inquiry & Calendar Options',
        paragraphs: [
          'A structured booking inquiry captures dates, guests, room preference, and add-on experiences, and routes it to the property team via WhatsApp, email, or a dashboard.',
          'Where a property also lists on external platforms, calendar sync options such as iCal can be scoped during a real build to reduce double-booking risk; the exact setup depends on the property\u2019s existing systems.'
        ]
      },
      {
        sectionHeading: 'Local Search Foundations',
        paragraphs: [
          'The reference build includes LodgingBusiness and FAQ structured data, location information, OpenGraph cards, and a sitemap so search engines can understand the property and its offerings.',
          'This is a concept / reference architecture, not a report of results for a named client. A live build for a real property would use that property\u2019s own name, photos, tariffs, and verified information.'
        ]
      }
    ],
    testimonial: {
      quote: 'This page describes a concept / reference architecture and the design intent behind it. It is not a client testimonial, and no client results are claimed.',
      author: 'SamaXon Digital Solutions',
      role: 'Concept / Reference Architecture',
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg'
  },
  'case-3': {
    id: 'case-3',
    clientName: 'Fitness Studio Slot Scheduler (Concept)',
    industry: 'Concept / Reference Architecture — Fitness & Pilates Studios',
    title: 'Concept: Membership, Trial Pass & Trainer Slot Booking for Fitness Studios',
    metaTitle: 'Gym & Fitness Studio Website Design Concept | SamaXon',
    metaDesc: 'A concept / reference architecture by SamaXon showing membership tiers, trial pass registration, and trainer slot booking for gyms and fitness studios.',
    targetKeywords: 'gym website developer Noida, fitness club website design, pilates studio slot booking, gym membership website Delhi NCR',
    problem: 'This concept addresses a common scenario: a fitness studio manages membership inquiries, trial passes, and trainer slots manually over phone calls and scattered chat threads. Prospects cannot compare membership tiers or request a trial clearly online, and staff spend time coordinating basic scheduling.',
    solution: 'The reference design is a high-contrast, mobile-first studio website with membership tier comparison cards, a trial pass registration form, trainer profiles with slot booking requests, and instant lead notifications to the studio team via WhatsApp, email, or a dashboard.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'WhatsApp / Email Lead Alerts', 'Structured Data (JSON-LD)'],
    beforeMetrics: [
      'Manual trial pass coordination over calls and chats',
      'Membership tiers explained only in person',
      'Trainer slot requests handled by reception',
      'No structured lead capture for follow-up'
    ],
    afterMetrics: [
      'Online trial pass registration form',
      'Clear membership tier comparison cards',
      'Trainer profile and slot request flow',
      'Instant structured lead notifications'
    ],
    results: [
      'Concept design for structured trial registration',
      'Membership tiers compared clearly on mobile',
      'Trainer slot requests in one guided flow',
      'Full source code and domain ownership on handover'
    ],
    detailedStory: [
      {
        sectionHeading: 'The Problem This Concept Addresses',
        paragraphs: [
          'Premium fitness studios sell an experience, but their digital front door is often a static template with no membership clarity, no trial registration, and no way to request a trainer slot.',
          'In this reference scenario, staff coordinate everything manually, prospects drop off before visiting, and lead details are scattered across calls and chat threads with no reliable follow-up list.'
        ]
      },
      {
        sectionHeading: 'Membership Clarity & Trial Pass Registration',
        paragraphs: [
          'The concept presents membership tiers as clear comparison cards — duration, inclusions, and terms — so prospects understand options before they visit.',
          'A short trial pass form captures name, phone, and fitness goal, then routes the lead instantly to the studio team for a prompt, informed follow-up call.'
        ]
      },
      {
        sectionHeading: 'Trainer Profiles & Slot Requests',
        paragraphs: [
          'Trainer profile cards show specialties and certifications, and a guided slot request flow lets members ask for a session time without repeated calls to reception.',
          'Payment or subscription integrations, if a studio wants them, are scoped separately during a real build based on the studio\u2019s payment provider and policies; they are not assumed in this concept.'
        ]
      },
      {
        sectionHeading: 'Local Search Foundations',
        paragraphs: [
          'The reference build includes LocalBusiness structured data, location and hours information, OpenGraph cards, and a sitemap so nearby prospects can find accurate studio details.',
          'This is a concept / reference architecture, not a report of results for a named client. A live build for a real studio would use that studio\u2019s own name, photos, plans, and verified information.'
        ]
      }
    ],
    testimonial: {
      quote: 'This page describes a concept / reference architecture and the design intent behind it. It is not a client testimonial, and no client results are claimed.',
      author: 'SamaXon Digital Solutions',
      role: 'Concept / Reference Architecture',
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg'
  }
};

function DetailsGalleryImage({
  shot,
  index,
  total,
  projectTitle,
  onOpen,
  eager,
  prefersReduced,
}: {
  shot: ProjectScreenshotItem;
  index: number;
  total: number;
  projectTitle: string;
  onOpen: () => void;
  eager: boolean;
  prefersReduced: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [isPortrait, setIsPortrait] = useState(shot.device === 'mobile');

  const resolvedPortrait =
    shot.device === 'mobile' ? true : shot.device === 'desktop' ? false : isPortrait;

  return (
    <figure
      className={`space-y-2.5 flex flex-col ${
        resolvedPortrait ? '' : 'sm:col-span-2 lg:col-span-2'
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open photo ${index + 1} of ${total}: ${shot.caption || projectTitle}`}
        className="group relative block w-full overflow-hidden rounded-2xl bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.18)] border border-slate-900/[0.06] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
      >
        {failed ? (
          <div className="aspect-[16/10] w-full flex flex-col items-center justify-center p-6 text-center bg-[#F6F7FA]">
            <span className="text-sm font-semibold text-[#171A24]">
              {shot.caption || `${projectTitle} — Photo ${index + 1}`}
            </span>
            <span className="text-xs text-[#4F5869] mt-1">
              This image could not be loaded right now.
            </span>
          </div>
        ) : (
          <FadeImage
            src={shot.url}
            alt={shot.caption || `${projectTitle} screenshot ${index + 1}`}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={eager ? 'high' : undefined}
            onLoad={(e) => {
              const { naturalWidth, naturalHeight } = e.currentTarget;
              if (naturalWidth > 0 && naturalHeight > 0) {
                setIsPortrait(naturalHeight > naturalWidth * 1.05);
              }
            }}
            onError={() => setFailed(true)}
            className={`w-full h-auto mx-auto block object-contain object-top ${
              resolvedPortrait ? 'max-h-[720px]' : 'max-h-[680px]'
            } ${prefersReduced ? '' : 'group-hover:scale-[1.015]'}`}
          />
        )}
      </button>

      <figcaption className="flex items-baseline justify-between gap-3 px-1 text-[13px]">
        <span className="text-[#171A24] font-medium min-w-0 truncate">
          {shot.caption || `Screenshot ${index + 1}`}
        </span>
        <span className="text-[#4F5869] tabular-nums shrink-0 whitespace-nowrap">
          {index + 1} / {total}
        </span>
      </figcaption>
    </figure>
  );
}

function LiveProjectDetails({
  project,
  otherProjects,
}: {
  project: ShowcaseProject;
  otherProjects: ShowcaseProject[];
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = usePrefersReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroFailed, setHeroFailed] = useState(false);

  const heroImageUrl = getProjectCardImage(project);
  const screenshots = getProjectScreenshots(project);
  const liveUrl = getValidLiveUrl(project.liveUrl);
  const safeStatus = resolveProjectStatusLabel(project.statusLabel, project.liveUrl);

  // Deduplicate features from admin highlights only (never invent features)
  const features: string[] = [];
  const seenFeature = new Set<string>();
  (project.highlights || []).forEach((item) => {
    const clean = item.replace(/^[-*•]\s*/, '').trim();
    if (!clean) return;
    const key = clean.toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:]+$/, '');
    if (seenFeature.has(key)) return;
    seenFeature.add(key);
    features.push(clean);
  });

  // Show solution story only if non-empty and not an exact duplicate of the highlights list
  const cleanSolution = (project.solution || '').trim();
  const highlightsJoined = (project.highlights || []).join('\n').trim().toLowerCase();
  const hasDistinctSolution =
    Boolean(cleanSolution) &&
    cleanSolution.toLowerCase() !== highlightsJoined &&
    cleanSolution.toLowerCase() !== (project.summary || '').trim().toLowerCase();

  const hasPageCount =
    typeof project.pageCount === 'number' &&
    Number.isFinite(project.pageCount) &&
    project.pageCount > 0;

  const facts: { label: string; value: string }[] = [];
  if (screenshots.length > 0) {
    facts.push({
      label: screenshots.length === 1 ? 'Screenshot' : 'Screenshots',
      value: String(screenshots.length),
    });
  }
  if (features.length > 0) {
    facts.push({
      label: features.length === 1 ? 'Feature' : 'Features',
      value: String(features.length),
    });
  }
  if (hasPageCount) {
    facts.push({
      label: project.pageCount === 1 ? 'Page' : 'Pages',
      value: String(project.pageCount),
    });
  }

  const handleBackToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const state = location.state as { fromProjects?: boolean } | null;
    if (state?.fromProjects && window.history.length > 1) {
      e.preventDefault();
      navigate(-1);
    }
  };

  return (
    <div
      className="pb-20 min-h-screen text-[#171A24] bg-[#EEF0F4] text-left overflow-x-clip"
      id={`project-detail-${project.id}`}
    >
      <SEO
        title={`${project.title} | SamaXon Digital Solutions`}
        description={project.summary || `${project.title} built by SamaXon Digital Solutions.`}
        canonicalPath={`/projects/${encodeURIComponent(project.id)}`}
      />

      {/* Deep-Blue Hero Banner with data-dark-hero so Navbar links stay crisp & readable at top (Navbar.tsx untouched) */}
      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-6">
        <div>
          <Link
            to="/projects"
            onClick={handleBackToProjects}
            className="min-h-[44px] px-4 py-2 rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.18] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft className="w-4 h-4 shrink-0 text-[#C7D7FF]" strokeWidth={2} />
            <span>Back to Projects</span>
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-[#C7D7FF]">
              <span>{project.sector}</span>
              <span aria-hidden="true">·</span>
              <span>{safeStatus}</span>
            </div>

            <h1 className="font-display text-[30px] sm:text-[42px] lg:text-[46px] font-bold text-white leading-[1.12] tracking-[-0.025em] [text-wrap:balance]">
              {project.title}
            </h1>

            {project.summary && (
              <p className="text-[16px] sm:text-[17px] text-[#DCE6FF] leading-relaxed max-w-2xl">
                {project.summary}
              </p>
            )}
          </div>

          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-[#F1F5FF] text-[#0B1736] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 self-start lg:self-end whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Live Site</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2.2} />
            </a>
          )}
        </div>

        {facts.length > 0 && (
          <dl className="pt-5 border-t border-white/[0.14] flex flex-wrap gap-x-10 gap-y-4">
            {facts.map((fact) => (
              <div key={fact.label} className="space-y-0.5">
                <dd className="font-display text-[26px] sm:text-[30px] font-bold text-white leading-none tabular-nums">
                  {fact.value}
                </dd>
                <dt className="text-[13px] font-medium text-[#C7D7FF]">
                  {fact.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-14 sm:space-y-16">
        {/* Full-Width Landscape Desktop Hero Image */}
        {heroImageUrl && !heroFailed && (
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            aria-label={`Open ${project.title} photo viewer`}
            className="group relative block w-full aspect-[16/10] rounded-[24px] overflow-hidden bg-[#E9ECF2] border border-slate-900/[0.06] shadow-[0_18px_44px_-18px_rgba(15,23,42,0.22)] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
          >
            <FadeImage
              src={heroImageUrl}
              alt={project.imageAlt || project.title}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={() => setHeroFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover object-top block ${
                prefersReduced ? '' : 'group-hover:scale-[1.015]'
              }`}
            />
          </button>
        )}
        {/* Project Details from Admin Only */}
        {(features.length > 0 || hasDistinctSolution || project.result || project.techStack.length > 0) && (
          <section
            aria-label="Project details"
            className="bg-white rounded-[24px] border border-slate-900/[0.07] shadow-[0_12px_30px_-18px_rgba(15,23,42,0.12)] p-6 sm:p-10 space-y-8"
          >
            {features.length > 0 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#171A24] tracking-[-0.02em]">
                  Features &amp; highlights
                </h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5">
                  {features.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-[15px] text-[#171A24] leading-relaxed"
                    >
                      <CheckCircle2
                        className="w-5 h-5 text-[#047857] shrink-0 mt-0.5"
                        strokeWidth={2}
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hasDistinctSolution && (
              <div
                className={`${
                  features.length > 0 ? 'pt-7 border-t border-slate-900/[0.07]' : ''
                } space-y-2`}
              >
                <h2 className="font-display text-lg font-bold text-[#171A24]">
                  Approach &amp; details
                </h2>
                <p className="text-[15px] text-[#4B5565] leading-relaxed whitespace-pre-line max-w-3xl">
                  {cleanSolution}
                </p>
              </div>
            )}

            {project.result && (
              <div
                className={`${
                  features.length > 0 || hasDistinctSolution
                    ? 'pt-7 border-t border-slate-900/[0.07]'
                    : ''
                } space-y-2`}
              >
                <h2 className="font-display text-lg font-bold text-[#171A24]">
                  Notes &amp; outcome
                </h2>
                <p className="text-[15px] text-[#4B5565] leading-relaxed max-w-3xl">
                  {project.result}
                </p>
              </div>
            )}

            {project.techStack.length > 0 && (
              <div
                className={`${
                  features.length > 0 || hasDistinctSolution || project.result
                    ? 'pt-7 border-t border-slate-900/[0.07]'
                    : ''
                } flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[14px] text-[#4F5869]`}
              >
                <span className="font-semibold text-[#171A24] mr-1">Built with</span>
                {project.techStack.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-3">
                    <span>{tech}</span>
                    {idx < project.techStack.length - 1 && (
                      <span aria-hidden="true">·</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Screenshot Gallery — All Admin Photos, Uncropped, No Repeated Device Frames */}
        <section aria-label="Project screenshots" className="space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171A24] tracking-[-0.02em]">
              Screenshots{screenshots.length > 0 ? ` (${screenshots.length})` : ''}
            </h2>
            {screenshots.length > 0 && (
              <p className="text-[14.5px] text-[#4B5565]">
                Tap any photo to open it full screen and swipe or use arrow keys to browse.
              </p>
            )}
          </div>

          {screenshots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-start">
              {screenshots.map((shot, idx) => (
                <DetailsGalleryImage
                  key={`${shot.id}-${idx}`}
                  shot={shot}
                  index={idx}
                  total={screenshots.length}
                  projectTitle={project.title}
                  onOpen={() => setLightboxIndex(idx)}
                  eager={idx < 4}
                  prefersReduced={prefersReduced}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[22px] overflow-hidden aspect-[16/9] max-w-3xl border border-slate-900/[0.06]">
              <TypographicProjectCover
                title={project.title}
                sector={project.sector}
                accentTheme={project.accentTheme}
                large
              />
            </div>
          )}
        </section>

        {/* Bottom Action Row */}
        <section className="bg-white rounded-[24px] border border-slate-900/[0.07] p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171A24] [text-wrap:balance]">
              {liveUrl
                ? 'Explore the live website in a new tab.'
                : 'Want a custom build like this for your business?'}
            </h2>
            <p className="text-[15px] text-[#4B5565]">
              Share your goals and we will send a private preview built around your brand within 48 hours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#312E81] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>Live Site</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              </a>
            )}
            <Link
              to={`/contact?project=${encodeURIComponent(project.title)}`}
              className="min-h-[48px] px-6 py-3 rounded-full bg-[#171A24] hover:bg-[#2A2F40] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              <span>Request Similar Build</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
            </Link>
          </div>
        </section>

        {/* More Projects — Same Card Design, Same Order as /projects, Excludes Current Project */}
        {otherProjects.length > 0 && (
          <section aria-label="More projects" className="space-y-6 pt-4 border-t border-slate-900/[0.08]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171A24] tracking-[-0.02em]">
                  More projects
                </h2>
                <p className="text-[14.5px] text-[#4B5565]">
                  Click any photo to preview screenshots, or open full details.
                </p>
              </div>
              <Link
                to="/projects"
                onClick={handleBackToProjects}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#171A24] hover:text-[#3730A3] transition-colors whitespace-nowrap"
              >
                <span>All projects</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
              {otherProjects.map((other) => (
                <PortfolioCard key={other.id} project={other} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Play Store Style Full-Screen Photo Viewer */}
      <ScreenshotLightbox
        screenshots={screenshots}
        activeIndex={lightboxIndex}
        projectTitle={project.title}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}

export default function CaseStudyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const liveProjects = useLiveShowcaseProjects();

  const decodedId = id ? decodeURIComponent(id) : '';
  const liveProject = decodedId
    ? liveProjects.find((p) => p.id === decodedId)
    : undefined;

  if (liveProject) {
    const otherProjects = liveProjects.filter((p) => p.id !== liveProject.id);
    return (
      <LiveProjectDetails
        key={liveProject.id}
        project={liveProject}
        otherProjects={otherProjects}
      />
    );
  }

  const study = id ? DETAILED_CASE_STUDIES[id] : null;

  if (!study) {
    return <NotFound />;
  }

  return (
    <div
      className="pb-20 min-h-screen text-[#171A24] bg-[#EEF0F4] text-left overflow-x-clip"
      id={`case-detail-${study.id}`}
    >
      <SEO
        title={study.metaTitle}
        description={study.metaDesc}
        canonicalPath={`/case-study/${study.id}`}
        keywords={study.targetKeywords}
      />

      <PageHeroBanner maxWidthClass="max-w-5xl" innerClassName="space-y-6">
        <div>
          <Link
            to="/case-studies"
            className="px-4 py-2 rounded-full bg-white/[0.10] hover:bg-white/[0.18] border border-white/[0.16] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#9EC1FF]" />
            <span>Back to Case Studies</span>
          </Link>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3.5 py-1 rounded-full bg-white/[0.14] border border-white/[0.18] text-white text-xs font-semibold">
              {study.industry}
            </span>
            <span className="px-3.5 py-1 rounded-full bg-white/[0.08] border border-white/[0.14] text-xs font-semibold text-[#D6E3FF] inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#9EC1FF]" />
              <span>Concept / Reference Architecture</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
            {study.title}
          </h1>

          <p className="text-xs font-semibold text-[#C7D7FF]">
            Principal Architect:{' '}
            <span className="text-white">Mohd Samar (SamaXon Digital Solutions)</span> &middot;
            Status: <span className="text-emerald-300">Concept / Reference Architecture</span>
          </p>
        </div>
      </PageHeroBanner>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 space-y-10">

        {/* Hero Visual Banner */}
        <div className="bento-surface p-4 sm:p-5 space-y-4">
          <div className="relative rounded-[20px] overflow-hidden bg-[#E9ECF1] h-[320px] sm:h-[400px]">
            <img
              src={study.screenshotUrl}
              alt={study.clientName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="soft-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="section-eyebrow block">Project Spotlight</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#171A24]">
                {study.clientName}
              </h2>
            </div>

            <div className="soft-pill-mint px-4 py-2.5 rounded-[16px] flex items-center gap-2.5 shrink-0">
              <TrendingUp className="w-5 h-5 text-white" />
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-white/85 block">
                  Key Outcome
                </span>
                <span className="text-sm font-bold text-white">
                  {study.results[0].split(' ').slice(-3).join(' ')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scenario / Concept Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="soft-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-rose-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-base text-[#171A24]">Legacy Bottlenecks</h3>
            </div>
            <p className="text-[14px] text-[#5B6475] leading-relaxed">{study.problem}</p>

            <div className="pt-4 border-t border-slate-900/[0.06] space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Common bottlenecks in this scenario:
              </h4>
              <div className="space-y-2">
                {study.beforeMetrics.map((bm, idx) => (
                  <div
                    key={idx}
                    className="flex gap-2.5 items-center text-[13.5px] text-[#171A24] font-medium"
                  >
                    <span className="w-2 h-2 bg-rose-500 rounded-full shrink-0" />
                    <span>{bm}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="soft-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-[#10B981]">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-base text-[#171A24]">SamaXon Solution</h3>
            </div>
            <p className="text-[14px] text-[#5B6475] leading-relaxed">{study.solution}</p>

            <div className="pt-4 border-t border-slate-900/[0.06] space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                What this concept includes:
              </h4>
              <div className="space-y-2">
                {study.afterMetrics.map((am, idx) => (
                  <div
                    key={idx}
                    className="flex gap-2.5 items-center text-[13.5px] text-[#171A24] font-semibold"
                  >
                    <CheckCircle className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Technical Breakdown Stories */}
        <div className="bento-surface p-6 sm:p-10 space-y-8">
          <div className="space-y-1 border-b border-slate-900/[0.06] pb-5">
            <span className="section-eyebrow block">Engineering Deep Dive</span>
            <h3 className="text-2xl font-bold text-[#171A24]">Technical Case Breakdown</h3>
          </div>

          <div className="space-y-6">
            {study.detailedStory.map((sec, idx) => (
              <div key={idx} className="soft-card p-6 space-y-3">
                <h4 className="font-bold text-lg text-[#171A24] flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-[#5146D6]" />
                  <span>{sec.sectionHeading}</span>
                </h4>
                <div className="space-y-3 text-[14.5px] text-[#5B6475] leading-relaxed">
                  {sec.paragraphs.map((p, pi) => (
                    <p key={pi}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Tech Stack Block */}
          <div className="pt-4 border-t border-slate-900/[0.06] space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8C96A8] flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#5146D6]" />
              <span>System Stack &amp; Libraries</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {study.techStack.map((tech, ti) => (
                <span
                  key={ti}
                  className="soft-pill-inset px-3.5 py-1.5 text-[12.5px] font-semibold text-[#171A24]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Concept note (not a testimonial) */}
        <div className="soft-pill-indigo rounded-[26px] p-7 sm:p-10 space-y-4">
          <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white/80 block">
            About This Concept
          </span>

          <p className="text-base sm:text-lg font-medium text-white italic leading-relaxed">
            &ldquo;{study.testimonial.quote}&rdquo;
          </p>

          <div className="flex items-center gap-3 pt-3 border-t border-white/15">
            {study.testimonial.photoUrl && (
              <img
                src={study.testimonial.photoUrl}
                alt={study.testimonial.author}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-white/40"
              />
            )}
            <div>
              <span className="font-bold text-white block text-sm">
                {study.testimonial.author}
              </span>
              <span className="text-white/80 block text-xs">
                {study.testimonial.role}, {study.clientName}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="bento-surface p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h4 className="text-xl font-bold text-[#171A24]">
              Ready to upgrade your brand&rsquo;s digital platform?
            </h4>
            <p className="text-[14.5px] text-[#5B6475]">
              Request a clickable 48-hour live demo tailored to your industry.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigate('/contact');
              window.scrollTo(0, 0);
            }}
            className="soft-cta-dark px-6 py-3.5 text-[14px] shrink-0 self-start sm:self-center cursor-pointer"
          >
            <span>Request 48-Hour Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
