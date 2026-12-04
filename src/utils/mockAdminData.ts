import { Lead, CareerApplication, Service, PortfolioProject, Testimonial, BlogPost, MediaAsset } from '../types';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Admin' | 'Content Editor' | 'Sales Manager' | 'Career Manager' | 'Viewer';
  status: 'Active' | 'Disabled';
  lastLogin: string;
  createdAt: string;
  password?: string;
}

export interface BotVisit {
  id: string;
  botName: string;
  category: 'Googlebot' | 'Bingbot' | 'Social Preview Bot' | 'SEO Tool Bot' | 'Unknown Bot' | 'Suspicious Bot' | 'AI Crawler Bot';
  userAgent: string;
  pagePath: string;
  ipHash: string;
  visitCount: number;
  lastSeenAt: string;
  createdAt: string;
}

export interface AutomationLog {
  id: string;
  automationType: 'Lead Telegram Notification' | 'Career Application Notification' | 'Contact Form Alert' | 'Webhook Delivery' | 'Future CRM Sync';
  triggerEvent: string;
  status: 'Success' | 'Failed' | 'Pending';
  payloadSummary: string;
  errorMessage?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  adminUserName: string;
  adminUserRole: string;
  actionType: string;
  entityType: string;
  entityId: string;
  description: string;
  metadata?: string;
  createdAt: string;
}

export interface PageSectionContent {
  id: string;
  pageName: 'Home' | 'About' | 'Services' | 'Portfolio' | 'Edge' | 'Control' | 'Careers' | 'Contact';
  sectionKey: string;
  sectionTitle: string;
  sectionSubtitle?: string;
  content: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl?: string;
  displayOrder: number;
  isVisible: boolean;
}

export interface WebsiteSettings {
  brandName: string;
  logoUrl: string;
  logoType?: 'monogram' | 'image';
  logoText?: string;
  faviconUrl: string;
  contactEmail: string;
  supportEmail?: string;
  founderEmail?: string;
  careersEmail?: string;
  phoneWhatsapp: string;
  directPhone?: string;
  cityRegion?: string;
  telegramLink: string;
  linkedinLink: string;
  instagramLink: string;
  address: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  maintenanceMode: boolean;
  globalCtaText: string;
  footerText: string;
  statTotalProjects: string;
  statActiveClients: string;
  statTeamMembers: string;
  statIndustriesServed: string;
  statYearsExperience: string;
  logoScale?: number;
  logoOffsetX?: number;
  logoOffsetY?: number;
  logoHeight?: number;
  logoBorderRadius?: number;
  logoPadding?: number;
  logoBrightness?: number;
  logoContrast?: number;
  logoRotation?: number;
  logoBgEnabled?: boolean;
  logoBgColor?: string;
  logoBorderEnabled?: boolean;
  headerBrandTextVisible?: boolean;
  headerSubText?: string;
  headerSubTextVisible?: boolean;
  headerCtaText?: string;
  headerCtaLink?: string;
  headerCtaVisible?: boolean;
  headerNavItems?: Array<{
    id: string;
    label: string;
    path: string;
    badge?: string;
    visible?: boolean;
  }>;
  headerShowCrown?: boolean;
  headerBlur?: boolean;
  headerBgOpacity?: number;
}

