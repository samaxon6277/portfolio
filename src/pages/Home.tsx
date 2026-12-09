import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  Gauge,
  Globe,
  Handshake,
  MessageSquare,
  Search,
  Smartphone,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/SEO';
import ScrollReveal from '../components/ui/ScrollReveal';
import { StaggerContainer, StaggerItem } from '../components/ui/StaggerContainer';
import SlidingPillTrack from '../components/ui/SlidingPillTrack';
import { SHOWCASE_PROJECTS, ShowcaseProject } from '../data/projects';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import { getAllCatalogTools } from '../data/toolsCatalog';
import { ProjectMockupFrame, ProjectPreviewModal } from '../components/ProjectMockupPreview';

const CORE_DISCIPLINES = [
  {
    id: 'custom-websites',
    title: 'Custom Websites',
    badge: '48h Demo Ready',
    pillStyle: 'soft-pill-indigo',
    icon: Globe,
    summary:
      'High-converting business websites, landing pages, and booking portals engineered in React & TypeScript — built for speed, mobile clarity, and local SEO authority.',
    deliverables: [
      '48-Hour clickable live staging demo before commitment',
      'Sub-second mobile load times & JSON-LD SEO schema',
      'Direct WhatsApp, call & instant lead capture flows',
      '100% source code & custom domain ownership handover',
    ],
    footerTag: 'Ideal for clinics, venues, brands & B2B firms',
  },
  {
    id: 'web-mobile-apps',
    title: 'Web & Mobile Apps',
    badge: 'Full-Stack Product',
    pillStyle: 'soft-pill-sky',
    icon: Smartphone,
    summary:
      'Custom client portals, multi-role SaaS dashboards, booking engines, and installable iOS/Android & PWA applications with real-time database architecture.',
    deliverables: [
      'Custom React + Node.js / Supabase full-stack architecture',
      'Role-based admin dashboards & client portals',
      'Razorpay, UPI & Stripe checkout and subscription flows',
      'Installable mobile app builds & offline-ready PWAs',
    ],
    footerTag: 'Engineered for scale with zero per-seat fees',
  },
  {
    id: 'ai-automations',
    title: 'AI & Workflow Automations',
    badge: 'Zero Manual Busywork',
    pillStyle: 'soft-pill-mint',
    icon: Zap,
    summary:
      'Intelligent background pipelines and custom AI agents that connect your website inquiries directly to WhatsApp, Telegram, Google Sheets, and your CRM in real time.',
    deliverables: [
      'Instant WhatsApp & Telegram lead alert bots',
      'Automated CRM, Google Sheets & email pipelines',
      'Custom AI chat & appointment triage assistants',
      'Automated PDF quote, invoice & follow-up dispatch',
    ],
    footerTag: 'Respond to every new lead in seconds',
  },
];

const PRICING_TIERS = [
  {
    id: 'starter-web',
    name: 'Starter Business Website',
    tagline: 'Launch & Local Lead-Gen',
    badge: '',
    priceHeadline: 'From ₹15,000',
    priceRange: 'Typical range: ₹15,000 – ₹30,000',
    deliveryTime: '7–10 Days',
    description:
      'High-speed custom website built for clinics, consultants, educators, and local businesses that need immediate credibility and WhatsApp leads.',
    features: [
      '48-Hour clickable live demo before commitment',
      'Up to 5 custom mobile-first pages',
      'Direct WhatsApp & lead capture forms',
      'Technical SEO & Google Business schema',
      '100% source code & domain handover',
    ],
    ctaLabel: 'Request Starter Demo',
    highlighted: false,
  },
  {
    id: 'growth-platform',
    name: 'Growth / Custom Web System',
    tagline: 'Most Popular for Scaling Brands',
    badge: 'Most Popular',
    priceHeadline: 'From ₹35,000',
    priceRange: 'Typical range: ₹35,000 – ₹75,000',
    deliveryTime: '2–3 Weeks',
    description:
      'Full-stack React/Next.js platform with custom admin dashboard, dynamic CMS, payment gateway integration, and automated lead routing.',
    features: [
      '48-Hour clickable live demo before commitment',
      'Custom React + TypeScript frontend & admin panel',
      'Razorpay / Stripe payments & booking flows',
      'Automated WhatsApp & email notifications',
      'Core Web Vitals & AEO/GEO search optimization',
    ],
    ctaLabel: 'Request Growth Demo',
    highlighted: true,
  },
  {
    id: 'custom-app-ai',
    name: 'Web App / Mobile App / AI Automation',
    tagline: 'End-to-End Product Engineering',
    badge: 'Full Product',
    priceHeadline: 'From ₹80,000',
    priceRange: 'Typical range: ₹80,000 – ₹2,00,000+',
    deliveryTime: '4–6 Weeks',
    description:
      'Cross-platform iOS/Android apps, multi-role SaaS portals, or custom AI automation systems engineered for high volume and scale.',
    features: [
      '48-Hour interactive architecture prototype',
      'iOS & Android builds or multi-tenant web SaaS',
      'Custom AI agents, RAG & workflow automation',
      'Role-based access, database & API security',
      '30-day post-launch engineering warranty',
    ],
    ctaLabel: 'Discuss Custom Architecture',
    highlighted: false,
  },
];

