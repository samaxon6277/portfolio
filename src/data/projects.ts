export type ShowcaseCategory = 'websites' | 'web-apps' | 'concept-demos';

export interface ShowcaseProject {
  id: string;
  title: string;
  sector: string;
  category: ShowcaseCategory;
  statusLabel: 'Live Demo' | 'Concept Build' | 'Client Deployment';
  summary: string;
  highlights: string[];
  techStack: string[];
  accentTheme: 'indigo' | 'sky' | 'mint' | 'amber';
  previewRoute: string;
  liveUrl?: string;
  image?: string;
  imageAlt?: string;
  mockup: {
    domain: string;
    heroHeading: string;
    heroSub: string;
    primaryBadge: string;
    metrics: { label: string; value: string }[];
    ctaLabel: string;
  };
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'kasauli-crest-retreat',
    title: 'Kasauli Crest Hotel & Retreat',
    sector: 'Hospitality & Resort',
    category: 'websites',
    statusLabel: 'Live Demo',
    summary:
      'Direct-booking boutique hospitality website featuring room comparison cards, seasonal tariff calculator, and one-tap WhatsApp reservation handoff.',
    highlights: [
      'Instant suite availability picker with direct WhatsApp inquiry pre-fill',
      'Image-light responsive gallery engineered for fast mobile load times',
      'Zero third-party OTA booking commission leakage'
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'WhatsApp API'],
    accentTheme: 'indigo',
    previewRoute: '/select-direction',
    image: '/assets/work/kasauli-crest-retreat.webp',
    imageAlt: 'Kasauli Crest Hotel & Retreat deep-blue hospitality website showcase',
    mockup: {
      domain: 'kasaulicrest.demo',
      heroHeading: 'Hillside suites designed for quiet weekends.',
      heroSub: 'Direct reservations with transparent seasonal tariffs.',
      primaryBadge: 'Hospitality Demo',
      metrics: [
        { label: 'Suites', value: '4 Tiers' },
        { label: 'Booking', value: '2 Steps' },
        { label: 'Speed', value: 'Fast Load' }
      ],
      ctaLabel: 'Check Suite Dates'
    }
  },
  {
    id: 'atelier-verma-interiors',
    title: 'Atelier Verma Architecture & Interiors',
    sector: 'Architecture Studio',
    category: 'concept-demos',
    statusLabel: 'Concept Build',
    summary:
      'Editorial architecture and interior design portfolio with spatial project filters, before/after floor plan sheets, and consultation brief capture.',
    highlights: [
      'Clean grid showcase structured for residential and commercial case walkthroughs',
      'Built-in project scope & sq. ft. estimator for qualified client briefs',
      'Clean SEO markup for local Delhi-NCR studio discovery'
    ],
    techStack: ['React', 'Vite', 'Tailwind CSS', 'Structured SEO'],
    accentTheme: 'amber',
    previewRoute: '/select-direction',
    image: '/assets/work/atelier-verma-interiors.webp',
    imageAlt: 'Atelier Verma Architecture & Interiors deep-blue portfolio preview',
    mockup: {
      domain: 'atelierverma.demo',
      heroHeading: 'Calm residential architecture across Delhi-NCR.',
      heroSub: 'Turnkey interiors, spatial planning, and material curation.',
      primaryBadge: 'Studio Concept',
      metrics: [
        { label: 'Layout', value: 'By Space' },
        { label: 'Brief', value: '4 Fields' },
        { label: 'Typography', value: 'Editorial' }
      ],
      ctaLabel: 'Book Studio Consult'
    }
  },
  {
    id: 'meridian-care-clinic',
    title: 'Meridian Dental & Ortho Clinic',
    sector: 'Modern Healthcare',
    category: 'websites',
    statusLabel: 'Live Demo',
    summary:
      'Patient-first multi-specialty clinic platform with doctor profiles, treatment explainers, and instant mobile appointment scheduling.',
    highlights: [
      'Readable mobile-first appointment selector designed for all age groups',
      'Structured treatment pages built for Google local search visibility',
      'Automated WhatsApp confirmation and clinic map directions'
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Local SEO'],
    accentTheme: 'mint',
    previewRoute: '/clinic-website-design',
    image: '/assets/work/meridian-care-clinic.webp',
    imageAlt: 'Meridian Dental & Ortho Clinic modern deep-blue healthcare website preview',
    mockup: {
      domain: 'meridiancare.demo',
      heroHeading: 'Gentle dental care with same-day appointments.',
      heroSub: 'Specialists in implants, orthodontics, and preventive care.',
      primaryBadge: 'Healthcare Demo',
      metrics: [
        { label: 'Doctors', value: '6 Active' },
        { label: 'Booking', value: 'Instant' },
        { label: 'WCAG', value: 'AA Pass' }
      ],
      ctaLabel: 'Schedule Visit'
    }
  },
  {
    id: 'pulseflow-lead-desk',
    title: 'PulseFlow Booking & Lead Desk',
    sector: 'Web App & Automation',
    category: 'web-apps',
    statusLabel: 'Concept Build',
    summary:
      'Custom web application combining client intake forms, live pipeline status boards, and automated WhatsApp/Telegram team alerts.',
    highlights: [
      'Real-time lead capture routed straight to Supabase and team messaging',
      'Role-scoped dashboard for founders to track inquiries and follow-ups',
      'Eliminates manual spreadsheet copying across sales channels'
    ],
    techStack: ['React', 'Node.js', 'Supabase', 'Webhook Automation'],
    accentTheme: 'sky',
    previewRoute: '/contact',
    image: '/assets/work/pulseflow-lead-desk.webp',
    imageAlt: 'PulseFlow Booking & Lead Desk deep-blue web app dashboard preview',
    mockup: {
      domain: 'app.pulseflow.demo',
      heroHeading: 'Every business inquiry routed in seconds.',
      heroSub: 'Unified lead inbox, status pipeline, and automated follow-ups.',
      primaryBadge: 'Web App Concept',
      metrics: [
        { label: 'Routing', value: 'Automated' },
        { label: 'Alerts', value: 'WA + Email' },
        { label: 'Ownership', value: '100% Yours' }
      ],
      ctaLabel: 'Explore Workflow'
    }
  }
];
