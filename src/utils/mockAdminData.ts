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
    title: 'Custom Websites',
    headline: 'High-Speed Conversion Websites & Storefronts',
    category: 'websites',
    painPoint: 'Slow page-builder templates, weak mobile conversion, and generic layouts.',
    solutionCopy: 'Custom-engineered React & TypeScript websites with Tactile Soft-3D UI, sub-second mobile load times, and built-in SEO/AEO/GEO architecture.',
    deliverables: ['48-Hour Live Prototype', 'Lighthouse 95+ Core Web Vitals', 'Tactile Soft-3D Responsive UI', '100% Source Code Ownership'],
    ctaText: 'Request 48h Demo (From ₹15,000)',
    benefitPoints: ['Zero page-builder bloat', 'Pre-rendered SEO & JSON-LD Schema', 'Direct WhatsApp & CRM lead capture']
  },
  {
    id: 'srv-2',
    title: 'Web & Mobile Apps',
    headline: 'Full-Stack Web Apps, Portals & Installable PWAs',
    category: 'apps',
    painPoint: 'Disconnected spreadsheets, clunky legacy portals, and slow mobile workflows.',
    solutionCopy: 'Custom full-stack web applications, booking engines, client portals, and standalone installable PWAs powered by React, TypeScript, and Supabase.',
    deliverables: ['Custom Supabase Database & Auth', 'Standalone Installable PWA', 'Executive Admin Dashboard', 'Role-Based Access Control'],
    ctaText: 'Scope Custom App (From ₹80,000)',
    benefitPoints: ['Real-time database sync', '60fps native-grade interactions', 'Complete repository & DB ownership']
  },
  {
    id: 'srv-3',
    title: 'AI & Workflow Automations',
    headline: 'Instant Lead Routing, Bots & CRM Pipelines',
    category: 'automations',
    painPoint: 'Manual data entry, delayed sales follow-ups, and leads cold in CSV exports.',
    solutionCopy: 'Automated webhook pipelines, WhatsApp & Telegram lead dispatch bots, and AI triage workflows that connect your website directly to your sales team.',
    deliverables: ['Instant WhatsApp & Telegram Alerts', 'CRM & Google Sheets Bi-Sync', 'Automated Lead Qualification', 'Webhook Delivery Monitoring'],
    ctaText: 'Automate Pipeline (From ₹35,000)',
    benefitPoints: ['Sub-3-second lead notifications', 'Zero per-task SaaS markup', 'Server-side credential security']
  }
];

const defaultProjects: PortfolioProject[] = [
  {
    id: 'proj-1',
    title: 'Event Venue & Banquet Booking Platform',
    type: 'Interactive Menu Estimator & Slot Inquiry Engine',
    category: 'websites',
    problem: 'Event planners relied on static PDF brochures with no instant per-plate package estimator or date availability flow.',
    solution: 'Built an interactive venue showcase with live per-plate menu configuration, guest capacity filtering, and instant WhatsApp booking dispatch.',
    result: 'Streamlined event budget estimation on mobile with direct inquiry routing and 100% code ownership.',
    visualTag: 'websites',
    accentColor: '#6355E8',
    thumbnailUrl: '/assets/portfolio/jewellery-showcase.svg'
  },
  {
    id: 'proj-2',
    title: 'Boutique Resort Direct Booking Showcase',
    type: 'Mobile-First Room Comparison & Tariff Calculator',
    category: 'websites',
    problem: 'Uncompressed gallery pages and third-party OTA commissions reduced direct reservation inquiries.',
    solution: 'Engineered a fast React resort web app with room category comparisons, seasonal tariff estimation, and direct WhatsApp concierge booking.',
    result: 'Sub-second mobile gallery browsing and commission-free direct guest reservation capture.',
    visualTag: 'websites',
    accentColor: '#10B981',
    thumbnailUrl: '/assets/portfolio/realty-portal.svg'
  },
  {
    id: 'proj-3',
    title: 'Clinic & Fitness Studio Slot Scheduler',
    type: 'Multi-Tier Membership & Appointment Booking App',
    category: 'apps',
    problem: 'Trial pass registrations and consultation bookings were coordinated manually across phone calls and scattered chats.',
    solution: 'Created a structured booking web application with 3-tap slot selection, membership tier comparison, and automated team alerts.',
    result: 'Automated appointment intake with real-time admin dashboard visibility.',
    visualTag: 'apps',
    accentColor: '#38BDF8',
    thumbnailUrl: '/assets/portfolio/diagnostics-app.svg'
  }
];

const defaultTestimonials: Testimonial[] = [];