const defaultServices: Service[] = [
  {
    id: 'srv-1',
    title: 'Web Development',
    headline: 'High-Performance Custom Sites',
    category: 'websites',
    painPoint: 'Slow loading, generic design templates, poor conversion.',
    solutionCopy: 'Custom-built speed-optimized React platforms engineered for high-intent B2B and D2C buyers.',
    deliverables: ['Custom React App', 'Lighthouse 95+ Score', 'Responsive Tactile Layout', 'Edge Deployment'],
    ctaText: 'Deploy in 48h',
    benefitPoints: ['Zero-flicker loading', 'Clean Soft-3D Light UI', 'High-Conversion B2B copywriting']
  },
  {
    id: 'srv-2',
    title: 'App Development',
    headline: 'Native & Cross-Platform Web Apps',
    category: 'apps',
    painPoint: 'Clunky layouts, slow animations, API syncing lag.',
    solutionCopy: 'Responsive full-stack web apps and mobile-first experiences built with React, TypeScript, and Supabase.',
    deliverables: ['Cross-platform PWA & Mobile UI', 'Real-time Database State', '60fps Smooth Motion', 'Secure backend endpoints'],
    ctaText: 'Build custom app',
    benefitPoints: ['Fluid 60fps transitions', 'Immediate state persistence', 'Automated logging pipelines']
  },
  {
    id: 'srv-3',
    title: 'Brand & UI/UX Identity',
    headline: 'Tactile Product Design Systems',
    category: 'brand-identity',
    painPoint: 'Inconsistent typography, cluttered cards, weak brand presence.',
    solutionCopy: 'Cohesive design systems, vector assets, and interactive component kits tailored to your industry.',
    deliverables: ['SVG Vector Assets', 'Typography & Color Token Guide', 'Component System Kit', 'Responsive Brand Assets'],
    ctaText: 'Submit design brief',
    benefitPoints: ['Soft-3D tactile depth', 'Strict geometric alignment', 'High-legibility typeface pairs']
  },
  {
    id: 'srv-4',
    title: 'Conversion Creative Systems',
    headline: 'High-Impact Digital & Campaign Assets',
    category: 'graphics',
    painPoint: 'Low-converting banners, inconsistent social visuals, weak ad CTR.',
    solutionCopy: 'Conversion-focused marketing visuals, pitch decks, and interactive product showcases.',
    deliverables: ['Campaign Visual Suite', 'Social Grid System', 'Investor Deck Layout', 'Optimized WebP Assets'],
    ctaText: 'Request creative suite',
    benefitPoints: ['Crisp vector resolution', 'Calibrated color contrast', 'Clear visual hierarchy']
  },
  {
    id: 'srv-5',
    title: 'AI & Workflow Automations',
    headline: 'Frictionless Business Operations',
    category: 'automations',
    painPoint: 'Manual double entry, lost lead sheets, delayed client outreach.',
    solutionCopy: 'Intelligent backend pipelines using webhooks, CRM syncs, and automated WhatsApp/Telegram routing.',
    deliverables: ['Automated Lead Pipeline', 'CRM & Sheet Bi-Sync', 'Instant WhatsApp & Telegram Alerts', 'Webhook Health Monitor'],
    ctaText: 'Automate workflows',
    benefitPoints: ['Sub-3-second execution', 'Server-side credential security', 'Automated retry handling']
  },
  {
    id: 'srv-6',
    title: 'Custom Telegram & WhatsApp Bots',
    headline: 'Instant Lead & Operations Bots',
    category: 'bots',
    painPoint: 'Unresponsive manual chat, slow FAQ replies, high support overhead.',
    solutionCopy: 'Command-driven Telegram and WhatsApp automation bots connected directly to your database.',
    deliverables: ['Command Control Menu', 'Live Database Lookups', 'Instant Team Notifications', 'Role-Based Access'],
    ctaText: 'Deploy custom bot',
    benefitPoints: ['Real-time lead alerts', 'Automated status updates', 'Webhook endpoint integration']
  },
  {
    id: 'srv-7',
    title: 'Admin & Operations Dashboards',
    headline: 'Custom Executive Control Portals',
    category: 'admin-ready',
    painPoint: 'Scattered spreadsheets, fragmented settings, unmonitored pipelines.',
    solutionCopy: 'Bespoke administrative dashboards with live KPI widgets, role-based access, and instant content controls.',
    deliverables: ['Role-Based Control Center', 'Real-Time Pipeline Analytics', 'Dynamic CMS Editor', 'Activity Audit Trail'],
    ctaText: 'Explore admin systems',
    benefitPoints: ['Tactile Soft-3D Bento layout', 'Real-time Supabase sync', 'Authenticated RBAC policies']
  },
  {
    id: 'srv-8',
    title: 'Technical SEO, AEO & Speed Optimization',
    headline: 'Core Web Vitals & Search Visibility',
    category: 'websites',
    painPoint: 'Poor search rankings, unindexed SPA pages, slow mobile LCP.',
    solutionCopy: 'In-depth technical SEO remediation, build-time pre-rendering, and structured JSON-LD schema.',
    deliverables: ['95+ Lighthouse Performance', 'JSON-LD Schema Graph', 'Pre-rendered Route Shells', 'Canonical & Sitemap Lock'],
    ctaText: 'Run technical audit',
    benefitPoints: ['Zero Layout Shift (CLS)', 'Fast mobile LCP', 'AI Engine (AEO/GEO) readiness']
  }
];

