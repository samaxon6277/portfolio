export type ShowcaseCategory = 'websites' | 'web-apps' | 'automations' | 'concept-demos';

export interface ProjectScreenshotItem {
  id: string;
  url: string;
  caption?: string;
  device?: 'auto' | 'desktop' | 'mobile';
}

export interface ShowcaseProject {
  id: string;
  title: string;
  sector: string;
  category: ShowcaseCategory;
  statusLabel: 'Live Site' | 'Live Demo' | 'Concept Build' | 'Client Deployment';
  summary: string;
  solution?: string;
  result?: string;
  highlights: string[];
  techStack: string[];
  accentTheme: 'indigo' | 'sky' | 'mint' | 'amber';
  previewRoute: string;
  liveUrl?: string;
  desktopHeroUrl?: string;
  pageCount?: number;
  pages?: string[];
  image?: string;
  imageAlt?: string;
  screenshots: ProjectScreenshotItem[];
  mockup: {
    domain: string;
    heroHeading: string;
    heroSub: string;
    primaryBadge: string;
    metrics: { label: string; value: string }[];
    ctaLabel: string;
  };
}

export function getValidLiveUrl(raw?: string): string | undefined {
  const trimmed = (raw || '').trim();
  if (!trimmed) return undefined;
  if (!/^https?:\/\//i.test(trimmed)) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname || !parsed.hostname.includes('.')) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function resolveProjectStatusLabel(
  rawStatus?: string,
  liveUrl?: string
): 'Live Site' | 'Concept Build' | 'Client Deployment' {
  const validLive = getValidLiveUrl(liveUrl);
  const norm = (rawStatus || '').trim().toLowerCase();
  if (norm === 'client deployment') return 'Client Deployment';
  if (norm === 'live site' || norm === 'live demo') {
    return validLive ? 'Live Site' : 'Concept Build';
  }
  if (norm === 'concept build') return 'Concept Build';
  return validLive ? 'Live Site' : 'Concept Build';
}

export function getValidImageUrl(raw?: string): string | undefined {
  const trimmed = (raw || '').trim();
  if (!trimmed) return undefined;
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/') ||
    /^data:image\//i.test(trimmed)
  ) {
    return trimmed;
  }
  return undefined;
}

/**
 * Desktop hero banners for the 8 live demos (1920x1080 hero screenshots,
 * Samar approved 31 Dec 2026). Keyed by demo slug in the live URL so the
 * card banner stays the full-bleed desktop hero even though Supabase
 * portfolio rows carry no desktopHeroUrl yet.
 */
const DEMO_HERO_BANNERS: Record<string, string> = {
  'designer-homez': '/assets/demo-banners/designer-homez.svg',
  'studio-shya': '/assets/demo-banners/studio-shya.svg',
  'casa-interior-studio': '/assets/demo-banners/casa-interior-studio.svg',
  clinic: '/assets/demo-banners/clinic.svg',
  salon: '/assets/demo-banners/salon.svg',
  cafe: '/assets/demo-banners/cafe.svg',
  'real-estate': '/assets/demo-banners/real-estate.svg',
  gym: '/assets/demo-banners/gym.svg',
};

export function resolveDemoHeroBanner(liveUrl?: string): string | undefined {
  if (!liveUrl) return undefined;
  const match = liveUrl.match(/samaxon-demos\/([a-z0-9-]+)\/?/i);
  if (!match) return undefined;
  return DEMO_HERO_BANNERS[match[1].toLowerCase()];
}

export function getProjectCardImage(project: ShowcaseProject): string | undefined {
  const hero = getValidImageUrl(project.desktopHeroUrl);
  if (hero) return hero;
  const cover = getValidImageUrl(project.image);
  if (cover) return cover;
  if (Array.isArray(project.screenshots)) {
    for (const shot of project.screenshots) {
      const url = getValidImageUrl(shot?.url);
      if (url) return url;
    }
  }
  return undefined;
}