const FAQS_DATA = [
  {
    q: 'How does the 48-hour live demo work?',
    a: 'You share a short 2-minute brief about your business and goals. Within 48 hours, we send you a live, clickable staging link showing your actual homepage layout, brand styling, and core user flow—so you can evaluate our craft before making an upfront commitment.',
  },
  {
    q: 'Do I own 100% of the source code and domain?',
    a: 'Yes. Unlike locked page builders or agency subscription traps, every project includes complete handover of your GitHub repository, database credentials, and custom domain configuration upon final completion.',
  },
  {
    q: 'What technology stack do you build with?',
    a: 'We build primarily with React 19, TypeScript, Next.js, Tailwind CSS, Node.js, and PostgreSQL/Supabase—ensuring sub-second page loads, strong security headers, and effortless future extensibility.',
  },
  {
    q: 'Can you upgrade or fix our existing slow website?',
    a: 'Absolutely. You can run a free diagnostic using our Website Analyzer (/tools/analyzer) to spot SEO, Core Web Vitals, and security bottlenecks, or request a 48-hour redesign demo of your current site.',
  },
];

const QUICK_TOOLS = [
  {
    name: 'SEO & Website Analyzer',
    desc: 'Deep technical SEO, speed, security, AEO & GEO diagnostic with side-by-side compare.',
    path: '/tools/analyzer',
    badge: 'Flagship Suite',
    accent: 'indigo',
  },
  {
    name: '300 DPI Photo Resizer',
    desc: 'Resize and crop photos to official passport, visa, and social standards in-browser.',
    path: '/tools/resizer',
    badge: 'Popular',
    accent: 'sky',
  },
  {
    name: 'JSON Formatter & Validator',
    desc: 'Beautify, minify, and inspect JSON payloads with tree view and syntax check.',
    path: '/tools/json-formatter-validator',
    badge: 'Developer',
    accent: 'mint',
  },
  {
    name: 'QR Code Studio',
    desc: 'Generate high-resolution custom QR codes for links, Wi-Fi, UPI, and vCards.',
    path: '/tools/qr-generator',
    badge: 'Utility',
    accent: 'amber',
  },
];

type HeroTabId = 'overview' | 'timeline' | 'vitals';

