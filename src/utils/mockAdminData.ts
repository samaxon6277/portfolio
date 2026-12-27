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
  { id: 'custom-websites', title: 'Custom Websites', headline: 'Fast, mobile-first business websites engineered to turn visitors into inquiries.', category: 'Build', painPoint: 'Slow templates and weak mobile conversion.', solutionCopy: 'Hand-crafted React & TypeScript websites tailored to your brand positioning, speed, local SEO structure, and direct WhatsApp or form conversions.', deliverables: ['48-Hour Live Staging Demo', 'Mobile-First Responsive UI', 'Technical SEO & Schema Markup', '100% Source Code Ownership'], ctaText: 'Request Demo (From ₹15,000)', benefitPoints: ['From ₹15,000', 'Typical range: ₹15,000 – ₹30,000', '48h live demo · 7–10 days to launch'] },
  { id: 'web-mobile-apps', title: 'Web & Mobile Apps', headline: 'Custom dashboards, client portals, SaaS MVPs, and installable mobile apps.', category: 'Build', painPoint: 'Manual spreadsheets and disconnected legacy tools.', solutionCopy: 'Full-stack React, TypeScript, Node.js, and mobile-ready applications with real authentication, role-based access, payments, and scalable architecture.', deliverables: ['48-Hour Interactive Prototype', 'Admin Dashboard & Database', 'Razorpay/UPI/Stripe Integrations', 'Role-Based Security & PWA'], ctaText: 'Request Demo (From ₹35,000)', benefitPoints: ['Web Systems: From ₹35,000', 'Mobile Apps: From ₹80,000', '48h prototype · 3–6 weeks'] },
  { id: 'ai-automation', title: 'AI & Workflow Automation', headline: 'Connect forms, CRM, Sheets, and AI agents to cut manual repetitive busywork.', category: 'Automate', painPoint: 'Leads lost to slow manual follow-ups and repetitive data entry.', solutionCopy: 'Reliable automated pipelines and custom AI assistants that qualify inquiries, sync records across Google Sheets & CRMs, and trigger instant follow-ups 24/7.', deliverables: ['CRM, Email & Sheets Sync', 'AI Inquiry Qualifiers', 'Automated Quote & Follow-Up Flows', 'Webhook Monitoring'], ctaText: 'Get This Service', benefitPoints: ['Custom quote', '48h workflow proof · 1–2 weeks to live'] },
  { id: 'bots-chatbots', title: 'WhatsApp, Chatbots & Telegram Bots', headline: 'Instant 24/7 replies, lead alerts, FAQ bots, and order updates where customers chat.', category: 'Automate', painPoint: 'Missed inquiries outside business hours.', solutionCopy: 'Custom-built WhatsApp bots, website FAQ chatbots, and Telegram alert bots that answer questions, capture leads, and route urgent inquiries straight to your phone.', deliverables: ['WhatsApp Inquiry & Follow-Up Flows', 'Website FAQ Chatbots', 'Telegram Lead & Error Alert Bots', 'Human Handover Anytime'], ctaText: 'Get This Service', benefitPoints: ['Custom quote', '48h flow preview · 5–12 days to launch'] },
  { id: 'seo', title: 'SEO & Search Visibility', headline: 'Rank higher on Google with clean technical, on-page, and local SEO foundations.', category: 'Grow & Audit', painPoint: 'Low organic visibility despite a live website.', solutionCopy: 'Structured keyword architecture, technical SEO fixes, schema markup, fast page performance, and local search optimization.', deliverables: ['Technical SEO & Sitemap Fixes', 'Local SEO & JSON-LD Schema', 'On-Page Content Hierarchy', 'Clear Visibility Roadmap'], ctaText: 'Get This Service', benefitPoints: ['Custom quote', 'Audit in 3–5 days'] },
  { id: 'booking-systems', title: 'Booking & Scheduling Systems', headline: 'Let customers pick slots, pay deposits, and receive instant confirmations online.', category: 'Build', painPoint: 'Manual phone & WhatsApp slot juggling.', solutionCopy: 'Custom appointment, reservation, and inquiry calendars with automated reminders and admin management.', deliverables: ['Real-Time Slot Availability', 'WhatsApp & Email Reminders', 'Optional UPI/Razorpay Deposits', 'Admin Scheduling Dashboard'], ctaText: 'Request Demo', benefitPoints: ['Custom quote', '48h interactive demo · 1–3 weeks'] },
  { id: 'gbp-setup', title: 'Google Business Profile Setup', headline: 'Get found on Google Maps with a fully optimized, verified business listing.', category: 'Grow & Audit', painPoint: 'Missing or incomplete Google Maps presence.', solutionCopy: 'End-to-end Google Business Profile creation and optimization including categories, service areas, hours, descriptions, and review-capture setup.', deliverables: ['Profile Creation & Categories', 'Keyword-Aligned Description', 'Verification Guidance', 'Review QR & Link Setup'], ctaText: 'Get This Service', benefitPoints: ['Custom quote', '3–7 days setup'] },
  { id: 'gbp-audit', title: 'Google Business Profile Audit', headline: 'Find exactly why competitors outrank you on Google Maps and fix the gaps.', category: 'Grow & Audit', painPoint: 'Local competitors capturing Maps calls.', solutionCopy: 'Deep competitor comparison reviewing categories, keywords, reviews, photos, and ranking blockers with a clear prioritized checklist.', deliverables: ['Competitor Benchmarking', 'Category & Attribute Review', 'Review & Keyword Gap Report', 'Prioritized Action Checklist'], ctaText: 'Get This Service', benefitPoints: ['Custom quote', 'Action checklist in 2–3 business days'] },
  { id: 'website-audit', title: 'Website Audit (SEO, Speed & Security)', headline: 'Uncover Core Web Vitals bottlenecks, SEO gaps, and security header issues.', category: 'Grow & Audit', painPoint: 'Slow loading, poor rankings, or missing security headers.', solutionCopy: 'Technical diagnostic audit covering performance, SEO, security headers, mobile UX, and schema — with optional 48-hour engineering remediation.', deliverables: ['SEO, Speed & Security Diagnostics', 'Core Web Vitals Breakdown', 'Actionable Fix Roadmap', 'Optional 48h Remediation'], ctaText: 'Run Free Audit', benefitPoints: ['Free browser analyzer', 'Custom fix quote'] },
  { id: 'graphic-design', title: 'Graphic Design', headline: 'Clean logos, social creatives, posters, banners, flyers, and visiting cards.', category: 'Design', painPoint: 'Inconsistent visuals hurting brand credibility.', solutionCopy: 'Brand-aligned logos, posters, banners, flyers, visiting cards, and social media post templates crafted for crisp digital and print output.', deliverables: ['Custom Logo & Brand Marks', 'Posters, Banners & Flyers', 'Visiting Cards & Print Ready Files', 'Social Media Post Templates'], ctaText: 'Get This Service', benefitPoints: ['Custom quote', 'First concepts in 48–72 hours'] },
  { id: 'digital-solutions', title: 'Complete End-to-End Digital Solutions', headline: 'Branding, website/app, booking, bots, SEO & GBP under one founder-led team.', category: 'End-to-End', painPoint: 'Managing multiple disconnected freelancers and agencies.', solutionCopy: 'Complete digital stack covering design, custom web/app build, booking, WhatsApp/AI automation, SEO, and Google Business Profile under one team.', deliverables: ['Branding & Graphic Design', 'Custom Website / App Build', 'Booking & Bot Automations', 'SEO & GBP Setup'], ctaText: 'Get This Service', benefitPoints: ['Custom phased quote', '48h initial preview'] },
];

const defaultProjects: PortfolioProject[] = [];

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
