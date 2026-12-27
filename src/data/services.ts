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
  category: 'Build' | 'Automate' | 'SEO & Maps' | 'Audit' | 'Design' | 'End-to-End';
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
    benefit: 'Fast, mobile-first business websites designed to turn visitors into inquiries.',
    summary:
      'Custom React & TypeScript websites built around your brand, mobile loading speed, search-friendly page structure, and direct WhatsApp or form inquiries.',
    priceLabel: 'From ₹15,000',
    icon: Globe,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/assets/services/custom-websites.jpg',
    imageAlt:
      'Deep-blue 3D frosted-glass browser mockup showing a custom responsive website layout',
    bestFor:
      'Founders, clinics, hospitality venues, architecture studios, and local businesses outgrowing slow templates.',
    included: [
      '48-hour clickable live preview before kickoff',
      'Custom responsive design with clean mobile typography',
      'Search-friendly titles, headings & structured page data',
      'Direct WhatsApp, call & instant lead capture forms',
      'Full source code & domain handover to your account',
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
    benefit: 'Custom dashboards, client portals, SaaS products, and mobile-ready apps.',
    summary:
      'Full-stack React, TypeScript, Node.js, and mobile-ready applications with user sign-in, role-based access, payments, and clean maintainable structure.',
    priceLabel: 'From ₹80,000',
    priceNote: 'Simpler web systems from ₹35,000 · Full web & mobile apps from ₹80,000',
    icon: Smartphone,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/assets/services/web-mobile-apps.jpg',
    imageAlt:
      'Floating glass smartphones and tablet dashboard showcasing custom web and mobile app interfaces',
    bestFor:
      'Growing teams needing custom client portals, multi-role SaaS dashboards, or customer-facing mobile apps.',
    included: [
      '48-hour interactive screen & flow prototype',
      'Custom frontend, admin dashboard & database setup',
      'Razorpay, UPI, Stripe & third-party service integrations',
      'User sign-in, permissions & mobile-ready builds',
    ],
    timeline: '48h prototype · 3–6 weeks to launch',
    ctaLabel: 'Discuss Scope',
    ctaService: 'Web & Mobile App',
  },
  {
    id: 'ai-automation',
    number: '03',
    category: 'Automate',
    title: 'AI & Workflow Automation',
    shortTitle: 'AI Automation',
    benefit: 'Connect forms, CRM, Sheets, and AI helpers to cut repetitive manual tasks.',
    summary:
      'Reliable automated workflows and custom AI assistants that sort inquiries, sync records across Google Sheets and CRMs, and send timely follow-ups.',
    priceLabel: 'Custom quote',
    icon: Cpu,
    pillStyle: 'soft-pill-mint',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)',
    image: '/assets/services/ai-automation.jpg',
    imageAlt:
      'Connected translucent workflow nodes illustrating automated business pipelines',
    bestFor:
      'Sales-driven teams losing leads to slow manual follow-ups, scattered spreadsheets, or repetitive admin steps.',
    included: [
      'Automated CRM, email & Google Sheets lead syncing',
      'Custom AI inquiry helpers & internal FAQ assistants',
      'Automated quote, invoice & follow-up message flows',
      'Simple monitoring with no locked agency markup',
    ],
    timeline: '48h workflow preview · 1–2 weeks to launch',
    ctaLabel: 'Request Quote',
    ctaService: 'AI & Workflow Automation',
  },
  {
    id: 'bots-chatbots',
    number: '04',
    category: 'Automate',
    title: 'WhatsApp, Chatbots & Telegram Bots',
    shortTitle: 'WhatsApp & Telegram Bots',
    benefit: 'Fast replies, lead alerts, FAQ bots, and order updates where customers chat.',
    summary:
      'Custom WhatsApp bots, website chatbots, and Telegram alert bots that answer common questions, capture inquiries, and send urgent alerts straight to your phone.',
    priceLabel: 'Custom quote',
    icon: MessageSquare,
    pillStyle: 'soft-pill-mint',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)',
    image: '/assets/services/bots-chatbots.jpg',
    imageAlt:
      'Isometric dark-glass smartphone surrounded by chat bubbles representing WhatsApp, website chatbots, and Telegram bots',
    bestFor:
      'Clinics, real estate teams, stores, and service brands handling high inquiry volume on WhatsApp & Telegram.',
    included: [
      'WhatsApp automated inquiry & follow-up flows',
      'Website chatbots trained on your services & FAQs',
      'Instant Telegram lead, booking & alert notifications',
      'Smooth handover to your team anytime',
    ],
    timeline: '48h flow preview · 5–12 days to launch',
    ctaLabel: 'Request Quote',
    ctaService: 'WhatsApp Bots, Chatbots & Telegram Bots',
  },
  {
    id: 'seo',
    number: '05',
    category: 'SEO & Maps',
    title: 'SEO & Search Visibility',
    shortTitle: 'SEO',
    benefit: 'Improve search visibility with clean technical, on-page, and local SEO foundations.',
    summary:
      'Structured keyword planning, technical fixes, search-friendly page markup, fast loading, and local search improvements designed to support steady organic inquiries.',
    priceLabel: 'Custom quote',
    icon: TrendingUp,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/assets/services/seo.jpg',
    imageAlt:
      'Glass analytics card with upward curve and magnifying lens depicting search optimization',
    bestFor:
      'Local businesses, clinics, and B2B brands building long-term organic search traffic alongside ads.',
    included: [
      'Technical SEO, titles, descriptions, sitemap & crawl fixes',
      'Local SEO & structured business page data',
      'Clear heading structure & internal linking plan',
      'Prioritized search visibility roadmap',
    ],
    timeline: 'Audit in 3–5 days · one-time or ongoing',
    ctaLabel: 'Request Quote',
    ctaService: 'SEO & Search Visibility',
  },
  {
    id: 'booking-systems',
    number: '06',
    category: 'Build',
    title: 'Booking & Scheduling Systems',
    shortTitle: 'Booking Systems',
    benefit: 'Let customers pick time slots, pay deposits, and receive confirmations online.',
    summary:
      'Custom appointment, reservation, and inquiry calendars built for clinics, salons, resorts, studios, and consultants — with reminders and simple admin controls.',
    priceLabel: 'From ₹35,000',
    icon: Calendar,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/assets/services/booking-systems.jpg',
    imageAlt:
      'Translucent glass calendar grid with highlighted time slots for online booking systems',
    bestFor:
      'Clinics, hotels, venues, fitness studios, salons, and consultants tired of manual phone scheduling.',
    included: [
      'Live slot availability & multi-staff calendars',
      'Automated WhatsApp & email booking confirmations',
      'Optional UPI, Razorpay or Stripe advance deposits',
      'Clean admin screen to manage & reschedule bookings',
    ],
    timeline: '48h interactive demo · 2–3 weeks to launch',
    ctaLabel: 'Request Demo',
    ctaService: 'Booking & Scheduling System',
  },
  {
    id: 'gbp-setup',
    number: '07',
    category: 'SEO & Maps',
    title: 'Google Business Profile Setup',
    shortTitle: 'GBP Setup',
    benefit: 'Help local customers find you on Google Maps with a complete business listing.',
    summary:
      'End-to-end Google Business Profile creation and setup including categories, service areas, hours, descriptions, photo guidelines, and review-link setup.',
    priceLabel: 'Custom quote',
    icon: MapPin,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/assets/services/gbp-setup.jpg',
    imageAlt:
      '3D dark-blue grid map with location pin and business listing card for Google Business Profile setup',
    bestFor:
      'New or incomplete local businesses, clinics, shops, and studios wanting clearer presence on Google Maps.',
    included: [
      'Profile setup, categories & service area configuration',
      'Clear description, services & business details',
      'Verification guidance & name/address/phone checks',
      'Direct Google review QR code & share link setup',
    ],
    timeline: '3–7 days setup & verification guidance',
    ctaLabel: 'Request Quote',
    ctaService: 'Google Business Profile Setup',
  },
  {
    id: 'gbp-audit',
    number: '08',
    category: 'Audit',
    title: 'Google Business Profile Audit',
    shortTitle: 'GBP Audit',
    benefit: 'Spot missing listing details, weak categories, and visibility gaps holding you back.',
    summary:
      'A practical review of your existing Google Business Profile compared against nearby competitors — with an itemized checklist of improvements to help increase calls and directions.',
    priceLabel: 'Custom quote',
    icon: Radar,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/assets/services/gbp-audit.jpg',
    imageAlt:
      'Glass diagnostic radar grid over a local map representing a Google Business Profile audit',
    bestFor:
      'Existing local businesses whose Google Maps profile gets fewer calls or views than nearby competitors.',
    included: [
      'Category, keyword & service-area gap inspection',
      'Review activity, photo & Q&A quality review',
      'Local competitor comparison & ranking blockers',
      'Prioritized action checklist ready to follow',
    ],
    timeline: 'Report delivered in 2–3 business days',
    ctaLabel: 'Request Quote',
    ctaService: 'Google Business Profile Audit',
  },
  {
    id: 'website-audit',
    number: '09',
    category: 'Audit',
    title: 'Website Audit (SEO, Speed & Security)',
    shortTitle: 'Website Audit',
    benefit: 'Find loading speed, search visibility, mobile layout, and security issues hurting inquiries.',
    summary:
      'Run our free Website Analyzer for instant checks, or request a hands-on engineering review covering page speed, technical SEO, accessibility, HTTPS headers, and AI search clarity.',
    priceLabel: 'Custom quote',
    icon: ShieldCheck,
    pillStyle: 'soft-pill-mint',
    accent: 'var(--accent-mint)',
    shadow: 'var(--shadow-accent-mint)',
    image: '/assets/services/website-audit.jpg',
    imageAlt:
      'Diagnostic dashboard with speed, SEO, and security gauges representing a website audit',
    bestFor:
      'Businesses with slow, outdated, or low-converting websites wanting clear proof before paying for fixes.',
    included: [
      'SEO, metadata, structured data & crawlability check',
      'Loading speed, image weight & layout stability review',
      'Security headers, SSL & mobile layout review',
      'Clear prioritized fix list with optional implementation',
    ],
    timeline: 'Instant self-check · 48h hands-on report',
    ctaLabel: 'Request Quote',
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
    title: 'Graphic Design',
    shortTitle: 'Graphic Design',
    benefit: 'Clean logos, posters, banners, social creatives, and print basics for your brand.',
    summary:
      'Cohesive brand visuals designed for both online and print — covering logo design, promotional posters, web banners, social media post packs, business cards, and flyers.',
    priceLabel: 'Custom quote',
    icon: Palette,
    pillStyle: 'soft-pill-indigo',
    accent: 'var(--accent-indigo)',
    shadow: 'var(--shadow-accent-indigo)',
    image: '/assets/services/graphic-design.jpg',
    imageAlt:
      'Floating glass artboards, poster cards, social post tiles, and color swatches for graphic design',
    bestFor:
      'Startups, local brands, clinics, events, and creators needing crisp consistent visuals across online and print.',
    included: [
      'Custom logo design & brand color/font pairing',
      'Poster design, promotional flyers & business cards',
      'Website banners, ad creatives & cover graphics',
      'Social media post & carousel templates ready to use',
    ],
    timeline: 'First concepts in 48–72 hours',
    ctaLabel: 'Request Quote',
    ctaService: 'Graphic Design',
  },
  {
    id: 'digital-solutions',
    number: '11',
    category: 'End-to-End',
    title: 'Complete End-to-End Digital Solutions',
    shortTitle: 'Complete Digital Solutions',
    benefit: 'One partner for design, websites, apps, bots, SEO, maps, and growth.',
    summary:
      'Combine everything under one founder-led studio — brand visuals, custom web or app builds, online bookings, WhatsApp & AI automation, SEO, Google Business Profile, and ongoing improvements.',
    priceLabel: 'Custom quote',
    icon: Layers,
    pillStyle: 'soft-pill-sky',
    accent: 'var(--accent-sky)',
    shadow: 'var(--shadow-accent-sky)',
    image: '/assets/services/digital-solutions.jpg',
    imageAlt:
      'Orbiting glass modules for web, mobile, analytics, security, chat, calendar, and design',
    bestFor:
      'Businesses launching fresh or upgrading their entire online presence without juggling multiple freelancers.',
    included: [
      'Unified branding, graphic design & custom web/app build',
      'Booking flows, WhatsApp/Telegram bots & AI automation',
      'SEO, website audit & Google Business Profile setup',
      'Direct founder contact & full asset handover',
    ],
    timeline: 'Phased roadmap · 48h initial preview',
    ctaLabel: 'Request Demo',
    ctaService: 'Complete End-to-End Digital Solution',
    featuredWide: false,
  },
];