const defaultBlogs: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Why Sub-Second Mobile Load Speed Is the Highest-ROI Upgrade for Indian B2B & D2C Brands',
    excerpt: 'When prospects click your ad or search listing on mobile, every extra second of loading costs up to 20% of conversions.',
    content: 'Modern buyers evaluate your operational credibility within the first two seconds of landing on your website. Bloated themes, unoptimized scripts, and layout shifts quietly erode trust. Here is how our 48-hour engineering workflow strips away bloat and ships sub-second React architectures.',
    author: 'Salman Khan · SamaXon Engineering',
    publishedAt: 'May 12, 2026',
    readTime: '4 min read'
  },
  {
    id: 'blog-2',
    title: 'Automating Lead Triage: Connecting Website Forms to Instant WhatsApp & Telegram Alerts',
    excerpt: 'Manual spreadsheet exports delay sales follow-ups. Learn how instant webhook pipelines close the response gap.',
    content: 'Speed-to-lead is the single biggest multiplier in service sales. When a prospect requests a quote, reaching out within 2 minutes versus 2 hours dramatically increases close rates. We break down our reliable webhook and bot architecture for zero-delay notifications.',
    author: 'Salman Khan · SamaXon Engineering',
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
    name: 'Salman Khan',
    email: 'samkhan4562@gmail.com',
    role: 'Super Admin',
    status: 'Active',
    lastLogin: new Date().toISOString(),
    createdAt: '2026-01-10T09:00:00Z'
  }
];

const defaultWebsiteSettings: WebsiteSettings = {
  brandName: 'SamaXon Digital Solutions',
  logoUrl: '/assets/brand/samaxon-logo.webp?v=5',
  logoType: 'image',
  logoText: 'SamaXon',
  faviconUrl: '/favicon.png?v=5',
  contactEmail: 'samaxonofficial@gmail.com',
  supportEmail: 'samaxonofficial@gmail.com',
  founderEmail: 'samaxonofficial@gmail.com',
  careersEmail: 'samaxonofficial@gmail.com',
  phoneWhatsapp: '+91 80768 74034',
  directPhone: '+91 80768 74034',
  cityRegion: 'Delhi-NCR, India · Global Remote Delivery',
  telegramLink: 'https://t.me/samaxon_studio',
  linkedinLink: 'https://www.linkedin.com/in/mohd-samar-97782a458/',
  instagramLink: 'https://www.instagram.com/samaxon.digital/',
  address: 'Delhi-NCR, India (Remote-First Engineering Studio)',
  defaultSeoTitle: 'SamaXon Digital Solutions | Custom Websites, Web Apps & AI',
  defaultSeoDescription: 'Founder-led digital engineering studio in Delhi-NCR building custom high-speed websites, web apps, and AI automations with a 48-hour live working demo.',
  maintenanceMode: false,
  globalCtaText: 'Request 48h Live Demo',
  footerText: `© ${new Date().getFullYear()} SamaXon Digital Solutions. All rights reserved.`,
  statTotalProjects: '48h Demo',
  statActiveClients: '95+ Score',
  statTeamMembers: '12 Tools',
  statIndustriesServed: '100% Code',
  statYearsExperience: 'Direct'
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

  try {
    const existingServicesRaw = localStorage.getItem('samaxon_services');
    const existingServices = existingServicesRaw ? JSON.parse(existingServicesRaw) : null;
    if (!existingServices || !Array.isArray(existingServices) || existingServices.length > 5) {
      localStorage.setItem('samaxon_services', JSON.stringify(defaultServices));
    }
  } catch {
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
  try {
    const rawSettings = localStorage.getItem('samaxon_website_settings');
    if (!rawSettings) {
      localStorage.setItem('samaxon_website_settings', JSON.stringify(defaultWebsiteSettings));
    } else {
      const parsed = JSON.parse(rawSettings);
      let mutated = false;
      if (parsed.address && parsed.address.includes('Sector 62')) {
        parsed.address = defaultWebsiteSettings.address;
        parsed.contactEmail = defaultWebsiteSettings.contactEmail;
        mutated = true;
      }
      const isLegacyEmail = (val: unknown) =>
        typeof val === 'string' &&
        (val.toLowerCase().includes('sankhan') ||
          val.toLowerCase().includes('samkhan') ||
          val.toLowerCase().includes('samaxon.official'));
      if (isLegacyEmail(parsed.contactEmail)) {
        parsed.contactEmail = 'samaxonofficial@gmail.com';
        mutated = true;
      }
      if (isLegacyEmail(parsed.supportEmail)) {
        parsed.supportEmail = 'samaxonofficial@gmail.com';
        mutated = true;
      }
      if (isLegacyEmail(parsed.founderEmail)) {
        parsed.founderEmail = 'samaxonofficial@gmail.com';
        mutated = true;
      }
      if (isLegacyEmail(parsed.careersEmail)) {
        parsed.careersEmail = 'samaxonofficial@gmail.com';
        mutated = true;
      }
      if (mutated) {
        localStorage.setItem('samaxon_website_settings', JSON.stringify(parsed));
      }
    }
  } catch {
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
