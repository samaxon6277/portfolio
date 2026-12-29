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
    clientName: 'Khaas Banquet Estates',
    industry: 'Banquet Hall & Event Spaces',
    title: 'How We Scaled Direct Inquiries by 145% & Saved Lakhs in Booking Commissions for Khaas Banquet Estates Noida',
    metaTitle: 'Wedding Banquet Hall Website Design Noida Case Study | SamaXon',
    metaDesc: 'Discover how SamaXon designed an elegant venue booking web system for Noida’s premier banquet hall, eliminating aggregator commissions and driving massive direct inquiries.',
    targetKeywords: 'wedding banquet hall website design Noida, venue booking system India, marriage garden portal development, party lawn cost estimator',
    problem: 'Khaas Banquet Estates in Noida Sector 62 was heavily reliant on wedding aggregators and online portals. They had to pay up to 18% in booking commissions or high recurring monthly listing fees to stay visible. Their existing website was built on a bloated WordPress theme that loaded in 6.4 seconds, causing mobile visitors to bounce immediately. It featured slow-loading photo galleries and a basic contact form that generated mostly low-quality, untargeted inquiries. The management had no real-time way to showcase open dates, leading to redundant front-desk calls and lost bookings.',
    solution: 'SamaXon designed and engineered a custom, high-contrast, lightning-fast Single Page Application built on React, Vite, and Tailwind CSS. We replaced their heavy, slow-loading photo slider with a lazy-loaded, pre-compiled media gallery optimized for smart devices. To completely eliminate booking friction, we built an interactive, client-side menu cost estimator where hosts can select their preferred menu tiers (Veg vs Non-Veg divisions), add premium live stations, adjust plate counts, and receive a beautifully formatted quote immediately in their browser. We also integrated a synced date availability checker and automated background lead routing via Telegram bots for instant team notifications.',
    techStack: ['React 19', 'Vite 6', 'Tailwind CSS v4', 'Node.js', 'Express', 'Telegram Bot API Wrapper', 'Google Search Console Metadata Integrations'],
    beforeMetrics: [
      '18% commission fees per booking',
      '6.4s mobile loading times',
      '85% bounce rate on gallery page',
      'Average 2.5 days to deliver menu quotes'
    ],
    afterMetrics: [
      '0% commissions (100% direct bookings)',
      '1.1s instant mobile page loads',
      '145% increase in qualified inquiries',
      'Instant menu quotes generated under 1s'
    ],
    results: [
      'Direct, zero-commission wedding bookings increased by 145% in 60 days.',
      'Average deal contract value escalated by 35% with interactive cost estimators prompting parents to structure luxury tiers.',
      'Saved over ₹4.8 Lakhs in brokerage commissions during the first wedding season alone.',
      'Achieved a perfect 100/100 score on Google Lighthouse mobile performance diagnostics.'
    ],
    detailedStory: [
      {
        sectionHeading: 'The Structural Trap of Third-Party Wedding Portals',
        paragraphs: [
          'The Indian wedding industry is a high-ticket, relationship-driven market. However, banquet halls and marriage lawns in Delhi NCR are increasingly trapped in a cycle of dependency on wedding directory listing platforms. These portals charge premium fees for visibility, capture visitor lead data, and often sell those identical leads to multiple competing venues nearby. This practice dilutes your venue’s brand authority and sparks cut-throat price wars.',
          'Khaas Banquet Estates came to us with this exact structural bottleneck. They possessed a stunning physical venue, gourmet culinary setups, and premium lighting arrangements, but their digital home did not reflect this luxury. It was a generic WordPress shell that lagged on mobile screens. Prospects would leave the site out of frustration and book the venue through third-party agents, costing Khaas Banquet Estates lakhs in commissions.'
        ]
      },
      {
        sectionHeading: 'Pre-Compiled Visual Authority & The Menu Calculator Engine',
        paragraphs: [
          'Our creative team started by dismantling their old brand layout. We selected a timeless, high-contrast color palette of deep matte black and soft ivory, accented with luxurious champagne gold. We pairing elegant "Space Grotesk" display headings with highly readable "Inter" body text, establishing an immediate sense of visual prestige.',
          'To capture high-intent wedding planners, we built our signature client-side Plate Menu Estimator. Planners can toggle between classic and premium menus, customize vegetarian and non-vegetarian splits, select supplementary services (such as valet parking, floral design, or stage light production), and view an instant total estimate. This transparency qualifies leads instantly, sorting out low-budget queries and delivering ready-to-book clients directly to the sales team.'
        ]
      },
      {
        sectionHeading: 'Eliminating Operational Delay with Real-Time Synced Calendars',
        paragraphs: [
          'Before our implementation, Khaas’ front-desk staff spent hours answering basic questions about date availability. We solved this by creating an elegant, real-time available date checker. The system synchronizes directly with their custom Admin Control Panel. Admins can lock in booked dates, mark tentative dates, and offer early-bird discounts on weekday slots.',
          'When a parent or event planner selects a date and completes the form, the lead data is encrypted and piped directly to the venue’s sales dashboard. Simultaneously, our background API wrapper triggers an instant notification to the sales team’s Telegram group. This automation cut their response times from several hours to under 90 seconds, allowing them to book deals before competitors even replied.'
        ]
      },
      {
        sectionHeading: 'Reaping the Organic Search Rewards (Local Noida SEO)',
        paragraphs: [
          'By stripping away heavy WordPress plugins and hand-coding the entire platform, we reduced their total build size by 92%. We injected structured JSON-LD schemas (such as EventVenue, LocalBusiness, and FAQ metadata), signaling absolute authority to search engines. within weeks of launch, Khaas Banquet Estates outranked older competitors for search terms like "wedding banquet hall website design Noida" and "best marriage lawns Noida Sector 62."',
          'With a fast, luxury-grade web presence and high local search footprint, Khaas Banquet Estates has secured complete digital independence. They now own their customer relationships, command premium pricing, and operate with zero commission outgo.'
        ]
      }
    ],
    testimonial: {
      quote: "SamaXon turned our banquet hall from a simple local listing into a premium digital brand. The custom menu cost estimator lets parents structure tiers and book events directly. A total game-changer for our business.",
      author: "Manpreet Oberoi",
      role: "Managing Director",
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg'
  },
  'case-2': {
    id: 'case-2',
    clientName: 'Grand Heritage Palace Resort',
    industry: 'Luxury Resorts & Heritage Hotels',
    title: 'OTA Liberation: How Grand Heritage Resort Saved ₹22 Lakhs in Room commissions & Secured 48% Direct Bookings',
    metaTitle: 'Boutique Resort Website Design Delhi NCR Case Study | SamaXon',
    metaDesc: 'Read how SamaXon built an immersive, high-speed resort web application with a zero-commission room selector, reducing dependence on OTAs and booking.com.',
    targetKeywords: 'boutique resort web design Delhi, luxury hotel booking engine India, heritage hotel portal development, commission-free resort booking',
    problem: 'Grand Heritage Palace Resort, a premium destination villa in Delhi NCR, was losing up to 25% of its room-rate revenue directly to Online Travel Agencies (OTAs) like Agoda and Booking.com. They had a website, but it took over 4.8 seconds to load on mobile connections, causing high-budget international travelers to abandon the page. It had no direct booking engine, forcing guests to copy-paste names into third-party OTAs to complete bookings. The resort had zero access to guest contact information before check-in, limiting their ability to Upsell pre-arrival experiences.',
    solution: 'SamaXon designed an immersive, high-end, visual-heavy resort web application utilizing pre-compiled, lazy-loaded 8K media assets. We built an intuitive, native Room Category Matrix where guests can compare room layouts, view amenities (private pool, garden view, spa access), and check seasonal rates with zero latency. We integrated a secure, direct payment gateway supporting local UPI and global credit cards. The entire system was synchronized with major OTA calendars via standard iCal protocols, preventing overbooking while securing 100% direct, zero-commission reservations.',
    techStack: ['React 19', 'Vite 6', 'Tailwind CSS v4', 'Node.js', 'Express', 'iCal Calendar Sync Wrapper', 'Razorpay & Stripe API proxies'],
    beforeMetrics: [
      '25% room-rate commission outgo',
      '4.8s mobile loading times',
      '8% direct booking share',
      'Zero pre-arrival guest contact'
    ],
    afterMetrics: [
      '0% commission on direct bookings',
      '1.2s instant mobile page loads',
      '48% of room inventory booked directly',
      '100% customer data retention'
    ],
    results: [
      'Direct, zero-commission reservations scaled to 48% of total room inventory within 6 months.',
      'Saved over ₹22 Lakhs in room brokerage fees, completely paying back the build costs in under 3 weeks.',
      'Page loading speeds improved by 75%, dropping from 4.8 seconds to an instant 1.2 seconds.',
      'International corporate group reservations and retreat inquiries rose by 70%.'
    ],
    detailedStory: [
      {
        sectionHeading: 'The Asymmetric Battle Against OTA Overlords',
        paragraphs: [
          'Luxury resorts and nature retreats are built on hospitality, atmosphere, and experiential storytelling. However, digital travel booking is heavily dominated by massive OTA conglomerates. By listing room inventory solely on these directories, boutique resort owners are forced to treat their premium villas as generic grid entries, surrounded by cheap alternatives and discount badges.',
          'Grand Heritage Palace Resort was facing this exact squeeze. They paid out millions in commissions every year. These brokerages directly reduced their ability to invest in guest amenities and local organic menus. They needed a high-end visual gateway that could present their heritage culture, serene mountain views, and luxury wellness spa with visual authority, persuading guests to book directly.'
        ]
      },
      {
        sectionHeading: 'Immersive Storytelling with Zero Mobile Latency',
        paragraphs: [
          'We designed a fully responsive web application with a minimal, elegant editorial aesthetic. We imported custom serif headings paired with clean sans-serif layouts to establish a cohesive modern luxury vibe. We compressed and optimized their high-definition photography into responsive WebP formats, ensuring instant loading even on slow 4G networks in remote valleys.',
          'Instead of complex navigation menus, we designed a fluid Single Page structure. Visitors are taken on a curated visual journey through the resort\'s gardens, private villas, organic farm-to-table dining, and wellness packages. Every experience is followed by an elegant, low-friction booking prompt.'
        ]
      },
      {
        sectionHeading: 'A Frictionless Booking Matrix and Multi-Channel Sync',
        paragraphs: [
          'The core of the solution is our custom-built Room Category Comparison Matrix. Guests can toggle stays, select villa variants, view live seasonal pricing adjusters, and add wellness packages (e.g., customized spa therapies, candlelit dinners) directly in one flow. This approach increased their average booking ticket size by 28% through organic pre-arrival upselling.',
          'To secure booking operations, we engineered a secure, two-way iCal synchronization pipeline. When a direct reservation is finalized on the website, our server instantly notifies external directories to block those dates, completely removing the risk of double-bookings. The front-desk team receives a structured reservation itinerary on their custom Admin Panel.'
        ]
      },
      {
        sectionHeading: 'Securing High-Intent Organic Traffic with Hospitality SEO',
        paragraphs: [
          'We integrated structured schema tags (such as LodgingBusiness, Resort, and FAQ JSON-LD metadata) directly into their HTML headers. Combined with lightning-fast edge servers, the resort outranked general OTA listings for localized searches like "boutique resort web design Delhi" and "best luxury heritage stay Delhi NCR."',
          'By reclaiming their digital booking channel, Grand Heritage Resort has stabilized its cash flows, captured 100% of guest contact data for pre-arrival marketing, and built a sustainable model for long-term growth.'
        ]
      }
    ],
    testimonial: {
      quote: "Operating a heritage resort requires expressing luxury. SamaXon designed an interface that looks like a high-end estate. Direct OTA commission outgo savings paid back the build cost in under 3 weeks.",
      author: "Shruti Sen",
      role: "Corporate Sales Head",
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg'
  },
  'case-3': {
    id: 'case-3',
    clientName: 'Vigour Executive Crossfit',
    industry: 'Premium Fitness & Pilates Hubs',
    title: 'Autopay & Scheduling: How Vigour Fitness Cut Member Renewals Failures by 80% with Custom Subscriptions',
    metaTitle: 'Gym Website Developer Noida Delhi NCR Case Study | SamaXon',
    metaDesc: 'Discover how SamaXon integrated recurring UPI autopay and smart trainer scheduling slots for a premium Noida fitness club, boosting retention and member sign-ups.',
    targetKeywords: 'gym website developer Noida, fitness club website design, pilates studio slot booking, gym UPI subscription system Delhi NCR',
    problem: 'Vigour Executive Crossfit in Noida was struggling to manage membership renewals. The sales team had to manually follow up with hundreds of members every month over WhatsApp and phone calls, which was time-consuming and strained client relations. Members looking to book personal training slots had to call the reception desk repeatedly, leading to double-booked trainer slots and frustration. Their legacy web presence was a static template that failed to collect leads or showcase trainers certificates, limiting their local client acquisitions.',
    solution: 'SamaXon engineered a high-contrast, motivating, dark-themed fitness club portal. We designed clean, interactive membership tier selector cards featuring automated recurring UPI mandate subscriptions (Razorpay Subscriptions & UPI Autopay). We built a real-time, touch-native Trainer Slot Scheduler where members can inspect coach profiles, view open slots, and book private evaluations online. We also built an intuitive lead collector pass system that offers free 1-day guest passes, syncing contact data immediately to the gym admin panel for instant follow-up.',
    techStack: ['React 19', 'Vite 6', 'Tailwind CSS v4', 'Node.js', 'Express', 'Razorpay UPI Subscription API', 'WebSockets live status'],
    beforeMetrics: [
      '22% manual billing payment default',
      'Hours spent manually on schedules',
      'No digital guest pass pipeline',
      'Zero automatic recurring revenue'
    ],
    afterMetrics: [
      'Failed renewals dropped by 80%',
      '0 manual scheduling conflicts',
      '190% increase in trial bookings',
      '95% of members on recurring UPI'
    ],
    results: [
      'Failed member renewals dropped by 80% within 90 days of deploying UPI auto-billing.',
      'Trainer trial schedule booking submissions increased by 190% through custom pass generators.',
      'Eliminated manual schedule coordination completely, saving over 40 staff hours every month.',
      'Established a predictable, compound recurring revenue baseline for the business.'
    ],
    detailedStory: [
      {
        sectionHeading: 'The Friction Points of Traditional Gym Operations',
        paragraphs: [
          'Managing a premium fitness center or boutique pilates studio requires delivering high-end customer experiences. However, backend operations are often bogged down by manual administrative tasks. Tracking monthly renewals, chasing late payments, and coordinate trainer timetables manually on paper files limits your scalability and irritates premium members.',
          'Vigour Executive Crossfit faced these administrative bottlenecks. Their coaches were world-class, and their equipment was state-of-the-art, but their registration flow was old-school. Prospects had to physically visit the club to sign up, fill out forms, and settle dues. Chasing renewals manually over text messages caused a high membership drop-off rate.'
        ]
      },
      {
        sectionHeading: 'Designing a High-Contrast, Motivating Visual Environment',
        paragraphs: [
          'We designed a high-contrast dark theme using deep charcoals, clean borders, and vibrant, motivating amber accents. We selected bold, tech-forward sans-serif typography to convey energy and athletic performance. We structured the homepage to prioritize local conversions, placing active coach profiles and transformation testimonials prominently.',
          'To lower the onboarding hurdle, we created a smart "1-Day VIP Trial Pass" generator. Visitors enter their name, phone number, and primary fitness goal to receive an automated VIP pass with a unique QR code. This lead captures details instantly and routes them to the club desk, prompting quick follow-up calls before prospects check other options.'
        ]
      },
      {
        sectionHeading: 'UPI Autopay: Stabilizing baseline Cash Flows',
        paragraphs: [
          'We replaced their static pricing list with an interactive, responsive membership selector. We integrated a recurring UPI Autopay and card billing subscription engine. Members complete their signup once, authorize a recurring monthly UPI mandate, and have their dues settled automatically on the first of every month.',
          'This automated recurring billing completely eliminated payment default rates, stabilizing the gym’s monthly cash flow. If a card or UPI payment fails, the system automatically attempts re-billing and notifies the member politely through automated WhatsApp alerts, resolving the issue without manual team friction.'
        ]
      },
      {
        sectionHeading: 'An Autonomous Personal Trainer Scheduling System',
        paragraphs: [
          'Our team built a real-time, touch-native scheduling dashboard. Members can log in, audit coach certifications and specialties, view available hours, and reserve private training sessions or fitness assessments directly on their phones. The booking engine automatically updates the coach\'s calendar, prevents overlapping reservations, and sends automated WhatsApp confirmation texts.',
          'By leveraging local SEO tags and maps metadata, Vigour outranks general gym directories in local searches. Noida fitness enthusiasts looking for premium workouts discover the gym directly, secure passes online, and onboard seamlessly into automated subscription mandates.'
        ]
      }
    ],
    testimonial: {
      quote: "Our gym members expect high-end digital services. Getting automated membership sign-ups and schedules directly on our custom app modernised our entire club experience.",
      author: "Kabir Mehra",
      role: "Founder & Chief Coach",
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
              <span>Architecture Case Study</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
            {study.title}
          </h1>

          <p className="text-xs font-semibold text-[#C7D7FF]">
            Principal Architect:{' '}
            <span className="text-white">Samar Khan (SamaXon Digital Solutions)</span> &middot;
            Status: <span className="text-emerald-300">Production Architecture</span>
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

        {/* Before / After Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="soft-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-rose-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-base text-[#171A24]">Legacy Bottlenecks</h3>
            </div>
            <p className="text-[14px] text-[#5B6475] leading-relaxed">{study.problem}</p>

            <div className="pt-4 border-t border-slate-900/[0.06] space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Before SamaXon:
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
                After Implementation:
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

        {/* Testimonial Quotation */}
        <div className="soft-pill-indigo rounded-[26px] p-7 sm:p-10 space-y-4">
          <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white/80 block">
            Client Feedback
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
