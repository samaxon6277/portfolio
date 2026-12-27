import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  Wrench,
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import SEO from '../components/SEO';
import ScrollReveal from '../components/ui/ScrollReveal';
import { StaggerContainer, StaggerItem } from '../components/ui/StaggerContainer';
import { ShowcaseProject } from '../data/projects';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import { getToolsConfig, getVisibleToolsCount, fetchToolsStatusFromServer } from '../utils/toolsConfig';
import { ProjectMockupFrame, ProjectPreviewModal } from '../components/ProjectMockupPreview';
import RollingNumber from '../components/ui/RollingNumber';
import ServiceImage from '../components/ui/ServiceImage';
import { usePrefersReducedMotion } from '../utils/motion';
import {
  useLiveServices,
  useLivePricingPlans,
  useLiveShowcaseProjects,
} from '../utils/useLiveSiteData';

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
    a: 'You share a short 2-minute brief about your business and goals. Within 48 hours, we send you a live, clickable staging link showing your actual homepage layout, brand styling, and core user flow — so you can review our work before paying the kickoff milestone.',
  },
  {
    q: 'Do I own the source code and domain?',
    a: 'Yes. Unlike locked page builders or agency subscription plans, every project includes handover of your code repository, database credentials, and custom domain setup upon final completion.',
  },
  {
    q: 'What technology stack do you build with?',
    a: 'We build primarily with React, TypeScript, Tailwind CSS, Node.js, and PostgreSQL — modern tools known for fast mobile loading, clean security defaults, and easy future updates.',
  },
  {
    q: 'Can you upgrade or fix our existing slow website?',
    a: 'Yes. Run a free check with our Website Analyzer to spot speed, search visibility, and security issues, or request a 48-hour redesign preview of your current site.',
    link: { label: 'Open Website Analyzer', to: '/tools/analyzer' },
  },
];

const QUICK_TOOLS = [
  {
    name: 'Website Analyzer',
    desc: 'Inspect page SEO, speed, security headers, and AI search readiness.',
    path: '/tools/analyzer',
    badge: 'Flagship',
  },
  {
    name: 'Photo Resizer',
    desc: 'Resize images by pixels, cm, mm, inch, or percentage right in your browser.',
    path: '/tools/resizer',
    badge: 'Popular',
  },
  {
    name: 'JSON Formatter & Validator',
    desc: 'Format, minify, and check JSON data with clear error messages.',
    path: '/tools/json-formatter-validator',
    badge: 'Developer',
  },
  {
    name: 'QR Code Generator',
    desc: 'Create high-resolution QR codes for links, Wi-Fi, contacts, and more.',
    path: '/tools/qr-generator',
    badge: 'Utility',
  },
];