const HERO_TABS: { id: HeroTabId; label: string }[] = [
  { id: 'overview', label: 'Sprint Board' },
  { id: 'timeline', label: '48h Timeline' },
  { id: 'vitals', label: 'Vitals' },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activePreviewProject, setActivePreviewProject] = useState<ShowcaseProject | null>(null);
  const [activeHeroTab, setActiveHeroTab] = useState<HeroTabId>('overview');
  const totalToolsCount = getAllCatalogTools().length;

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#171A24] pt-24 sm:pt-28 pb-24 space-y-12 sm:space-y-16">
      <SEO
        title="SamaXon Digital Solutions — Custom Websites, Apps & AI Automation | 48-Hour Live Demo"
        description="SamaXon Digital Solutions designs and builds custom websites, mobile apps, and AI workflows for businesses in Delhi-NCR and across India. Review a clickable live demo in 48 hours before you pay."
        canonicalPath="/"
      />

      {/* =====================================================================
          1. HERO SECTION — TACTILE SOFT-3D BENTO LIGHT UI SHOWCASE
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="hero-section">
        <div className="bento-surface p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="soft-pill-inset px-3.5 py-1.5 text-[12.5px] font-semibold text-[#171A24] inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <span>{SITE_CONFIG.address.city}, India</span>
                </span>
                <span className="soft-pill px-3.5 py-1.5 text-[12.5px] font-semibold text-[#6355E8]">
                  48-Hour Clickable Demo First
                </span>
              </div>

              <h1 className="text-[2.2rem] sm:text-[3.1rem] lg:text-[3.55rem] font-bold tracking-[-0.03em] text-[#171A24] leading-[1.1]">
                Custom websites, apps &amp; AI tools —{' '}
                <span className="text-[#6355E8]">see a live demo in 48 hours</span> before you commit.
              </h1>

              <p className="text-[16px] sm:text-[17px] text-[#5B6475] leading-relaxed max-w-2xl">
                Skip vague pitch decks and slow page-builder templates. Share your business goals and we build a working, clickable preview of your actual website or software within 48 hours. You own 100% of the code.
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/contact"
                  className="soft-cta-dark px-6 py-3.5 text-[14.5px]"
                  id="hero-request-demo-cta"
                >
                  <span>Request Your 48-Hour Demo</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>

                <Link
                  to="/projects"
                  className="soft-pill px-6 py-3.5 text-[14.5px]"
                  id="hero-explore-work-cta"
                >
                  <span>Explore Live Builds</span>
                </Link>

                <Link
                  to="/tools/analyzer"
                  className="soft-pill px-5 py-3.5 text-[13.5px] text-[#6355E8]"
                  id="hero-run-audit-cta"
                >
                  <Search className="w-4 h-4 text-[#6355E8]" strokeWidth={1.9} />
                  <span>Free Website Audit</span>
                </Link>
              </div>

              {/* Clean Fact Strip */}
              <div className="pt-4 border-t border-slate-900/[0.06] grid grid-cols-3 gap-4 max-w-xl">
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#171A24]">48 Hours</div>
                  <div className="text-xs text-[#5B6475]">To review your live demo</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#171A24]">From ₹15,000</div>
                  <div className="text-xs text-[#5B6475]">Transparent INR packages</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#171A24]">100% Yours</div>
                  <div className="text-xs text-[#5B6475]">Full code &amp; domain ownership</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Tactile Soft-3D Bento Showcase (Matching Reference UI Depth) */}
            <div className="lg:col-span-5">
              <div className="rounded-[24px] bg-[#EEF0F4] p-4 sm:p-5 border border-white/90 shadow-[inset_0_2px_6px_rgba(15,23,42,0.06),0_1px_0_rgba(255,255,255,0.95)] space-y-3.5">
                {/* Top Mini Pill Navigation (Zero-Glitch Horizontal Sliding Pill Track) */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <SlidingPillTrack
                    items={HERO_TABS}
                    activeId={activeHeroTab}
                    onChange={setActiveHeroTab}
                    ariaLabel="Sprint preview tabs"
                    insetY={4}
                    trackClassName="p-1 bg-[#E4E8F0] rounded-full inline-flex items-center gap-1 border border-white/80 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)]"
                    pillClassName="rounded-full bg-white shadow-[0_4px_10px_-2px_rgba(23,26,36,0.10),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
                    buttonClassName="px-3.5 py-1.5 rounded-full text-[12px] font-semibold"
                    activeButtonClassName="text-[#171A24] font-bold"
                    inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
                  />

                  <span className="soft-pill px-3 py-1 text-[11px] font-semibold text-[#10B981]">
                    • Active Studio
                  </span>
                </div>

                {/* Inner Elevated Floating Card 1: Locked Min-Height & Smooth Crossfade for Sprint / Timeline / Vitals */}
                <div className="soft-card p-5 space-y-3.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C96A8] block">
                        {activeHeroTab === 'overview'
                          ? '48-Hour Demo Pipeline'
                          : activeHeroTab === 'timeline'
                          ? 'Hour-by-Hour Sprint Clock'
                          : 'PERFORMANCE & SEO BENCHMARKS'}
                      </span>
                      <div className="text-[15.5px] font-bold text-[#171A24] mt-0.5">
                        {activeHeroTab === 'overview'
                          ? 'Live Client Staging Preview'
                          : activeHeroTab === 'timeline'
                          ? '0h Brief to 48h Staging Link'
                          : 'Built for Speed & Search Visibility'}
                      </div>
                    </div>
                    <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#6355E8] shrink-0">
                      {activeHeroTab === 'vitals'
                        ? 'Core Web Vitals'
                        : activeHeroTab === 'timeline'
                        ? '48h SLA'
                        : 'Zero Risk'}
                    </span>
                  </div>

                  {/* Consistent min-height container prevents vertical card snapping on tab switch — Instant visible rendering on mobile & desktop */}
                  <div className="min-h-[214px] flex flex-col justify-between">
                    {activeHeroTab === 'overview' && (
                      <div className="space-y-2.5 animate-fade-in">
                        <div className="soft-pill-indigo rounded-[16px] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-2 sm:block">
                              <div className="text-[12.5px] font-bold text-white leading-snug">
                                01. Interactive UI &amp; Layout Demo
                              </div>
                              <span className="sm:hidden px-2 py-0.5 rounded-full bg-white text-[#171A24] text-[10.5px] font-semibold shrink-0 shadow-xs">
                                • 48h Demo
                              </span>
                            </div>
                            <div className="text-[11px] text-white/85 leading-snug mt-0.5 sm:mt-0">
                              Day 1–2 · Clickable staging URL shared
                            </div>
                          </div>
                          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white text-[#171A24] text-[11px] font-semibold shrink-0 shadow-xs">
                            • 48h Demo
                          </span>
                        </div>

                        <div className="soft-pill-sky rounded-[16px] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-2 sm:block">
                              <div className="text-[12.5px] font-bold text-[#171A24] leading-snug">
                                02. Backend, Forms &amp; Automations
                              </div>
                              <span className="sm:hidden px-2 py-0.5 rounded-full bg-white text-[#171A24] text-[10.5px] font-semibold shrink-0 shadow-xs">
                                • Approved
                              </span>
                            </div>
                            <div className="text-[11px] text-[#171A24]/75 leading-snug mt-0.5 sm:mt-0">
                              Day 3–7 · WhatsApp, payments &amp; admin
                            </div>
                          </div>
                          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white text-[#171A24] text-[11px] font-semibold shrink-0 shadow-xs">
                            • Approved
                          </span>
                        </div>

                        <div className="soft-pill-mint rounded-[16px] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-2 sm:block">
                              <div className="text-[12.5px] font-bold text-white leading-snug">
                                03. Custom Domain &amp; Code Handover
                              </div>
                              <span className="sm:hidden px-2 py-0.5 rounded-full bg-white text-[#171A24] text-[10.5px] font-semibold shrink-0 shadow-xs">
                                • Live
                              </span>
                            </div>
                            <div className="text-[11px] text-white/90 leading-snug mt-0.5 sm:mt-0">
                              100% repository &amp; admin credentials
                            </div>
                          </div>
                          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white text-[#171A24] text-[11px] font-semibold shrink-0 shadow-xs">
                            • Live
                          </span>
                        </div>
                      </div>
                    )}

                    {activeHeroTab === 'timeline' && (
                      <div className="space-y-2 animate-fade-in">
                        {[
                          {
                            hour: '00h',
                            title: '2-Minute Brief & Architecture Lock',
                            detail: 'Brand goals, references & core user flow mapped',
                            badge: 'Start',
                            accent: 'bg-[#6355E8]/12 text-[#6355E8]',
                          },
                          {
                            hour: '12h',
                            title: 'Soft-3D UI System & Responsive Grid',
                            detail: 'Custom typography, colors & hero layout compiled',
                            badge: 'Design',
                            accent: 'bg-[#38BDF8]/15 text-[#0284C7]',
                          },
                          {
                            hour: '24h',
                            title: 'Interactive Calculators & Lead Flows',
                            detail: 'Real React components & mobile navigation wired',
                            badge: 'Code',
                            accent: 'bg-[#F59E0B]/15 text-[#D97706]',
                          },
                          {
                            hour: '48h',
                            title: 'Private Clickable Staging Link Sent',
                            detail: 'Test live on your phone & laptop before committing',
                            badge: 'Ready',
                            accent: 'bg-[#10B981]/15 text-[#059669]',
                          },
                        ].map((step) => (
                          <div
                            key={step.hour}
                            className="p-2.5 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.05] flex items-start sm:items-center justify-between gap-2.5"
                          >
                            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                              <span
                                className={`px-2 py-1 rounded-lg font-mono text-[11px] font-bold shrink-0 ${step.accent}`}
                              >
                                {step.hour}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[12px] font-bold text-[#171A24] leading-snug">
                                  {step.title}
                                </div>
                                <div className="text-[10.5px] text-[#5B6475] leading-snug">
                                  {step.detail}
                                </div>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-white text-[#171A24] text-[10px] font-semibold border border-slate-900/[0.06] shrink-0">
                              {step.badge}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeHeroTab === 'vitals' && (
                      <div className="flex flex-col justify-between gap-2.5 h-full animate-fade-in">
                        <div className="grid grid-cols-3 gap-2.5">
                          {[
                            { label: 'LCP Speed', value: '1.1s', pill: 'soft-pill-indigo' },
                            { label: 'SEO Schema', value: '100%', pill: 'soft-pill-sky' },
                            { label: 'Ownership', value: '100%', pill: 'soft-pill-mint' },
                          ].map((stat) => (
                            <div
                              key={stat.label}
                              className={`${stat.pill} rounded-[16px] p-3 text-left flex flex-col justify-between`}
                            >
                              <span className="text-[11px] font-medium opacity-85">
                                {stat.label}
                              </span>
                              <span className="text-lg font-bold mt-1">{stat.value}</span>
                            </div>
                          ))}
                        </div>

                        <div className="p-3 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.06] space-y-2">
                          <div className="flex items-center justify-between text-[11.5px]">
                            <span className="font-bold text-[#171A24]">
                              Core Web Vitals &amp; Technical SEO
                            </span>
                            <span className="font-mono font-bold text-[#10B981]">PASS · 60fps</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-[#E9ECF1] overflow-hidden">
                            <div className="h-full w-[98%] rounded-full bg-gradient-to-r from-[#6355E8] via-[#38BDF8] to-[#10B981]" />
                          </div>
                          <div className="flex items-center justify-between text-[10.5px] text-[#5B6475]">
                            <span>Pre-rendered HTML + JSON-LD</span>
                            <span>Zero WordPress Bloat</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inner Elevated Floating Card 2 + Warm Amber Highlight & Signature 3D Frosted Glass Orb */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  {/* Warm Amber Highlight Pill Card */}
                  <div className="sm:col-span-7 soft-pill-amber rounded-[20px] p-4 text-left flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#171A24]/75">
                        Direct Founder Studio
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/90 text-[#171A24] text-[10.5px] font-semibold">
                        Delhi-NCR
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="text-[14px] font-bold text-[#171A24] leading-snug">
                        Zero middleman retainers
                      </div>
                      <div className="text-[11.5px] text-[#171A24]/80 mt-0.5">
                        Direct WhatsApp &amp; staging link access
                      </div>
                    </div>
                  </div>

                  {/* Signature 3D Frosted Glass Orb Card */}
                  <div className="sm:col-span-5 soft-card px-4 py-3.5 flex items-center gap-3.5 text-left">
                    <div
                      className="w-10 h-10 rounded-full soft-orb shrink-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <Sparkles className="w-4 h-4 text-white drop-shadow" strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-[11px] font-semibold text-[#8C96A8] leading-tight">
                        Client Portal
                      </div>
                      <Link
                        to="/control"
                        className="text-[13px] font-bold text-[#171A24] hover:text-[#6355E8] inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>Try Sandbox</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SERVICES BENTO GRID — 3 CORE ENGINEERING DISCIPLINES
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="services-section">
        <ScrollReveal className="bento-surface p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">3 Core Disciplines</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Practical digital products engineered for revenue and speed.
              </h2>
            </div>
            <Link
              to="/services"
              className="soft-pill px-5 py-2.5 text-[13.5px] self-start md:self-auto"
            >
              <span>Explore Services &amp; Deliverables</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CORE_DISCIPLINES.map((service) => {
              const IconComponent = service.icon;
              return (
                <StaggerItem
                  key={service.id}
                  className="soft-card soft-card-hover p-6 sm:p-7 flex flex-col justify-between text-left space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-12 h-12 rounded-[16px] ${service.pillStyle} flex items-center justify-center`}
                      >
                        <IconComponent className="w-5 h-5" strokeWidth={1.9} />
                      </div>
                      <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#5B6475]">
                        {service.badge}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-[#171A24] leading-snug">
                        {service.title}
                      </h3>
                      <p className="text-[14.5px] text-[#5B6475] leading-relaxed">
                        {service.summary}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-1">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[13.5px] text-[#171A24]"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                            strokeWidth={1.9}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-900/[0.06] flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#8C96A8]">
                      {service.footerTag}
                    </span>
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      className="text-[13px] font-semibold text-[#6355E8] hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Request Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </ScrollReveal>
      </section>

      {/* =====================================================================
          3. SELECTED WORK & INTERACTIVE CONCEPT BUILDS
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="work-section">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left px-1">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Selected Work &amp; Architecture</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Inspect our build quality before you inquire.
              </h2>
              <p className="text-[15px] text-[#5B6475]">
                Every card below is transparently labeled as either a verified client deployment or an interactive architecture showcase.
              </p>
            </div>
            <Link
              to="/projects"
              className="soft-pill px-5 py-2.5 text-[13.5px] self-start md:self-auto"
            >
              <span>View Full Portfolio</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SHOWCASE_PROJECTS.slice(0, 3).map((project) => (
              <article
                key={project.id}
                className="bento-surface p-5 sm:p-6 flex flex-col justify-between text-left space-y-5"
              >
                <div className="space-y-4">
                  <ProjectMockupFrame project={project} />

                  <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#171A24]">
                        {project.statusLabel}
                      </span>
                      <span className="text-xs font-medium text-[#8C96A8]">
                        {project.sector}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#171A24]">{project.title}</h3>
                    <p className="text-[14px] text-[#5B6475] leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-3 border-t border-slate-900/[0.06]">
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-full bg-white border border-slate-900/[0.06] text-[11.5px] font-medium text-[#5B6475]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePreviewProject(project)}
                      className="soft-pill px-4 py-2 text-[13px] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.75} />
                      <span>Inspect Architecture</span>
                    </button>

                    <Link
                      to={`/contact?project=${encodeURIComponent(project.title)}`}
                      className="text-[13px] font-semibold text-[#6355E8] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Request Similar</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. FREE WEBSITE AUDIT SUITE + 51 BROWSER TOOLS + PARTNER SPOTLIGHT
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="audit-and-tools-spotlight">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Flagship Card: Website SEO, Speed, Security, AEO & GEO Audit Suite */}
          <div className="lg:col-span-7 bento-surface p-6 sm:p-9 flex flex-col justify-between text-left space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="soft-pill-indigo px-3.5 py-1.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Live Diagnostic &amp; Lead-Gen Suite</span>
                </span>
                <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#171A24]">
                  12-Tab Deep Scanner
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24]">
                Scan your website for SEO, Core Web Vitals, AEO &amp; security gaps.
              </h2>

              <p className="text-[15px] text-[#5B6475] leading-relaxed">
                Run a real-time inspection on any domain. Our diagnostic engine audits your HTML metadata, schema graph, server latency, animation jank, and AI search readiness — with one-click 48-hour engineering remediation.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                {[
                  { label: 'Technical SEO', score: 'Meta & Schema' },
                  { label: 'Speed & CWV', score: 'TTFB & Jank' },
                  { label: 'AEO / GEO AI', score: 'Citation Ready' },
                  { label: 'Security Headers', score: 'CSP & SSL' },
                ].map((item) => (
                  <div key={item.label} className="soft-card p-3.5 text-left">
                    <div className="text-[11.5px] font-semibold text-[#8C96A8]">{item.label}</div>
                    <div className="text-[13.5px] font-bold text-[#171A24] mt-0.5">{item.score}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-900/[0.06]">
              <Link
                to="/tools/analyzer"
                className="soft-cta-indigo px-6 py-3 text-[14px]"
              >
                <Search className="w-4 h-4" strokeWidth={2} />
                <span>Launch Website Analyzer</span>
              </Link>
              <Link
                to="/tools/seo-audit"
                className="soft-pill px-5 py-3 text-[13.5px]"
              >
                <span>SEO Audit</span>
              </Link>
              <Link
                to="/tools/speed-checker"
                className="soft-pill px-5 py-3 text-[13.5px]"
              >
                <span>Speed Checker</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Curated Free Tools Directory + Referral Partner Program */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* Free Browser Tools Card */}
            <div className="bento-surface p-6 sm:p-7 space-y-4 text-left flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="soft-pill-sky px-3.5 py-1 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" strokeWidth={1.9} />
                    <span>{totalToolsCount} Free Browser Utilities</span>
                  </span>
                  <Link
                    to="/tools"
                    className="text-[13px] font-semibold text-[#6355E8] hover:underline inline-flex items-center gap-1"
                  >
                    <span>All {totalToolsCount} Tools</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <h3 className="text-xl font-bold text-[#171A24]">
                  Zero-signup developer, image, PDF &amp; GST calculators.
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {QUICK_TOOLS.map((tool) => (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      className="soft-card soft-card-hover p-3.5 flex flex-col justify-between gap-1 text-left"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[13px] font-bold text-[#171A24] truncate">
                          {tool.name}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#6355E8] shrink-0" />
                      </div>
                      <span className="text-[11.5px] text-[#5B6475] line-clamp-1">
                        {tool.desc}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Partner Program Card */}
            <div className="bento-surface p-6 sm:p-7 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#10B981]">
                  <Handshake className="w-4 h-4" strokeWidth={2} />
                  <span>SamaXon Partner Program</span>
                </div>
                <h3 className="text-lg font-bold text-[#171A24]">
                  Earn 15%–20% direct referral payouts.
                </h3>
                <p className="text-[13.5px] text-[#5B6475]">
                  Refer a founder or business seeking a website, app, or automation build.
                </p>
              </div>
              <Link
                to="/partner"
                className="soft-pill px-5 py-3 text-[13.5px] shrink-0 self-start sm:self-center"
              >
                <span>Calculate Payout</span>
                <ArrowRight className="w-4 h-4 text-[#6355E8]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. HOW OUR 48-HOUR DEMO PROCESS WORKS
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="process-section">
        <div className="bento-surface p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="max-w-2xl text-left space-y-2">
            <span className="section-eyebrow block">How It Works</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
              Three calm steps from brief to production launch.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Share a 2-Minute Brief',
                desc: 'Tell us what you are building, your target customers, and any reference websites you admire via our contact form or WhatsApp.',
                badge: 'Day 0 · No Upfront Fee',
                pillClass: 'soft-pill-indigo',
              },
              {
                step: '02',
                title: 'Review Your Live 48h Demo',
                desc: 'Within 48 hours, we send a clickable staging link showing your actual brand layout, typography, and user flow.',
                badge: 'Within 48 Hours',
                pillClass: 'soft-pill-sky',
              },
              {
                step: '03',
                title: 'Approve & Launch with 100% Ownership',
                desc: 'Once you love the direction, we complete the backend integrations, connect your domain, and hand over the full source repository.',
                badge: '100% Code Handover',
                pillClass: 'soft-pill-mint',
              },
            ].map((item) => (
              <div key={item.step} className="soft-card p-6 text-left flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-10 h-10 rounded-full ${item.pillClass} font-bold text-sm flex items-center justify-center`}
                    >
                      {item.step}
                    </span>
                    <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#5B6475]">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#171A24]">{item.title}</h3>
                  <p className="text-[14px] text-[#5B6475] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. TRANSPARENT INR PRICING PREVIEW
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="pricing-preview-section">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left px-1">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Transparent Pricing</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Clear INR packages. No surprise retainers.
              </h2>
              <p className="text-[15px] text-[#5B6475]">
                Every tier starts with a 48-hour live demo preview and includes complete source code ownership.
              </p>
            </div>
            <Link
              to="/pricing"
              className="soft-pill px-5 py-2.5 text-[13.5px] self-start md:self-auto"
            >
              <span>Compare Full Feature Matrix</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`p-6 sm:p-8 flex flex-col justify-between text-left space-y-6 ${
                  tier.highlighted
                    ? 'bento-surface ring-2 ring-[#6355E8]/25'
                    : 'soft-card'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#6355E8]">
                      {tier.tagline}
                    </span>
                    {tier.badge && (
                      <span className="soft-pill-indigo px-3 py-0.5 rounded-full text-[11px] font-semibold shrink-0">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-[#171A24]">{tier.name}</h3>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-[28px] sm:text-3xl font-bold text-[#171A24] tracking-tight">
                        {tier.priceHeadline}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#5B6475] mt-1">
                      {tier.priceRange}
                    </div>
                    <div className="text-xs font-medium text-[#8C96A8] mt-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.75} />
                      <span>Typical delivery: {tier.deliveryTime}</span>
                    </div>
                  </div>

                  <p className="text-[14px] text-[#5B6475] leading-relaxed">
                    {tier.description}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-slate-900/[0.06]">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-[13.5px] text-[#171A24]">
                        <CheckCircle2
                          className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                          strokeWidth={1.9}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/contact?package=${encodeURIComponent(tier.name)}`}
                  className={
                    tier.highlighted
                      ? 'soft-cta-indigo w-full py-3.5 text-[14px]'
                      : 'soft-cta-dark w-full py-3.5 text-[14px]'
                  }
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. FREQUENTLY ASKED QUESTIONS
         ===================================================================== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6" id="faq-section">
        <div className="bento-surface p-6 sm:p-10 space-y-6">
          <div className="text-left space-y-2">
            <span className="section-eyebrow block">Common Questions</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24]">
              Straight answers before we start.
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS_DATA.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="soft-card overflow-hidden text-left">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-[15.5px] font-semibold text-[#171A24]">{faq.q}</span>
                    <span className="soft-pill-inset w-8 h-8 flex items-center justify-center shrink-0">
                      <ChevronDown
                        className={`w-4 h-4 text-[#5B6475] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'rotate-180 text-[#6355E8]' : ''
                        }`}
                        strokeWidth={1.9}
                      />
                    </span>
                  </button>
                  <div
                    className={`grid ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                    style={{
                      transition: isOpen
                        ? 'grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease 20ms'
                        : 'grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease',
                    }}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pt-1 text-[14.5px] text-[#5B6475] leading-relaxed border-t border-slate-900/[0.05]">
                        {faq.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. BOTTOM CALL TO ACTION
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="cta-section">
        <div className="bento-surface p-7 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-left">
          <div className="space-y-3 max-w-2xl">
            <span className="section-eyebrow block">Ready When You Are</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
              Let&rsquo;s build your 48-hour live preview.
            </h2>
            <p className="text-[15.5px] text-[#5B6475] leading-relaxed">
              Send your project brief online or message us directly on WhatsApp. We respond with a clear plan and start preparing your interactive demo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link to="/contact" className="soft-cta-dark px-7 py-4 text-[14.5px]">
              <span>Request Your 48-Hour Demo</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
            <a
              href={getWhatsAppInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-pill px-6 py-4 text-[14.5px]"
            >
              <MessageSquare className="w-4 h-4 text-[#10B981]" strokeWidth={1.9} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      <ProjectPreviewModal
        project={activePreviewProject}
        onClose={() => setActivePreviewProject(null)}
      />
    </div>
  );
}