const defaultProjects: PortfolioProject[] = [
  {
    id: 'proj-1',
    title: 'Aurelia Fine Jewellery',
    type: 'Luxury E-Commerce & Catalog Showcase',
    category: 'websites',
    problem: 'High-ticket bridal jewellery buyers were bouncing from a slow, cluttered catalog template that failed to convey boutique craftsmanship on mobile.',
    solution: 'Built a fast React storefront with tactile Soft-3D product cards, high-resolution zoom, and direct WhatsApp concierge booking for private showroom visits.',
    result: '+160% growth in qualified showroom appointment bookings within the first 30 days and sub-1.2s mobile load times.',
    visualTag: 'websites',
    accentColor: '#6355E8',
    thumbnailUrl: '/assets/portfolio/jewellery-showcase.svg'
  },
  {
    id: 'proj-2',
    title: 'Vanguard Realty Portal',
    type: 'Real Estate Lead Engine & Telegram Bot',
    category: 'automations',
    problem: 'Paid ad leads were sitting in CSV exports for hours before sales executives called them, causing high drop-off to competing brokers.',
    solution: 'Engineered a high-converting property landing portal paired with an instant Telegram & WhatsApp dispatch bot that routes leads to agents in under 3 seconds.',
    result: 'Lead response time dropped from 4 hours to 45 seconds, increasing site-visit bookings by 180%.',
    visualTag: 'automations',
    accentColor: '#10B981',
    thumbnailUrl: '/assets/portfolio/realty-portal.svg'
  },
  {
    id: 'proj-3',
    title: 'Zenith Diagnostics & Clinics',
    type: 'Multi-Center Patient Booking Platform',
    category: 'apps',
    problem: 'Patients struggled to book lab tests or download diagnostic reports on mobile devices due to a legacy portal.',
    solution: 'Created a clean, accessible React booking application with 3-tap appointment scheduling, automated WhatsApp reminders, and instant report lookups.',
    result: '+135% increase in online test bookings and 55% reduction in front-desk phone volume.',
    visualTag: 'apps',
    accentColor: '#38BDF8',
    thumbnailUrl: '/assets/portfolio/diagnostics-app.svg'
  },
  {
    id: 'proj-4',
    title: 'Centurion Logistics Control Hub',
    type: 'B2B Operations & Dispatch Dashboard',
    category: 'admin-ready',
    problem: 'Operations managers tracked daily fleet bookings and client invoices across disconnected spreadsheets.',
    solution: 'Delivered a unified Soft-3D administrative control panel with live shipment status filters, automated PDF invoicing, and role-based team access.',
    result: 'Saved 18+ administrative hours per week and eliminated manual dispatch billing errors.',
    visualTag: 'admin-ready',
    accentColor: '#F59E0B',
    thumbnailUrl: '/assets/portfolio/logistics-hub.svg'
  }
];

const defaultTestimonials: Testimonial[] = [
  {
    id: 'test-1',
    quote: 'SamaXon delivered our interactive real estate landing portal and WhatsApp lead routing within 48 hours. Our sales team now receives inquiries on their phones the second a buyer submits the form.',
    author: 'Pranav Singhania',
    role: 'Managing Director',
    company: 'Singhania Realty Group',
    founderNote: true
  },
  {
    id: 'test-2',
    quote: 'We needed a clean, modern web platform and custom executive dashboard without waiting three months for a traditional agency. The 48-hour live preview convinced our partners immediately.',
    author: 'Amina Al-Sayed',
    role: 'Operations Director',
    company: 'Emirates Growth Partners',
    founderNote: false
  }
];

