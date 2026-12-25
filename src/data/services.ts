import type { LucideIcon } from 'lucide-react';
import {
  Globe,
  Smartphone,
  Cpu,
  MessageSquare,
  TrendingUp,
  Calendar,
  MapPin,
  Radar,
  ShieldCheck,
  Palette,
  Layers,
} from 'lucide-react';

export interface ServiceItem {
  id: string;
  number: string;
  category: 'Build' | 'Automate' | 'Grow & Audit' | 'Design' | 'End-to-End';
  title: string;
  shortTitle: string;
  benefit: string;
  summary: string;
  priceLabel: string;
  priceNote?: string;
  icon: LucideIcon;
  pillStyle: 'soft-pill-indigo' | 'soft-pill-sky' | 'soft-pill-mint';
  accent: string;
  shadow: string;
  image: string;
  imageAlt: string;
  bestFor: string;
  included: string[];
  timeline: string;
  ctaLabel: string;
  ctaService: string;
  secondaryLink?: {
    label: string;
    to: string;
  };
  featuredWide?: boolean;
}

export const ALL_SERVICES: ServiceItem[] = [
  {
    id: 'custom-websites',
    number: '01',
    category: 'Build',
    title: 'Custom Websites',
    shortTitle: 'Custom Websites',
    benefit: 'Fast, mobile-first business websites engineered to turn visitors into inquiries.',
    summary:
      'Hand-crafted React & TypeScript websites tailored to your brand positioning, Core Web Vitals speed, local SEO structure, and direct WhatsApp or form conversions.',
    priceLabel: 'From ₹15,000',
    priceNote: 'Typical range: ₹15,000 – ₹30,000',
    icon: Globe,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/images/services/custom-websites.webp',
    imageAlt:
      'Deep-blue 3D frosted-glass browser mockup showing a custom responsive website bento layout',
    bestFor:
      'Founders, clinics, hospitality venues, architecture studios, and local businesses outgrowing slow templates.',
    included: [
      '48-Hour clickable live staging demo before commitment',
      'Custom responsive UI with clean mobile-first typography',
      'Technical SEO, semantic headings & Schema.org markup',
      'Direct WhatsApp, call & instant lead capture flows',
      '100% source code & custom domain ownership handover',
    ],
    timeline: '48h live demo · 7–10 days to launch',
    ctaLabel: 'Request Demo',
    ctaService: 'Custom Business Website',
  },
  {
    id: 'web-mobile-apps',
    number: '02',
    category: 'Build',
    title: 'Web & Mobile Apps',
    shortTitle: 'Web & Mobile Apps',
    benefit: 'Custom dashboards, client portals, SaaS MVPs, and installable mobile apps.',
    summary:
      'Full-stack React, TypeScript, Node.js, and mobile-ready applications with real authentication, role-based access, payments, and clean scalable architecture.',
    priceLabel: 'From ₹80,000',
    priceNote: 'Custom web systems from ₹35,000',
    icon: Smartphone,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/images/services/web-mobile-apps.webp',
    imageAlt:
      'Floating glass smartphones and tablet dashboard showcasing custom web and mobile app interfaces',
    bestFor:
      'Growing teams needing custom client portals, multi-role SaaS dashboards, or customer-facing mobile apps.',
    included: [
      '48-Hour interactive architecture & UI prototype',
      'Custom frontend, admin dashboard & database schema',
      'Razorpay, UPI, Stripe & third-party API integrations',
      'Role-based security & installable PWA / mobile builds',
    ],
    timeline: '48h prototype · 3–6 weeks to production',
    ctaLabel: 'Request Demo',
    ctaService: 'Web & Mobile App',
  },
  {
    id: 'ai-automation',
    number: '03',
    category: 'Automate',
    title: 'AI & Workflow Automation',
    shortTitle: 'AI Automation',
    benefit: 'Connect forms, CRM, Sheets, and AI agents to cut manual repetitive busywork.',
    summary:
      'Reliable automated pipelines and custom AI assistants that qualify inquiries, sync records across Google Sheets & CRMs, and trigger instant follow-ups 24/7.',
    priceLabel: 'Custom quote',
    icon: Cpu,
    pillStyle: 'soft-pill-mint',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)',
    image: '/images/services/ai-automation.webp',
    imageAlt:
      'Connected translucent workflow nodes orbiting a central AI prism illustrating automated business pipelines',
    bestFor:
      'Sales-driven teams losing leads to slow manual follow-ups, scattered spreadsheets, or repetitive admin steps.',
    included: [
      'Automated CRM, email & Google Sheets lead syncing',
      'Custom AI inquiry qualifiers & internal knowledge bots',
      'Automated quote, invoice & follow-up message flows',
      'Webhook monitoring with zero locked agency markup',
    ],
    timeline: '48h workflow proof · 1–2 weeks to live',
    ctaLabel: 'Get This Service',
    ctaService: 'AI & Workflow Automation',
  },
  {
    id: 'bots-chatbots',
    number: '04',
    category: 'Automate',
    title: 'WhatsApp, Chatbots & Telegram Bots',
    shortTitle: 'WhatsApp & Telegram Bots',
    benefit: 'Instant 24/7 replies, lead alerts, FAQ bots, and order updates where customers chat.',
    summary:
      'Custom-built WhatsApp bots, website AI chatbots, and Telegram alert bots that answer questions, capture qualified leads, and route urgent inquiries straight to your phone.',
    priceLabel: 'Custom quote',
    icon: MessageSquare,
    pillStyle: 'soft-pill-mint',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)',
    image: '/images/services/bots-chatbots.webp',
    imageAlt:
      'Isometric dark-glass smartphone surrounded by floating chat bubbles representing WhatsApp, website chatbots, and Telegram bots',
    bestFor:
      'Clinics, real estate teams, stores, and service brands handling high inquiry volume on WhatsApp & Telegram.',
    included: [
      'WhatsApp automated inquiry & follow-up bot flows',
      'Website AI chatbots trained on your services & FAQs',
      'Instant Telegram lead, booking & error alert bots',
      'Direct handover to your human team anytime',
    ],
    timeline: '48h flow preview · 5–12 days to launch',
    ctaLabel: 'Get This Service',
    ctaService: 'WhatsApp Bots, Chatbots & Telegram Bots',
  },
  {
    id: 'seo',
    number: '05',
    category: 'Grow & Audit',
    title: 'SEO & Search Visibility',
    shortTitle: 'SEO',
    benefit: 'Rank higher on Google with clean technical, on-page, and local SEO foundations.',
    summary:
      'Structured keyword architecture, technical SEO fixes, schema markup, fast page performance, and local search optimization built to bring steady organic inquiries.',
    priceLabel: 'Custom quote',
    icon: TrendingUp,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/images/services/seo.webp',
    imageAlt:
      'Glass analytics card with upward growth curve, ranking bars, and magnifying lens depicting SEO performance',
    bestFor:
      'Local businesses, clinics, and B2B brands relying on consistent organic traffic instead of constant ad spend.',
    included: [
      'Technical SEO, metadata, sitemap & crawl fixes',
      'Local SEO & structured JSON-LD Schema.org setup',
      'On-page content structure & internal link hierarchy',
      'Clear ranking & search visibility roadmap',
    ],
    timeline: 'Audit in 3–5 days · ongoing or one-time setup',
    ctaLabel: 'Get This Service',
    ctaService: 'SEO & Search Visibility',
  },
  {
    id: 'booking-systems',
    number: '06',
    category: 'Build',
    title: 'Booking & Scheduling Systems',
    shortTitle: 'Booking Systems',
    benefit: 'Let customers pick slots, pay deposits, and receive instant confirmations online.',
    summary:
      'Custom appointment, reservation, and inquiry calendars built for clinics, salons, resorts, studios, and consultants — with automated reminders and admin management.',
    priceLabel: 'Custom quote',
    icon: Calendar,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/images/services/booking-systems.webp',
    imageAlt:
      'Translucent glass calendar grid with highlighted time slots and confirmation check badge for online booking systems',
    bestFor:
      'Clinics, hotels, venues, fitness studios, salons, and consultants tired of manual phone scheduling.',
    included: [
      'Real-time slot availability & multi-staff calendars',
      'Automated WhatsApp & email booking confirmations',
      'Optional UPI, Razorpay or Stripe advance deposits',
      'Clean admin dashboard to manage & reschedule bookings',
    ],
    timeline: '48h interactive demo · 1–3 weeks to launch',
    ctaLabel: 'Request Demo',
    ctaService: 'Booking & Scheduling System',
  },
  {
    id: 'gbp-setup',
    number: '07',
    category: 'Grow & Audit',
    title: 'Google Business Profile Setup',
    shortTitle: 'GBP Setup',
    benefit: 'Get found on Google Maps with a fully optimized, verified business listing.',
    summary:
      'End-to-end Google Business Profile creation and optimization including categories, service areas, hours, descriptions, photo guidelines, and review-capture setup.',
    priceLabel: 'Custom quote',
    icon: MapPin,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/images/services/gbp-setup.webp',
    imageAlt:
      '3D dark-blue grid map with glowing location pin and verified business listing card for Google Business Profile setup',
    bestFor:
      'New or unoptimized local businesses, clinics, shops, and agencies wanting stronger local Google Maps calls.',
    included: [
      'Complete profile creation, categories & service area setup',
      'Keyword-aligned description, services & attribute tuning',
      'Verification guidance & NAP consistency checks',
      'Direct Google review QR & link setup for customers',
    ],
    timeline: '3–7 days setup & verification guidance',
    ctaLabel: 'Get This Service',
    ctaService: 'Google Business Profile Setup',
  },
  {
    id: 'gbp-audit',
    number: '08',
    category: 'Grow & Audit',
    title: 'Google Business Profile Audit',
    shortTitle: 'GBP Audit',
    benefit: 'Spot missing ranking signals, weak categories, and visibility gaps holding you back.',
    summary:
      'A practical diagnostic review of your existing Google Business Profile compared against local competitors — with an itemized checklist of fixes to boost calls and directions.',
    priceLabel: 'Ask for quote',
    icon: Radar,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/images/services/gbp-audit.webp',
    imageAlt:
      'Glass diagnostic radar grid over a local map with glowing pin markers and checklist representing a Google Business Profile audit',
    bestFor:
      'Existing local businesses whose Google Maps profile gets fewer calls, views, or top-3 rankings than competitors.',
    included: [
      'Category, keyword & service-area gap inspection',
      'Review velocity, photo & Q&A trust audit',
      'Local competitor comparison & ranking blockers',
      'Prioritized action checklist ready to execute',
    ],
    timeline: 'Report delivered in 2–3 business days',
    ctaLabel: 'Ask for Quote',
    ctaService: 'Google Business Profile Audit',
  },
  {
    id: 'website-audit',
    number: '09',
    category: 'Grow & Audit',
    title: 'Website Audit (SEO, Speed & Security)',
    shortTitle: 'Website Audit',
    benefit: 'Uncover Core Web Vitals, SEO, mobile UX, and security issues slowing conversions.',
    summary:
      'Start with our free browser analyzer or request a manual engineering audit covering loading bottlenecks, technical SEO, accessibility, HTTPS headers, and AEO readiness.',
    priceLabel: 'Free tool · Custom fix quote',
    icon: ShieldCheck,
    pillStyle: 'soft-pill-mint',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)',
    image: '/images/services/website-audit.webp',
    imageAlt:
      'Diagnostic dashboard with glowing speed, SEO, and health gauges beside a glass security shield representing a website audit',
    bestFor:
      'Businesses with slow, outdated, or low-converting websites wanting clear proof before investing in fixes.',
    included: [
      'SEO, metadata, schema & crawlability check',
      'Speed, image weight & Core Web Vitals review',
      'Security headers, SSL & mobile layout diagnostics',
      'Clear prioritized fix plan with optional implementation',
    ],
    timeline: 'Instant self-audit · 48h manual engineering report',
    ctaLabel: 'Get This Service',
    ctaService: 'Website Audit (SEO, Speed & Security)',
    secondaryLink: {
      label: 'Run Free Analyzer',
      to: '/tools/analyzer',
    },
  },
  {
    id: 'graphic-design',
    number: '10',
    category: 'Design',
    title: 'Graphic Designing',
    shortTitle: 'Graphic Designing',
    benefit: 'Scroll-stopping logos, posters, banners, social creatives, and brand print basics.',
    summary:
      'Clean, cohesive brand visuals designed for both digital feeds and print — covering logo design, promotional posters, web banners, social media post packs, visiting cards, and flyers.',
    priceLabel: 'Custom quote',
    icon: Palette,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/images/services/graphic-design.webp',
    imageAlt:
      'Floating glass artboards, geometric poster cards, social post tiles, color swatch fan, and glowing vector pen tool for graphic design',
    bestFor:
      'Startups, local brands, clinics, events, and creators needing crisp consistent visuals across online and print.',
    included: [
      'Custom logo design & basic brand color/font pairing',
      'Poster design, promotional flyers & visiting cards',
      'Website banners, ad creatives & cover graphics',
      'Social media post & carousel templates ready to post',
    ],
    timeline: 'First concepts in 48–72 hours',
    ctaLabel: 'Get This Service',
    ctaService: 'Graphic Designing',
  },
  {
    id: 'digital-solutions',
    number: '11',
    category: 'End-to-End',
    title: 'Complete End-to-End Digital Solutions',
    shortTitle: 'Complete Digital Solutions',
    benefit: 'One trusted partner for design, websites, apps, bots, SEO, maps, and growth.',
    summary:
      'Combine everything under one founder-led roof — brand visuals, custom web or app builds, online bookings, WhatsApp & AI automation, SEO, Google Business Profile, and ongoing optimization.',
    priceLabel: 'Custom quote',
    icon: Layers,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/images/services/digital-solutions.webp',
    imageAlt:
      'Orbiting glass modules for web, mobile, analytics, security, chat, calendar, and design around a central digital core',
    bestFor:
      'Businesses launching fresh or upgrading their entire online presence without juggling multiple freelancers.',
    included: [
      'Unified branding, graphic design & custom web/app build',
      'Booking flows, WhatsApp/Telegram bots & AI automation',
      'SEO, website audit & Google Business Profile setup',
      'Direct founder contact & 100% ownership handover',
    ],
    timeline: 'Custom phased roadmap · 48h initial preview',
    ctaLabel: 'Request Demo',
    ctaService: 'Complete End-to-End Digital Solution',
    featuredWide: true,
  },
];