function isValidScanDomain(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/\s/.test(trimmed)) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(withProto);
    const host = u.hostname.toLowerCase();
    if (!host || !host.includes('.') || host.endsWith('.') || host.startsWith('.')) return null;
    if (!/^[a-z0-9.-]+$/.test(host)) return null;
    const tld = host.split('.').pop() || '';
    if (tld.length < 2) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export default function Home() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activePreviewProject, setActivePreviewProject] = useState<ShowcaseProject | null>(null);
  const [quickScanUrl, setQuickScanUrl] = useState<string>('');
  const [quickScanError, setQuickScanError] = useState<string>('');
  const heroWrapRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const [totalToolsCount, setTotalToolsCount] = useState<number>(() =>
    getVisibleToolsCount(getToolsConfig())
  );

  useEffect(() => {
    const syncCount = () => setTotalToolsCount(getVisibleToolsCount(getToolsConfig()));
    syncCount();
    fetchToolsStatusFromServer().then((cfg) => setTotalToolsCount(getVisibleToolsCount(cfg))).catch(() => {});
    window.addEventListener('samaxon_tools_status_updated', syncCount);
    return () => window.removeEventListener('samaxon_tools_status_updated', syncCount);
  }, []);

  const liveServices = useLiveServices();
  const livePricingPlans = useLivePricingPlans();
  const liveProjects = useLiveShowcaseProjects();

  const handleQuickScan = (e: FormEvent) => {
    e.preventDefault();
    if (!quickScanUrl.trim()) {
      setQuickScanError('Please enter a website address like yourbusiness.com.');
      return;
    }
    const validUrl = isValidScanDomain(quickScanUrl);
    if (!validUrl) {
      setQuickScanError('That does not look like a valid website address. Try something like example.com.');
      return;
    }
    setQuickScanError('');
    navigate(`/tools/analyzer?url=${encodeURIComponent(validUrl)}`);
  };

  // Detect coarse-pointer touch devices (real phones/tablets) so native compositor scrolling stays silky-smooth
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: none) and (pointer: coarse)');
    const onChange = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const disableParallax = prefersReduced || isTouchDevice;

  // Subtle GPU-only exit glide on desktop only (phones use pure native compositor scrolling for zero jitter)
  const { scrollYProgress } = useScroll({
    target: heroWrapRef,
    offset: ['start start', 'end start'],
  });
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, disableParallax ? 0 : -36]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.9, 1], [1, disableParallax ? 1 : 0.88, disableParallax ? 1 : 0.72]);
  const wordmarkParallaxY = useTransform(scrollYProgress, [0, 1], [0, disableParallax ? 0 : 20]);

  // Unified full-screen hero glide — identical smooth physics on PC, tablet & mobile
  // - Slight intentional scroll down from hero -> smoothly glides whole hero up, next section fully in
  // - Slight intentional scroll up from next section -> smoothly glides hero back to full screen
  // - Uses a consistent 520ms ease-out-cubic rAF glide so it never rushes, never jerks, never rests halfway
  // - Strictly scoped to 0 < scrollY < heroH so the rest of the page scrolls 100% natively without trapping
  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;

    document.documentElement.classList.remove('sx-home-snap');

    let settleTimer = 0;
    let rafId = 0;
    let isTouching = false;
    let isPointerDown = false;
    let isGliding = false;
    let lastScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    let lastDirection: 'down' | 'up' = 'down';
    let cachedHeroH = 0;

    const getScrollY = () => window.scrollY || document.documentElement.scrollTop || 0;

    const measureHeroHeight = () => {
      const el = heroWrapRef.current;
      cachedHeroH = el ? Math.round(el.getBoundingClientRect().height) : window.innerHeight || 0;
      return cachedHeroH;
    };

    measureHeroHeight();

    const hasOpenDialog = () => Boolean(document.querySelector('[role="dialog"]'));

    const cancelGlide = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isGliding = false;
    };

    const clearAll = () => {
      window.clearTimeout(settleTimer);
      cancelGlide();
    };

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const glideTo = (targetY: number) => {
      const startY = getScrollY();
      const distance = targetY - startY;
      if (Math.abs(distance) <= 1.5) return;

      cancelGlide();
      isGliding = true;

      // Scale duration softly with remaining distance (340ms–540ms) so short snaps don't drag & full glides feel silky
      const heroH = cachedHeroH || measureHeroHeight() || 1;
      const ratio = Math.min(1, Math.abs(distance) / heroH);
      const duration = Math.round(340 + 200 * ratio);
      const startTime = performance.now();

      const step = (now: number) => {
        if (!isGliding) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutCubic(progress);
        const nextY = startY + distance * eased;

        window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
          rafId = 0;
          isGliding = false;
          lastScrollY = getScrollY();
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const settleIfHalfway = () => {
      if (isTouching || isPointerDown || isGliding || hasOpenDialog()) return;
      const heroH = cachedHeroH || measureHeroHeight();
      if (heroH <= 0) return;

      const curY = getScrollY();
      // Strictly inside hero transition zone only — never traps the rest of the page
      if (curY <= 2 || curY >= heroH - 2) return;

      const edgeThreshold = Math.max(12, heroH * 0.025);
      let target: number;
      if (lastDirection === 'down') {
        target = curY >= edgeThreshold ? heroH : 0;
      } else {
        target = curY <= heroH - edgeThreshold ? 0 : heroH;
      }

      if (Math.abs(target - curY) > 1.5) {
        glideTo(target);
      }
    };

    const scheduleSettle = (delayMs: number) => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settleIfHalfway, delayMs);
    };

    const handleTouchStart = () => {
      isTouching = true;
      clearAll();
    };

    const handleTouchEnd = () => {
      isTouching = false;
      scheduleSettle(140);
    };

    const handlePointerDown = (e: PointerEvent) => {
      // Only treat mouse/pen press near the scrollbar edge (within 24px of right edge) as scrollbar drag
      // so normal button/link clicks inside the page can never freeze hero settling
      if (
        (e.pointerType === 'mouse' || e.pointerType === 'pen') &&
        e.clientX >= window.innerWidth - 24
      ) {
        isPointerDown = true;
        clearAll();
      } else if (isGliding) {
        cancelGlide();
      }
    };

    const handlePointerUp = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      scheduleSettle(120);
    };

    const handleWindowBlur = () => {
      isTouching = false;
      isPointerDown = false;
      cancelGlide();
    };

    const handleWheel = (e: WheelEvent) => {
      if (hasOpenDialog()) return;
      if (e.deltaY > 0.5) lastDirection = 'down';
      else if (e.deltaY < -0.5) lastDirection = 'up';

      // Let user immediately interrupt any glide in progress
      if (isGliding) {
        cancelGlide();
      }
      const heroH = cachedHeroH || measureHeroHeight();
      const y = getScrollY();
      if (y >= 0 && y <= heroH + 4) {
        scheduleSettle(110);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (hasOpenDialog()) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
        lastDirection = 'down';
        cancelGlide();
        scheduleSettle(90);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
        lastDirection = 'up';
        cancelGlide();
        scheduleSettle(90);
      }
    };

    const handleScroll = () => {
      const y = getScrollY();
      if (y > lastScrollY + 1) lastDirection = 'down';
      else if (y < lastScrollY - 1) lastDirection = 'up';
      lastScrollY = y;

      if (isGliding || isTouching || isPointerDown || hasOpenDialog()) return;

      const heroH = cachedHeroH || measureHeroHeight();
      if (y > 2 && y < heroH - 2) {
        scheduleSettle(140);
      }
    };

    const handleScrollEnd = () => {
      if (isGliding) return;
      window.clearTimeout(settleTimer);
      settleIfHalfway();
    };

    const handleOrientationOrResize = () => {
      measureHeroHeight();
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleWindowBlur, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scrollend', handleScrollEnd as EventListener, { passive: true });
    window.addEventListener('orientationchange', handleOrientationOrResize, { passive: true });
    window.addEventListener('resize', handleOrientationOrResize, { passive: true });

    return () => {
      clearAll();
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scrollend', handleScrollEnd as EventListener);
      window.removeEventListener('orientationchange', handleOrientationOrResize);
      window.removeEventListener('resize', handleOrientationOrResize);
    };
  }, [prefersReduced]);

  const capabilityItems: { label: string; to: string }[] = [
    { label: 'Hospitality & Resorts', to: '/projects' },
    { label: 'Clinics & Healthcare', to: '/projects' },
    { label: 'Architecture Studios', to: '/projects' },
    { label: 'Local Businesses', to: '/services' },
    { label: 'Web & Mobile Apps', to: '/services#web-mobile-apps' },
    { label: 'AI Workflow Automation', to: '/services#ai-automation' },
    { label: `${totalToolsCount} Free Browser Tools`, to: '/tools' },
    { label: 'Direct Founder Access', to: '/about' },
  ];

  return (
    <div className="min-h-screen w-full max-w-full bg-[#EEF0F4] text-[#171A24] pb-6 sm:pb-8 space-y-10 sm:space-y-14 overflow-x-clip">
      <SEO
        title="SamaXon Digital Solutions — Custom Websites, Apps & AI Automation"
        description="SamaXon Digital Solutions designs and builds custom websites, mobile apps, and AI workflows for businesses in Delhi-NCR and across India. Review a clickable live demo in 48 hours before kickoff."
        canonicalPath="/"
      />

      {/* =====================================================================
          1. FULL-SCREEN DEEP-BLUE SAMAXON HERO (STABLE 100svh, EDGE-TO-EDGE FULL BLEED)
         ===================================================================== */}
      <div
        ref={heroWrapRef}
        className="w-full max-w-full min-w-0 p-0 m-0 overflow-hidden bg-[#06132E]"
      >
        <section
          ref={heroRef}
          id="hero-section"
          data-dark-hero="true"
          data-hero-section="true"
          className="sx-dark-hero-surface relative w-full max-w-full min-w-0 min-h-[100svh] overflow-hidden flex flex-col justify-between text-white border-0 outline-none ring-0 shadow-none"
        >
          {/* Ambient Deep-Blue / Indigo Radial Glow + Masked Hairline Grid + Fine Grain (desktop-only drift & grain) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="sx-hero-glow-drift absolute top-[18%] left-1/2 w-[92%] max-w-[1040px] h-[68%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse 68% 58% at 50% 44%, rgba(81, 70, 214, 0.44) 0%, rgba(47, 124, 246, 0.30) 44%, transparent 74%)',
              }}
            />
            <div
              className="absolute -bottom-24 -right-20 w-[460px] h-[460px] rounded-full opacity-75"
              style={{
                background:
                  'radial-gradient(circle, rgba(82, 152, 250, 0.28) 0%, transparent 64%)',
              }}
            />
            <div
              className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full opacity-55"
              style={{
                background:
                  'radial-gradient(circle, rgba(81, 70, 214, 0.28) 0%, transparent 65%)',
              }}
            />
            <div className="absolute inset-0 sx-hero-grid-dark" />
            <div className="hidden md:block absolute inset-0 sx-hero-grain opacity-[0.03]" />
          </div>

          {/* Centerpiece Content Stage (GPU-only transform/opacity exit glide on desktop, static on touch phones) */}
          <motion.div
            style={
              disableParallax
                ? undefined
                : {
                    y: heroContentY,
                    opacity: heroContentOpacity,
                  }
            }
            className="relative z-10 flex-1 flex flex-col justify-center items-center text-center w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 pt-[88px] sm:pt-[100px] pb-6 sm:pb-8 md:will-change-[transform,opacity]"
          >
            {/* Eyebrow with Delicate Flanking Hairline Rules */}
            <div
              className="sx-hero-fade-up inline-flex items-center justify-center gap-3 sm:gap-4 mb-3 sm:mb-4"
              style={{ animationDelay: '0ms' }}
            >
              <span aria-hidden="true" className="hidden sm:block w-10 h-px bg-white/30" />
              <span className="text-[12px] sm:text-[13.5px] font-semibold tracking-[0.025em] text-[#C7D7FF]">
                {SITE_CONFIG.address.city} · Demo-First Digital Studio
              </span>
              <span aria-hidden="true" className="hidden sm:block w-10 h-px bg-white/30" />
            </div>

            {/* Monumental Brand Centerpiece Wordmark */}
            <motion.div
              style={disableParallax ? undefined : { y: wordmarkParallaxY }}
              aria-hidden="true"
              className="w-full overflow-hidden pb-2 select-none"
            >
              <div
                className="sx-hero-wordmark font-display font-extrabold uppercase tracking-[-0.045em] leading-[0.88] text-[clamp(2.9rem,15.2vw,13rem)] bg-[linear-gradient(180deg,#FFFFFF_0%,#EBF1FF_58%,rgba(199,215,255,0.88)_100%)] bg-clip-text text-transparent whitespace-nowrap"
                style={{ animationDelay: '80ms' }}
              >
                SAMAXON
              </div>
            </motion.div>

            {/* Primary Offer Headline (Real Spaces, Controlled Line Breaks, Zero Orphan Word) */}
            <h1 className="font-display font-semibold tracking-[-0.015em] [word-spacing:0.04em] text-white leading-[1.2] text-[clamp(1.22rem,4.9vw,1.65rem)] sm:text-[clamp(1.65rem,3.3vw,2.5rem)] lg:text-[clamp(2.15rem,2.9vw,2.75rem)] max-w-4xl mt-3 sm:mt-4 [text-wrap:balance]">
              <span className="block overflow-hidden pb-[0.12em]">
                <span className="sx-hero-line" style={{ animationDelay: '200ms' }}>
                  {'Custom websites, apps & AI tools —'}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.12em]">
                <span className="sx-hero-line" style={{ animationDelay: '280ms' }}>
                  <span className="inline-block text-[#B3CEFF]">
                    {'live demo in 48 hours'}
                  </span>{' '}
                  <span className="inline-block text-white">
                    {'before you commit.'}
                  </span>
                </span>
              </span>
            </h1>

            {/* Primary White CTA Pill + Quiet Secondary Link */}
            <div
              className="sx-hero-fade-up flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 mt-6 sm:mt-8 w-full sm:w-auto"
              style={{ animationDelay: '360ms' }}
            >
              <Link
                to="/contact"
                id="hero-request-demo-cta"
                className="w-full sm:w-auto min-h-[50px] sm:min-h-[54px] px-7 sm:px-8 py-3.5 rounded-full bg-white hover:bg-[#F1F5FF] text-[#0B1736] text-[14.5px] sm:text-[15.5px] font-bold shadow-[0_18px_40px_-10px_rgba(3,9,24,0.52),inset_0_1px_0_rgba(255,255,255,1)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Request Your 48-Hour Demo</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              </Link>

              <Link
                to="/projects"
                id="hero-explore-work-cta"
                className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-[14.5px] sm:text-[15px] font-semibold text-white hover:text-[#CFE0FF] transition-colors underline underline-offset-[6px] decoration-white/60 hover:decoration-white whitespace-nowrap"
              >
                <span>Explore Live Builds</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              </Link>
            </div>
          </motion.div>

          {/* Anchored Bottom Slim Stats Bar (Distinct info, clear contrast) */}
          <div
            className="sx-hero-fade-up relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 pb-6 sm:pb-7 lg:pb-8"
            style={{ animationDelay: '440ms' }}
          >
            <div className="pt-4 border-t border-white/20 grid grid-cols-3 divide-x divide-white/20 max-w-3xl mx-auto text-center tabular-nums">
              <div className="px-2 sm:px-6 min-w-0">
                <div className="text-[14px] min-[400px]:text-[16.5px] sm:text-[21px] lg:text-[23px] font-bold text-white leading-tight whitespace-nowrap">
                  <RollingNumber value={liveServices.length} suffix=" Services" animateOnMount durationMs={640} staggerMs={40} />
                </div>
                <div className="text-[11.5px] sm:text-[13px] text-[#E2ECFF] mt-1 leading-snug">
                  Web, apps &amp; growth
                </div>
              </div>
              <div className="px-1.5 sm:px-6 min-w-0">
                <div className="text-[13px] min-[400px]:text-[15.5px] sm:text-[21px] lg:text-[23px] font-bold text-white leading-tight whitespace-nowrap">
                  <span className="font-semibold text-white/90 text-[0.84em] mr-0.5">From </span>
                  <RollingNumber value={15000} prefix="₹" animateOnMount durationMs={760} staggerMs={40} />
                </div>
                <div className="text-[11.5px] sm:text-[13px] text-[#E2ECFF] mt-1 leading-snug">
                  Starter websites
                </div>
              </div>
              <div className="px-2 sm:px-6 min-w-0">
                <div className="text-[14px] min-[400px]:text-[16.5px] sm:text-[21px] lg:text-[23px] font-bold text-white leading-tight whitespace-nowrap">
                  <RollingNumber value={totalToolsCount} suffix=" Free Tools" animateOnMount durationMs={700} staggerMs={40} />
                </div>
                <div className="text-[11.5px] sm:text-[13px] text-[#E2ECFF] mt-1 leading-snug">
                  SEO, PDF &amp; image
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =====================================================================
          1B. HONEST SECTOR & CAPABILITY STRIP (NO FAKE LOGOS OR RATINGS)
         ===================================================================== */}
      <section aria-label="Industries and capabilities" className="max-w-7xl mx-auto px-4 sm:px-6 !mt-0 pt-20 sm:pt-24">
        <div className="sx-marquee-mask py-3 border-y border-slate-900/[0.07]">
          <div className="sx-marquee-track items-center">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className={`flex shrink-0 items-center gap-8 sm:gap-12 pr-8 sm:pr-12 ${
                  dup === 1 ? 'motion-reduce:hidden' : 'motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0 motion-reduce:gap-x-6 motion-reduce:gap-y-2'
                }`}
              >
                {capabilityItems.map((item) => (
                  <Link
                    key={`${dup}-${item.label}`}
                    to={item.to}
                    tabIndex={dup === 1 ? -1 : undefined}
                    className="text-[13px] sm:text-[13.5px] font-semibold text-[#4B5565] hover:text-[#5146D6] transition-colors whitespace-nowrap inline-flex items-center gap-8 sm:gap-12"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[#5146D6]/50">
                      ·
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SERVICES BENTO GRID — COMPLETE DIGITAL CAPABILITIES (11 SERVICES)
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="services-section">
        <ScrollReveal className="bento-surface p-5 sm:p-10 lg:p-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Everything Digital · 11 Services</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                One studio for everything your business needs online.
              </h2>
              <p className="text-[14.5px] sm:text-[15.5px] text-[#4B5565] leading-relaxed">
                From websites, apps, bots, and AI automation to SEO, Google Maps, audits, and graphic design — inspect our full range below.
              </p>
            </div>
            <Link
              to="/services"
              className="soft-pill min-h-[44px] px-5 py-2.5 text-[13.5px] self-start md:self-auto whitespace-nowrap"
            >
              <span>View Full Service Details</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            </Link>
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {liveServices.map((service, idx) => {
              const IconComponent = service.icon;
              const isWideLastCard = liveServices.length % 3 === 2 && idx === liveServices.length - 1;
              return (
                <StaggerItem
                  key={service.id}
                  className={`h-full ${isWideLastCard ? 'lg:col-span-2' : ''}`}
                >
                  <article
                    className={`soft-card soft-card-hover p-4 sm:p-5 flex flex-col justify-between h-full text-left gap-4 sm:gap-5 ${
                      isWideLastCard ? 'lg:flex-row lg:items-stretch lg:gap-6' : ''
                    }`}
                  >
                    {/* Matched Deep-Blue Agency Visual (Lazy-loaded, Fixed Aspect Ratio = Zero CLS, Safe Fallback) */}
                    <Link
                      to={`/services#${service.id}`}
                      aria-label={`View ${service.title} details`}
                      className={`group relative block overflow-hidden rounded-[16px] bg-[#06132E] shrink-0 aspect-[16/9] ${
                        isWideLastCard ? 'w-full lg:w-[44%] lg:aspect-auto lg:min-h-[210px]' : 'w-full'
                      }`}
                    >
                      <ServiceImage
                        src={service.image}
                        fallbackSrc={`/images/services/${service.id}.webp`}
                        alt={service.imageAlt}
                        title={service.shortTitle}
                        icon={IconComponent}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="flex flex-col justify-between flex-1 gap-4 min-w-0">
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2 min-w-0">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-[10px] ${service.pillStyle} flex items-center justify-center shrink-0`}
                            >
                              <IconComponent className="w-4 h-4" strokeWidth={1.9} />
                            </span>
                            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#596273] whitespace-nowrap">
                              {service.category}
                            </span>
                          </span>
                          <span className="text-[12px] font-semibold text-[#5146D6] whitespace-nowrap shrink-0 tabular-nums pt-1.5">
                            {service.priceLabel}
                          </span>
                        </div>

                        <h3 className="text-[18px] sm:text-[19px] font-bold text-[#171A24] leading-snug">
                          {service.title}
                        </h3>

                        <p className="text-[13.5px] sm:text-[14px] text-[#4B5565] leading-relaxed">
                          {service.benefit}
                        </p>

                        {service.priceNote && (
                          <p className="text-[12px] font-medium text-[#596273]">
                            {service.priceNote}
                          </p>
                        )}
                      </div>

                      <div className="mt-auto pt-3 border-t border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <Link
                          to={`/services#${service.id}`}
                          className="min-h-[36px] text-[12.5px] font-semibold text-[#596273] hover:text-[#171A24] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>What&rsquo;s included</span>
                        </Link>
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.ctaService)}`}
                          className="min-h-[36px] text-[13px] font-semibold text-[#5146D6] hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                        >
                          <span>{service.ctaLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                        </Link>
                      </div>
                    </div>
                  </article>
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
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left px-1">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Selected Work &amp; Architecture</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Inspect our build quality before you inquire.
              </h2>
              <p className="text-[15px] text-[#4B5565]">
                Explore interactive concept builds showing the layout quality, booking flows, and mobile polish we create.
              </p>
            </div>
            <Link
              to="/projects"
              className="soft-pill min-h-[44px] px-5 py-2.5 text-[13.5px] self-start md:self-auto whitespace-nowrap"
            >
              <span>View Full Portfolio</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            </Link>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {liveProjects.slice(0, 3).map((project) => (
              <StaggerItem key={project.id} className="h-full">
                <article className="group bento-surface soft-card-hover p-5 sm:p-6 flex flex-col justify-between text-left gap-5 h-full">
                  <div className="space-y-4">
                    <ProjectMockupFrame project={project} />

                    <div className="space-y-2 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#596273]">
                        <span className="font-semibold text-[#171A24]">
                          {project.statusLabel}
                        </span>
                        <span className="font-medium">{project.sector}</span>
                      </div>

                      <h3 className="text-xl font-bold text-[#171A24] leading-snug">
                        {project.title}
                      </h3>
                      <p className="text-[14px] text-[#4B5565] leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto space-y-4 pt-3 border-t border-slate-900/[0.07]">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-medium text-[#596273]">
                      {project.techStack.map((tech, idx) => (
                        <span key={tech} className="inline-flex items-center gap-2.5">
                          <span>{tech}</span>
                          {idx < project.techStack.length - 1 && (
                            <span aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActivePreviewProject(project)}
                        className="soft-pill min-h-[40px] px-4 py-2 text-[13px] cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                        <span>Inspect Architecture</span>
                      </button>

                      <Link
                        to={`/contact?project=${encodeURIComponent(project.title)}`}
                        className="min-h-[40px] text-[13px] font-semibold text-[#5146D6] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>Request Similar</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      </Link>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* =====================================================================
          4. FREE WEBSITE AUDIT SUITE + FREE BROWSER TOOLS + PARTNER SPOTLIGHT
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="audit-and-tools-spotlight">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Flagship Card: Website SEO, Speed, Security, AEO & GEO Audit Suite */}
          <ScrollReveal className="lg:col-span-7 h-full">
            <div className="bento-surface p-6 sm:p-8 lg:p-9 flex flex-col justify-between text-left gap-6 h-full">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-semibold text-[#5146D6] inline-flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>Live Diagnostic &amp; Lead-Gen Suite</span>
                  </span>
                  <span className="font-medium text-[#596273]">Free Website Check</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24] leading-tight">
                  Check your website for SEO, speed, AI search &amp; security gaps.
                </h2>

                <p className="text-[14.5px] sm:text-[15px] text-[#4B5565] leading-relaxed">
                  Enter any public website address to inspect titles, headings, structured data, page speed hints, security headers, and AI search readiness — in plain English.
                </p>

                {/* Interactive Mini URL Scan Launcher */}
                <form
                  onSubmit={handleQuickScan}
                  noValidate
                  className="soft-card p-3 sm:p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <label htmlFor="home-quick-scan-url" className="sr-only">
                      Website domain to scan
                    </label>
                    <div className="relative flex-1 min-w-0">
                      <Globe
                        className="w-4 h-4 text-[#596273] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.8}
                      />
                      <input
                        id="home-quick-scan-url"
                        type="text"
                        value={quickScanUrl}
                        onChange={(e) => {
                          setQuickScanUrl(e.target.value);
                          if (quickScanError) setQuickScanError('');
                        }}
                        aria-invalid={Boolean(quickScanError)}
                        aria-describedby={quickScanError ? 'home-quick-scan-error' : undefined}
                        placeholder="Enter any domain (e.g. yourbusiness.com)"
                        className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#F4F6FA] border text-[14px] text-[#171A24] placeholder:text-[#7C8598] focus:outline-none focus:ring-2 transition-all ${
                          quickScanError
                            ? 'border-rose-400 focus:ring-rose-200 focus:border-rose-500'
                            : 'border-slate-900/[0.08] focus:ring-[#5146D6]/30 focus:border-[#5146D6]/50'
                        }`}
                      />
                    </div>
                    <button
                      type="submit"
                      className="soft-cta-indigo min-h-[44px] px-5 py-2.5 text-[13.5px] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Search className="w-4 h-4 shrink-0" strokeWidth={2} />
                      <span>Run Free Scan</span>
                    </button>
                  </div>

                  {quickScanError && (
                    <p id="home-quick-scan-error" role="alert" className="text-[12.5px] font-medium text-rose-600 px-1">
                      {quickScanError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="text-[#596273] font-medium">Try sample:</span>
                    {['samaxon.site', 'example.com'].map((domain) => (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => {
                          setQuickScanError('');
                          navigate(`/tools/analyzer?url=${encodeURIComponent(`https://${domain}`)}`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#EEF0F6] hover:bg-[#E2E6F2] text-[#353D4D] hover:text-[#5146D6] font-medium transition-colors cursor-pointer"
                      >
                        {domain}
                      </button>
                    ))}
                  </div>
                </form>

                {/* Honest What We Check Cards (no fake pre-checked scores before running a scan) */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {[
                    {
                      label: 'Search Visibility',
                      detail: 'Page titles, descriptions, headings & structured data',
                      badge: 'Included',
                    },
                    {
                      label: 'Loading Speed',
                      detail: 'Response time, image size & mobile loading hints',
                      badge: 'Included',
                    },
                    {
                      label: 'AI Search Clarity',
                      detail: 'Clear answers and question headings for AI tools',
                      badge: 'Included',
                    },
                    {
                      label: 'Security Basics',
                      detail: 'HTTPS padlock and browser safety settings',
                      badge: 'Included',
                    },
                  ].map((item) => (
                    <div key={item.label} className="soft-card p-3.5 sm:p-4 text-left space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-bold text-[#171A24] leading-snug">
                          {item.label}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#5146D6] whitespace-nowrap">
                          {item.badge}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#596273] leading-snug">
                        {item.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-900/[0.07]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/tools/analyzer"
                    className="soft-pill min-h-[42px] px-4 py-2 text-[13px] whitespace-nowrap"
                  >
                    <Gauge className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={2} />
                    <span>Website Analyzer</span>
                  </Link>
                  <Link
                    to="/tools/website-seo-audit"
                    className="soft-pill min-h-[42px] px-4 py-2 text-[13px] whitespace-nowrap"
                  >
                    <span>Website SEO Audit</span>
                  </Link>
                  <Link
                    to="/tools/website-speed-checker"
                    className="soft-pill min-h-[42px] px-4 py-2 text-[13px] whitespace-nowrap"
                  >
                    <span>Website Speed Checker</span>
                  </Link>
                </div>
                <span className="text-[12px] font-medium text-[#596273] whitespace-nowrap">
                  No signup required
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Curated Free Tools Directory + Referral Partner Program */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* Free Browser Tools Card */}
            <ScrollReveal delay={0.08} className="flex-1">
              <div className="bento-surface p-6 sm:p-7 space-y-4 text-left h-full flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#5146D6] inline-flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
                      <span>{`${totalToolsCount} Free Browser Utilities`}</span>
                    </span>
                    <Link
                      to="/tools"
                      onPointerEnter={() => {
                        import('./Tools').catch(() => {});
                      }}
                      onFocus={() => {
                        import('./Tools').catch(() => {});
                      }}
                      className="min-h-[40px] px-2 -mr-2 rounded-lg text-[13px] font-semibold text-[#5146D6] hover:bg-[#5146D6]/8 hover:underline active:scale-[0.97] transition-all inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>{`All ${totalToolsCount} Tools`}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </div>

                  <h3 className="text-xl font-bold text-[#171A24] leading-snug">
                    No-signup SEO, image, PDF &amp; GST calculators.
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 items-stretch">
                    {QUICK_TOOLS.map((tool) => (
                      <Link
                        key={tool.path}
                        to={tool.path}
                        className="soft-card soft-card-hover p-3.5 flex flex-col justify-start gap-1.5 text-left h-full"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[13.5px] font-bold text-[#171A24] leading-snug">
                            {tool.name}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#5146D6] shrink-0 mt-0.5" />
                        </div>
                        <span className="text-[12px] text-[#4B5565] leading-relaxed">
                          {tool.desc}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12.5px] font-medium text-[#596273]">
                    Instant access · Zero login required
                  </span>
                  <Link
                    to="/tools"
                    className="soft-pill min-h-[38px] px-4 py-1.5 text-[12.5px] whitespace-nowrap"
                  >
                    <span>Explore Directory</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#5146D6] shrink-0" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            {/* Partner Program Card */}
            <ScrollReveal delay={0.14}>
              <div className="bento-surface p-6 sm:p-7 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0D8A65]">
                    <Handshake className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>SamaXon Partner Program</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#171A24] leading-snug">
                    Earn 15%–20% direct referral payouts.
                  </h3>
                  <p className="text-[13.5px] text-[#4B5565] leading-relaxed">
                    Refer a founder or business seeking a website, app, or automation build.
                  </p>
                </div>
                <Link
                  to="/partner"
                  className="soft-pill min-h-[44px] px-5 py-2.5 text-[13.5px] shrink-0 self-start sm:self-center whitespace-nowrap"
                >
                  <span>Calculate Payout</span>
                  <ArrowRight className="w-4 h-4 text-[#5146D6] shrink-0" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. HOW OUR 48-HOUR DEMO PROCESS WORKS
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="process-section">
        <ScrollReveal className="bento-surface p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="max-w-2xl text-left space-y-2">
            <span className="section-eyebrow block">How It Works</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
              Three calm steps from brief to production launch.
            </h2>
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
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
              <StaggerItem
                key={item.step}
                className="soft-card soft-card-hover p-6 text-left flex flex-col justify-start space-y-4 h-full"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-full ${item.pillClass} font-bold text-sm flex items-center justify-center shrink-0 tabular-nums`}
                  >
                    {item.step}
                  </span>
                  <span className="text-[12px] font-semibold text-[#596273]">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#171A24] leading-snug">{item.title}</h3>
                <p className="text-[14px] text-[#4B5565] leading-relaxed">{item.desc}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </ScrollReveal>
      </section>

      {/* =====================================================================
          6. TRANSPARENT INR PRICING PREVIEW
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="pricing-preview-section">
        <div className="space-y-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left px-1">
            <div className="space-y-2 max-w-2xl">
              <span className="section-eyebrow block">Transparent Pricing</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24]">
                Clear INR packages. No surprise retainers.
              </h2>
              <p className="text-[15px] text-[#4B5565]">
                Every tier starts with a 48-hour live demo preview and includes complete source code ownership.
              </p>
            </div>
            <Link
              to="/pricing"
              className="soft-pill min-h-[44px] px-5 py-2.5 text-[13.5px] self-start md:self-auto whitespace-nowrap"
            >
              <span>Compare Full Feature Matrix</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            </Link>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {livePricingPlans.map((plan) => {
              const nameLower = (plan.name || '').toLowerCase();
              const staticMatch =
                plan.id === 'price-custom' || plan.category === 'app' || nameLower.includes('app') || nameLower.includes('ai')
                  ? PRICING_TIERS[2]
                  : plan.id === 'price-growth' || plan.popular || nameLower.includes('growth')
                  ? PRICING_TIERS[1]
                  : PRICING_TIERS[0];
              const priceRange = staticMatch.priceRange;
              const badgeLabel = plan.popular ? 'Most Popular' : '';
              const tagline =
                plan.category === 'app'
                  ? 'Full-Stack & AI'
                  : plan.popular
                  ? 'Growing Businesses'
                  : 'Launch & Lead-Gen';
              const ctaLabel =
                plan.category === 'app'
                  ? 'Discuss Custom Scope'
                  : plan.popular
                  ? 'Request Growth Demo'
                  : 'Request Starter Demo';
              return (
                <StaggerItem key={plan.id} className="h-full">
                  <div
                    className={`p-6 sm:p-8 flex flex-col justify-between text-left gap-6 h-full soft-card-hover ${
                      plan.popular
                        ? 'bento-surface ring-2 ring-[#5146D6]/25 lg:-translate-y-2'
                        : 'soft-card'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-semibold text-[#5146D6]">{tagline}</span>
                        {badgeLabel && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#5146D6]/12 text-[#5146D6] border border-[#5146D6]/20 text-[11px] font-bold whitespace-nowrap">
                            {badgeLabel}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-[#171A24] leading-snug">
                          {plan.name}
                        </h3>
                        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                          <span className="text-[28px] sm:text-3xl font-bold text-[#171A24] tracking-tight">
                            {plan.price}
                          </span>
                        </div>
                        <div className="text-[12.5px] font-semibold text-[#4B5565] mt-1">
                          {priceRange}
                        </div>
                        <div className="text-[12.5px] font-medium text-[#596273] mt-1.5 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                          <span>{`Typical delivery: ${plan.deliveryTime}`}</span>
                        </div>
                      </div>

                      <p className="text-[14px] text-[#4B5565] leading-relaxed">
                        {plan.subtitle}
                      </p>

                      <ul className="space-y-2.5 pt-3 border-t border-slate-900/[0.07]">
                        {(plan.features || []).map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-[13.5px] text-[#171A24] leading-snug"
                          >
                            <CheckCircle2
                              className="w-4 h-4 text-[#0D8A65] shrink-0 mt-0.5"
                              strokeWidth={1.9}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to={`/contact?package=${encodeURIComponent(plan.name)}`}
                      className={`mt-auto min-h-[48px] w-full py-3 px-5 text-[14px] whitespace-nowrap ${
                        plan.popular ? 'soft-cta-indigo' : 'soft-cta-dark'
                      }`}
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                    </Link>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* =====================================================================
          7. FREQUENTLY ASKED QUESTIONS
         ===================================================================== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-24" id="faq">
        <div id="faq-section" className="scroll-mt-24" />
        <ScrollReveal className="bento-surface p-6 sm:p-10 space-y-6">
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
                    className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-[15.5px] font-semibold text-[#171A24] leading-snug">
                      {faq.q}
                    </span>
                    <span className="soft-pill-inset w-9 h-9 flex items-center justify-center shrink-0">
                      <ChevronDown
                        className={`w-4 h-4 text-[#4B5565] transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'rotate-180 text-[#5146D6]' : ''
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
                      <div className="px-5 pb-5 pt-3 text-[14.5px] text-[#4B5565] leading-relaxed border-t border-slate-900/[0.06] space-y-2">
                        <p>{faq.a}</p>
                        {faq.link && (
                          <Link
                            to={faq.link.to}
                            className="inline-flex items-center gap-1 text-[#5146D6] font-semibold hover:underline"
                          >
                            <span>{faq.link.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* =====================================================================
          8. BOTTOM CALL TO ACTION
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" id="cta-section">
        <ScrollReveal className="bento-surface p-7 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-left">
          <div className="space-y-3 max-w-2xl">
            <span className="section-eyebrow block">Ready When You Are</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#171A24] [text-wrap:balance]">
              Let&rsquo;s build your <span className="whitespace-nowrap">48-hour</span> live preview.
            </h2>
            <p className="text-[15.5px] text-[#4B5565] leading-relaxed">
              Send your project brief online or message us directly on WhatsApp. We respond with a clear plan and start preparing your interactive demo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/contact"
              className="soft-cta-dark min-h-[48px] px-7 py-3.5 text-[14.5px] whitespace-nowrap"
            >
              <span>Request Your 48-Hour Demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
            </Link>
            <a
              href={getWhatsAppInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-pill min-h-[48px] px-6 py-3.5 text-[14.5px] whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 text-[#0D8A65] shrink-0" strokeWidth={1.9} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </ScrollReveal>
      </section>

      <ProjectPreviewModal
        project={activePreviewProject}
        onClose={() => setActivePreviewProject(null)}
      />
    </div>
  );
}