const defaultBlogs: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Why Sub-Second Mobile Load Speed Is the Highest-ROI Upgrade for Indian B2B & D2C Brands',
    excerpt: 'When prospects click your ad or search listing on mobile, every extra second of loading costs up to 20% of conversions.',
    content: 'Modern buyers evaluate your operational credibility within the first two seconds of landing on your website. Bloated themes, unoptimized scripts, and layout shifts quietly erode trust. Here is how our 48-hour engineering workflow strips away bloat and ships sub-second React architectures.',
    author: 'SamaXon Engineering',
    publishedAt: 'May 12, 2026',
    readTime: '4 min read'
  },
  {
    id: 'blog-2',
    title: 'Automating Lead Triage: Connecting Website Forms to Instant WhatsApp & Telegram Alerts',
    excerpt: 'Manual spreadsheet exports delay sales follow-ups. Learn how instant webhook pipelines close the response gap.',
    content: 'Speed-to-lead is the single biggest multiplier in service sales. When a prospect requests a quote, reaching out within 2 minutes versus 2 hours dramatically increases close rates. We break down our reliable webhook and bot architecture for zero-delay notifications.',
    author: 'Systems Architect',
    publishedAt: 'April 28, 2026',
    readTime: '5 min read'
  }
];

const defaultMedia: MediaAsset[] = [];
const defaultBotVisits: BotVisit[] = [];
const defaultAutomationLogs: AutomationLog[] = [];
const defaultActivityLogs: ActivityLog[] = [];

const defaultAdminUsers: AdminUser[] = [
  {
    id: 'usr-1',
    name: 'Studio Founder',
    email: 'contact@samaxon.site',
    role: 'Super Admin',
    status: 'Active',
    lastLogin: new Date().toISOString(),
    createdAt: '2026-01-10T09:00:00Z'
  }
];

const defaultWebsiteSettings: WebsiteSettings = {
  brandName: 'SamaXon Digital Solutions',
  logoUrl: 'S',
  logoType: 'monogram',
  logoText: 'S',
  faviconUrl: '/favicon.ico',
  contactEmail: 'contact@samaxon.site',
  supportEmail: 'support@samaxon.site',
  founderEmail: 'founder@samaxon.site',
  careersEmail: 'careers@samaxon.site',
  phoneWhatsapp: '+91 80768 74034',
  directPhone: '+91 80768 74034',
  cityRegion: 'Delhi-NCR, India · Global Delivery',
  telegramLink: 'https://t.me/samaxon_studio',
  linkedinLink: 'https://linkedin.com/company/samaxon',
  instagramLink: 'https://instagram.com/samaxon_studio',
  address: 'Sector 62, Noida, Delhi-NCR, Uttar Pradesh, India',
  defaultSeoTitle: 'SamaXon Digital Solutions | Custom Websites, Apps & AI Automations',
  defaultSeoDescription: 'Founder-led digital engineering studio in Delhi-NCR building custom high-speed websites, web apps, and AI automations with a 48-hour live working demo.',
  maintenanceMode: false,
  globalCtaText: 'Request 48h Live Demo',
  footerText: `© ${new Date().getFullYear()} SamaXon Digital Solutions. All rights reserved.`,
  statTotalProjects: '48h',
  statActiveClients: '95+',
  statTeamMembers: '51',
  statIndustriesServed: '100%',
  statYearsExperience: '24/7'
};

const defaultLegalPages = {
  privacy: {
    title: 'Privacy Policy',
    lastUpdated: 'March 1, 2026',
    content: 'SamaXon Digital Solutions respects your privacy. All diagnostic tools run locally in your browser whenever possible, and inquiry data submitted through our forms is encrypted and used strictly to prepare your requested project demo or audit report.'
  },
  terms: {
    title: 'Terms & Conditions',
    lastUpdated: 'March 1, 2026',
    content: 'By requesting a 48-hour live demo or commissioning a build with SamaXon Digital Solutions, project scope, milestone deliverables, and source-code ownership terms are documented transparently before production deployment.'
  },
  refund: {
    title: 'Delivery & Milestone Policy',
    lastUpdated: 'March 1, 2026',
    content: 'We demonstrate a working interactive direction within 48 hours of project alignment so you can validate quality and architecture before committing to full rollout milestones.'
  }
};