export function getProjectScreenshots(project: ShowcaseProject): ProjectScreenshotItem[] {
  const list: ProjectScreenshotItem[] = [];
  const seen = new Set<string>();
  const push = (item: ProjectScreenshotItem) => {
    const url = getValidImageUrl(item.url);
    if (!url || seen.has(url)) return;
    seen.add(url);
    list.push({ ...item, url });
  };

  const hero = getValidImageUrl(project.desktopHeroUrl);
  if (hero) {
    push({
      id: `${project.id}-desktop-hero`,
      url: hero,
      caption: 'Desktop view',
      device: 'desktop',
    });
  }

  if (Array.isArray(project.screenshots)) {
    project.screenshots.forEach(push);
  }
  if (project.image) {
    push({
      id: `${project.id}-cover`,
      url: project.image,
      caption: undefined,
      device: 'auto',
    });
  }
  return list;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'kasauli-crest-retreat',
    title: 'Kasauli Crest Hotel & Retreat',
    sector: 'Hospitality & Resort',
    category: 'websites',
    statusLabel: 'Concept Build',
    summary:
      'Direct-booking boutique hospitality website concept with room comparison cards, seasonal rate estimator, and WhatsApp reservation handoff.',
    highlights: [
      'Suite availability selector with pre-filled WhatsApp inquiry',
      'Mobile-first responsive gallery designed for quick loading',
      'Supports direct guest inquiries alongside listing portals'
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'WhatsApp'],
    accentTheme: 'indigo',
    previewRoute: '/select-direction',
    image: '/assets/work/kasauli-crest-retreat.webp',
    imageAlt: 'Kasauli Crest Hotel & Retreat hospitality website concept preview',
    screenshots: [
      {
        id: 'kasauli-crest-s1',
        url: '/assets/work/kasauli-crest-retreat.webp',
        caption: 'Direct booking homepage & suite showcase',
        device: 'desktop',
      },
    ],
    mockup: {
      domain: 'Example layout · Hospitality',
      heroHeading: 'Hillside suites designed for quiet weekends.',
      heroSub: 'Direct reservation flow with seasonal room rates.',
      primaryBadge: 'Concept Demo',
      metrics: [
        { label: 'Rooms', value: '4 Tiers (Ex.)' },
        { label: 'Booking', value: '2 Steps' },
        { label: 'Focus', value: 'Mobile Speed' }
      ],
      ctaLabel: 'Preview Room Flow'
    }
  },
  {
    id: 'atelier-verma-interiors',
    title: 'Atelier Verma Architecture & Interiors',
    sector: 'Architecture Studio',
    category: 'concept-demos',
    statusLabel: 'Concept Build',
    summary:
      'Editorial architecture and interior design portfolio concept with space-type filters, floor plan previews, and consultation brief capture.',
    highlights: [
      'Clean grid showcase structured for residential and commercial walkthroughs',
      'Built-in project scope & area estimator for consultation briefs',
      'Search-friendly page markup for local studio discovery'
    ],
    techStack: ['React', 'Vite', 'Tailwind CSS', 'SEO Markup'],
    accentTheme: 'amber',
    previewRoute: '/select-direction',
    image: '/assets/work/atelier-verma-interiors.webp',
    imageAlt: 'Atelier Verma Architecture & Interiors portfolio concept preview',
    screenshots: [
      {
        id: 'atelier-verma-s1',
        url: '/assets/work/atelier-verma-interiors.webp',
        caption: 'Editorial architecture & interiors showcase',
        device: 'desktop',
      },
    ],
    mockup: {
      domain: 'Example layout · Studio',
      heroHeading: 'Calm residential architecture across Delhi-NCR.',
      heroSub: 'Turnkey interiors, spatial planning, and material curation.',
      primaryBadge: 'Concept Demo',
      metrics: [
        { label: 'Filters', value: 'By Space' },
        { label: 'Brief', value: '4 Fields' },
        { label: 'Style', value: 'Editorial' }
      ],
      ctaLabel: 'Preview Brief Flow'
    }
  },
  {
    id: 'meridian-care-clinic',
    title: 'Meridian Dental & Ortho Clinic',
    sector: 'Healthcare Clinic',
    category: 'websites',
    statusLabel: 'Concept Build',
    summary:
      'Patient-first multi-specialty clinic concept featuring doctor profiles, treatment explainers, and simple mobile appointment requests.',
    highlights: [
      'Clear mobile-first appointment selector built for readability',
      'Structured treatment pages tailored for local search',
      'WhatsApp confirmation link and clinic map directions'
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Local SEO'],
    accentTheme: 'mint',
    previewRoute: '/clinic-website-design',
    image: '/assets/work/meridian-care-clinic.webp',
    imageAlt: 'Meridian Dental & Ortho Clinic healthcare website concept preview',
    screenshots: [
      {
        id: 'meridian-clinic-s1',
        url: '/assets/work/meridian-care-clinic.webp',
        caption: 'Patient-first clinic homepage & booking flow',
        device: 'desktop',
      },
    ],
    mockup: {
      domain: 'Example layout · Clinic',
      heroHeading: 'Dental care with simple online appointments.',
      heroSub: 'Profiles for implants, orthodontics, and preventive care.',
      primaryBadge: 'Concept Demo',
      metrics: [
        { label: 'Profiles', value: 'Example Grid' },
        { label: 'Booking', value: '3 Fields' },
        { label: 'Type', value: 'Mobile First' }
      ],
      ctaLabel: 'Preview Visit Flow'
    }
  },
  {
    id: 'pulseflow-lead-desk',
    title: 'PulseFlow Booking & Lead Desk',
    sector: 'Web App & Automation',
    category: 'automations',
    statusLabel: 'Concept Build',
    summary:
      'Custom web application concept combining client intake forms, inquiry status boards, and automated WhatsApp/Telegram team alerts.',
    highlights: [
      'Inquiry capture connected to a cloud database and team alerts',
      'Dashboard view for tracking incoming leads and follow-ups',
      'Reduces manual copying across email, chat, and spreadsheets'
    ],
    techStack: ['React', 'Node.js', 'PostgreSQL', 'Automations'],
    accentTheme: 'sky',
    previewRoute: '/contact',
    image: '/assets/work/pulseflow-lead-desk.webp',
    imageAlt: 'PulseFlow Booking & Lead Desk web app dashboard concept preview',
    screenshots: [
      {
        id: 'pulseflow-s1',
        url: '/assets/work/pulseflow-lead-desk.webp',
        caption: 'Lead desk dashboard & automation overview',
        device: 'desktop',
      },
    ],
    mockup: {
      domain: 'Example layout · Web App',
      heroHeading: 'Every business inquiry organized in one place.',
      heroSub: 'Shared lead inbox, status board, and follow-up alerts.',
      primaryBadge: 'Concept Demo',
      metrics: [
        { label: 'Routing', value: 'Automated' },
        { label: 'Alerts', value: 'WA + Email' },
        { label: 'Access', value: 'Role-Based' }
      ],
      ctaLabel: 'Preview Workflow'
    }
  }
];