const defaultPageSections: PageSectionContent[] = [
  {
    id: 'sec-1',
    pageName: 'Home',
    sectionKey: 'hero',
    sectionTitle: 'Custom Websites, Apps & AI Automations — Live Demo in 48 Hours.',
    sectionSubtitle: 'Founder-Led Digital Engineering Studio · Delhi-NCR',
    content: 'SamaXon builds high-speed websites, custom web applications, and automated lead workflows for founders who want direct engineering execution without agency bloat.',
    ctaText: 'Request 48h Live Demo',
    ctaLink: '/contact',
    displayOrder: 1,
    isVisible: true
  }
];

export function initializeDatabase() {
  try {
    const rawLeads = localStorage.getItem('samaxon_leads');
    if (rawLeads) {
      const parsed = JSON.parse(rawLeads);
      if (Array.isArray(parsed)) {
        const filtered = parsed.filter((l: any) => !['lead-1', 'lead-2', 'lead-3', 'lead-4', 'lead-5'].includes(l.id));
        localStorage.setItem('samaxon_leads', JSON.stringify(filtered));
      }
    } else {
      localStorage.setItem('samaxon_leads', JSON.stringify([]));
    }
  } catch {}

  try {
    const rawApps = localStorage.getItem('samaxon_career_applications');
    if (rawApps) {
      const parsed = JSON.parse(rawApps);
      if (Array.isArray(parsed)) {
        const filtered = parsed.filter((a: any) => !['app-1', 'app-2', 'app-3'].includes(a.id));
        localStorage.setItem('samaxon_career_applications', JSON.stringify(filtered));
      }
    } else {
      localStorage.setItem('samaxon_career_applications', JSON.stringify([]));
    }
  } catch {}

  if (!localStorage.getItem('samaxon_services')) {
    localStorage.setItem('samaxon_services', JSON.stringify(defaultServices));
  }
  if (!localStorage.getItem('samaxon_portfolio_projects')) {
    localStorage.setItem('samaxon_portfolio_projects', JSON.stringify(defaultProjects));
  }
  if (!localStorage.getItem('samaxon_testimonials')) {
    localStorage.setItem('samaxon_testimonials', JSON.stringify(defaultTestimonials));
  }
  if (!localStorage.getItem('samaxon_blogs')) {
    localStorage.setItem('samaxon_blogs', JSON.stringify(defaultBlogs));
  }
  if (!localStorage.getItem('samaxon_media')) {
    localStorage.setItem('samaxon_media', JSON.stringify(defaultMedia));
  }
  if (!localStorage.getItem('samaxon_bot_visits')) {
    localStorage.setItem('samaxon_bot_visits', JSON.stringify(defaultBotVisits));
  }
  if (!localStorage.getItem('samaxon_automation_logs')) {
    localStorage.setItem('samaxon_automation_logs', JSON.stringify(defaultAutomationLogs));
  }
  if (!localStorage.getItem('samaxon_activity_logs')) {
    localStorage.setItem('samaxon_activity_logs', JSON.stringify(defaultActivityLogs));
  }
  if (!localStorage.getItem('samaxon_admin_users')) {
    localStorage.setItem('samaxon_admin_users', JSON.stringify(defaultAdminUsers));
  }
  if (!localStorage.getItem('samaxon_website_settings')) {
    localStorage.setItem('samaxon_website_settings', JSON.stringify(defaultWebsiteSettings));
  }
  if (!localStorage.getItem('samaxon_legal_pages')) {
    localStorage.setItem('samaxon_legal_pages', JSON.stringify(defaultLegalPages));
  }
  if (!localStorage.getItem('samaxon_page_sections')) {
    localStorage.setItem('samaxon_page_sections', JSON.stringify(defaultPageSections));
  }
}

export function logActivity(adminName: string, role: string, actionType: string, entityType: string, entityId: string, description: string, metadata?: string) {
  const logs: ActivityLog[] = JSON.parse(localStorage.getItem('samaxon_activity_logs') || '[]');
  const newLog: ActivityLog = {
    id: `act-${Date.now()}`,
    adminUserName: adminName,
    adminUserRole: role,
    actionType,
    entityType,
    entityId,
    description,
    metadata,
    createdAt: new Date().toISOString()
  };
  logs.unshift(newLog);
  localStorage.setItem('samaxon_activity_logs', JSON.stringify(logs));
}
