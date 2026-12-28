import { useState, useEffect, useLayoutEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, useNavigationType, Navigate } from 'react-router-dom';
import { Wrench, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ConversionOptimiser from './components/ConversionOptimiser';
import CookieConsent from './components/CookieConsent';
import SEO from './components/SEO';
import {
  SkeletonPageHero,
  SkeletonToolsGrid,
  SkeletonToolWorkspace,
  SkeletonAdminDashboard,
  SkeletonCareerCards,
} from './components/ui/CustomLoadingState';
import TopRouteProgress from './components/ui/TopRouteProgress';
import { analytics } from './utils/analytics';
import ErrorBoundary from './components/ErrorBoundary';
import { useSmoothInertiaScroll, resetScrollToTop, resizeSmoothScroll, smoothScrollTo } from './utils/motion';
import { dismissBootSkeleton } from './main';
import AnnouncementBar from './components/ui/AnnouncementBar';
import { fetchBrandNavbarConfigFromSupabase } from './utils/brandNavbarConfig';

// Eagerly import core agency routes for instant 0ms navigation (zero loading spinner flash)
import Home from './pages/Home';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import Pricing from './pages/Pricing';
import About from './pages/About';

// Lazy-load form-backed, secondary, content, tools, and isolated admin routes
const Contact = lazy(() => import('./pages/Contact'));
const Partner = lazy(() => import('./pages/Partner'));
const Careers = lazy(() => import('./pages/Careers'));
const AuditFixRequest = lazy(() => import('./pages/AuditFixRequest'));
const SamaXonEdge = lazy(() => import('./pages/SamaXonEdge'));
const ClientControl = lazy(() => import('./pages/ClientControl'));
const LegalPages = lazy(() => import('./pages/LegalPages'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const SEOPage = lazy(() => import('./pages/SEOPage'));
const Founder = lazy(() => import('./pages/Founder'));
const Team = lazy(() => import('./pages/Team'));
const Company = lazy(() => import('./pages/Company'));
const CaseStudies = lazy(() => import('./pages/CaseStudies'));
const CaseStudyDetail = lazy(() => import('./pages/CaseStudyDetail'));
const SelectDirection = lazy(() => import('./pages/SelectDirection'));
const Tools = lazy(() => import('./pages/Tools'));
const ServiceRequest = lazy(() => import('./pages/ServiceRequest'));
const Guides = lazy(() => import('./pages/Guides'));
const Updates = lazy(() => import('./pages/Updates'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoadingFallback() {
  const { pathname } = useLocation();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <div className="min-h-screen bg-[#EEF0F4] p-4 sm:p-6">
        <SkeletonAdminDashboard />
      </div>
    );
  }
  if (pathname === '/tools' || pathname.startsWith('/tools/category/')) {
    return <SkeletonToolsGrid />;
  }
  if (pathname.startsWith('/tools/')) {
    return (
      <div className="min-h-screen bg-[#EEF0F4] pt-24 pb-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <SkeletonToolWorkspace />
      </div>
    );
  }
  if (pathname === '/careers') {
    return (
      <div className="min-h-screen bg-[#EEF0F4] pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <SkeletonCareerCards />
      </div>
    );
  }
  return <SkeletonPageHero />;
}

// Ensure browser automatic scroll restoration is disabled so transitions don't jump
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

const PROJECTS_SCROLL_KEY = 'samaxon_projects_scroll_pos';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();

  // Save scroll position while browsing /projects so browser Back restores it cleanly
  useEffect(() => {
    if (pathname !== '/projects') return;
    let rafId: number | null = null;
    const savePos = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        try {
          sessionStorage.setItem(PROJECTS_SCROLL_KEY, String(Math.round(window.scrollY || 0)));
        } catch {}
      });
    };
    window.addEventListener('scroll', savePos, { passive: true });
    return () => {
      window.removeEventListener('scroll', savePos);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };
      if (!scrollToTarget()) {
        const raf = window.requestAnimationFrame(() => {
          if (!scrollToTarget()) {
            window.setTimeout(scrollToTarget, 120);
          }
          resizeSmoothScroll();
        });
        return () => window.cancelAnimationFrame(raf);
      }
      resizeSmoothScroll();
      return;
    }

    // Restore /projects scroll position on browser Back/Forward
    if (pathname === '/projects' && navType === 'POP') {
      let savedY = 0;
      try {
        savedY = Number.parseInt(sessionStorage.getItem(PROJECTS_SCROLL_KEY) || '0', 10) || 0;
      } catch {
        savedY = 0;
      }
      if (savedY > 0) {
        smoothScrollTo(savedY, true);
        const raf = window.requestAnimationFrame(() => {
          smoothScrollTo(savedY, true);
          resizeSmoothScroll();
        });
        const t = window.setTimeout(() => {
          smoothScrollTo(savedY, true);
          resizeSmoothScroll();
        }, 120);
        return () => {
          window.cancelAnimationFrame(raf);
          window.clearTimeout(t);
        };
      }
    }

    resetScrollToTop();
    const raf = window.requestAnimationFrame(() => {
      resetScrollToTop();
      resizeSmoothScroll();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname, hash, navType]);
  return null;
}

function HashUrlRedirector() {
  const navigate = useNavigate();
  useEffect(() => {
    const hash = (window.location?.hash || '').replace('#', '');
    const hashToPageMap: Record<string, string> = {
      about: '/about',
      services: '/services',
      portfolio: '/projects',
      projects: '/projects',
      edge: '/edge',
      control: '/control',
      careers: '/careers',
      contact: '/contact',
      updates: '/updates',
      changelog: '/updates',
      admin: '/admin'
    };
    if (hash && hashToPageMap[hash]) {
      navigate(hashToPageMap[hash], { replace: true });
    }
  }, [navigate]);
  return null;
}

function MainAppContent() {
  const location = useLocation();
  useSmoothInertiaScroll();
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('samaxon_website_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return !!parsed.maintenanceMode;
      }
    } catch {
      return false;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = (window as any).requestIdleCallback(() => {
        analytics.trackPageView(location.pathname);
      });
      return () => (window as any).cancelIdleCallback(id);
    } else {
      const timer = setTimeout(() => {
        analytics.trackPageView(location.pathname);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  useEffect(() => {
    const checkMaintenance = () => {
      try {
        const stored = localStorage.getItem('samaxon_website_settings');
        if (stored) {
          const parsed = JSON.parse(stored);
          setMaintenanceMode(!!parsed.maintenanceMode);
        }
      } catch {}
    };
    checkMaintenance();
    window.addEventListener('storage', checkMaintenance);
    window.addEventListener('samaxon_website_settings_updated', checkMaintenance);
    return () => {
      window.removeEventListener('storage', checkMaintenance);
      window.removeEventListener('samaxon_website_settings_updated', checkMaintenance);
    };
  }, [location.pathname]);

  useEffect(() => {
    void fetchBrandNavbarConfigFromSupabase();
    void import('./utils/websiteSettingsConfig').then((m) => m.fetchWebsiteSettingsFromSupabase());
  }, []);

  // Isolate Admin Control Panel view with strict Suspense & noindex SEO directive
  const isAdmin = location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  if (isAdmin) {
    return (
      <div className="flex flex-col min-h-screen bg-[#EEF0F4]" id="app-viewport">
        <SEO
          title="Studio Operations Console"
          description="Protected SamaXon Studio administrative workspace."
          canonicalPath="/admin"
          noindex={true}
        />
        <ErrorBoundary fallbackTitle="Administrative Portal System Notice">
          <Suspense fallback={<PageLoadingFallback />}>
            <AdminPanel />
          </Suspense>
        </ErrorBoundary>
      </div>
    );
  }

  // Handle Maintenance Mode active view for client-facing visitors
  if (maintenanceMode) {
    return (
      <div
        className="min-h-screen bg-[#EEF0F4] flex items-center justify-center p-6 relative overflow-hidden text-[#171A24]"
        id="maintenance-mode-active-screen"
      >
        <div className="max-w-md w-full soft-bento p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-white border border-slate-900/[0.06] rounded-[18px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.06)] flex items-center justify-center mx-auto text-[#6355E8]">
            <Wrench className="w-7 h-7" strokeWidth={1.85} />
          </div>

          <div className="space-y-2 text-center">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#6355E8] font-bold block">
              Scheduled System Upgrade
            </span>
            <h2 className="text-xl font-display font-bold text-[#171A24]">
              We Will Be Back Online Shortly
            </h2>
            <p className="text-xs text-[#5B6475] leading-relaxed">
              Our engineering team is deploying scheduled layout and infrastructure updates.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-900/[0.06] flex flex-col justify-center items-center gap-3">
            <button
              type="button"
              onClick={() => {
                try {
                  const stored = localStorage.getItem('samaxon_website_settings');
                  if (stored) {
                    const parsed = JSON.parse(stored);
                    setMaintenanceMode(!!parsed.maintenanceMode);
                  }
                } catch {}
              }}
              className="px-6 py-3 bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] text-white text-xs font-semibold rounded-full transition-all flex items-center gap-2 cursor-pointer shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)] w-full justify-center"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>Check Status</span>
            </button>
            <a
              href="/admin"
              className="text-xs text-[#5B6475] hover:text-[#171A24] hover:underline cursor-pointer font-semibold"
            >
              Administrative Access Login
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col min-h-screen w-full max-w-full bg-[#EEF0F4] text-[#171A24] selection:bg-[#6355E8]/15 selection:text-[#171A24] relative overflow-x-clip"
      id="app-viewport"
    >
      {/* Live Admin-Controlled Announcement Bar (renders null when OFF) */}
      <AnnouncementBar />

      {/* Floating Soft-3D Pill Navbar */}
      <Navbar />

      {/* Compact Quick Action Pill */}
      <ConversionOptimiser />

      {/* Non-Overlapping Soft-3D Cookie Consent */}
      <CookieConsent />

      {/* Main Viewport — Crisp GPU fade+rise entrance on route change with guaranteed scroll-to-top */}
      <main className="flex-grow">
        <div key={location.pathname} className="animate-route-enter">
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/projects" element={<Portfolio />} />
            <Route path="/projects/:id" element={<CaseStudyDetail />} />
            <Route path="/work" element={<Navigate to="/projects" replace />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/portfolio/:id" element={<CaseStudyDetail />} />
            <Route path="/edge" element={<SamaXonEdge />} />
            <Route path="/control" element={<ClientControl />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/start-project" element={<Navigate to="/contact" replace />} />
            <Route path="/privacy" element={<LegalPages type="privacy" />} />
            <Route path="/terms" element={<LegalPages type="terms" />} />
            <Route path="/refund-policy" element={<LegalPages type="refund" />} />
            <Route path="/refund" element={<Navigate to="/refund-policy" replace />} />

            <Route path="/founder" element={<Founder />} />
            <Route path="/team" element={<Team />} />
            <Route path="/company" element={<Company />} />
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/select-direction" element={<SelectDirection />} />

            {/* Partner & Affiliate Program */}
            <Route path="/partner" element={<Partner />} />
            <Route path="/partner-program" element={<Partner />} />

            {/* Knowledge & Buyer's Guides */}
            <Route path="/guides" element={<Guides />} />
            <Route path="/cost-guide" element={<Guides />} />
            <Route path="/contract-checklist" element={<Guides />} />

            {/* Website Updates, Upgrades & Changelog */}
            <Route path="/updates" element={<Updates />} />
            <Route path="/changelog" element={<Updates />} />
            <Route path="/system-updates" element={<Updates />} />

            {/* Creator & Business Tools (All 51 Tools Preserved) */}
            <Route path="/tools" element={<Tools />} />
            <Route path="/tools/category/:categoryId" element={<Tools />} />
            <Route path="/tools/website-launch-readiness" element={<Tools />} />
            <Route path="/tools/launch-readiness" element={<Tools />} />
            <Route path="/launch-readiness" element={<Tools />} />
            <Route path="/tools/website-project-scope-builder" element={<Tools />} />
            <Route path="/tools/project-scope" element={<Tools />} />
            <Route path="/project-scope" element={<Tools />} />
            <Route path="/tools/design-system-generator" element={<Tools />} />
            <Route path="/tools/design-system" element={<Tools />} />
            <Route path="/design-system" element={<Tools />} />
            <Route path="/tools/website-accessibility-auditor" element={<Tools />} />
            <Route path="/tools/accessibility-auditor" element={<Tools />} />
            <Route path="/accessibility-auditor" element={<Tools />} />
            <Route path="/tools/website-content-brief-generator" element={<Tools />} />
            <Route path="/tools/content-brief" element={<Tools />} />
            <Route path="/content-brief" element={<Tools />} />
            <Route path="/tools/open-graph-preview-designer" element={<Tools />} />
            <Route path="/tools/open-graph" element={<Tools />} />
            <Route path="/open-graph" element={<Tools />} />
            <Route path="/tools/internal-link-planner" element={<Tools />} />
            <Route path="/tools/internal-links" element={<Tools />} />
            <Route path="/internal-links" element={<Tools />} />
            <Route path="/tools/responsive-breakpoint-tester" element={<Tools />} />
            <Route path="/tools/responsive-tester" element={<Tools />} />
            <Route path="/responsive-tester" element={<Tools />} />
            <Route path="/tools/seo-competitor-gap-analyzer" element={<Tools />} />
            <Route path="/tools/competitor-analyzer" element={<Tools />} />
            <Route path="/competitor-analyzer" element={<Tools />} />
            <Route path="/tools/website-privacy-policy-builder" element={<Tools />} />
            <Route path="/tools/privacy-builder" element={<Tools />} />
            <Route path="/privacy-builder" element={<Tools />} />

            <Route path="/tools/canonical-url-validator" element={<Tools />} />
            <Route path="/tools/canonical-validator" element={<Tools />} />
            <Route path="/canonical-url-validator" element={<Tools />} />
            <Route path="/tools/api-request-builder" element={<Tools />} />
            <Route path="/tools/api-builder" element={<Tools />} />
            <Route path="/api-request-builder" element={<Tools />} />
            <Route path="/tools/client-discovery-questionnaire" element={<Tools />} />
            <Route path="/tools/client-discovery" element={<Tools />} />
            <Route path="/client-discovery" element={<Tools />} />

            {/* Everyday Utilities */}
            <Route path="/tools/pdf-tools" element={<Tools />} />
            <Route path="/pdf-tools" element={<Tools />} />
            <Route path="/tools/pdf-to-word-converter" element={<Tools />} />
            <Route path="/tools/pdf-to-word" element={<Tools />} />
            <Route path="/pdf-to-word" element={<Tools />} />
            <Route path="/pdf-to-word-converter" element={<Tools />} />
            <Route path="/tools/password-generator" element={<Tools />} />
            <Route path="/tools/password" element={<Tools />} />
            <Route path="/password-generator" element={<Tools />} />
            <Route path="/tools/word-counter" element={<Tools />} />
            <Route path="/tools/wordcount" element={<Tools />} />
            <Route path="/word-counter" element={<Tools />} />
            <Route path="/tools/age-calculator" element={<Tools />} />
            <Route path="/tools/age" element={<Tools />} />
            <Route path="/age-calculator" element={<Tools />} />
            <Route path="/tools/utm-campaign-url-builder" element={<Tools />} />
            <Route path="/tools/utm-builder" element={<Tools />} />
            <Route path="/utm-campaign-url-builder" element={<Tools />} />
            <Route path="/utm-builder" element={<Tools />} />
            <Route path="/tools/json-formatter-validator" element={<Tools />} />
            <Route path="/tools/json-formatter" element={<Tools />} />
            <Route path="/tools/time-zone-converter" element={<Tools />} />
            <Route path="/tools/timezone-converter" element={<Tools />} />
            <Route path="/tools/text-diff-checker" element={<Tools />} />
            <Route path="/tools/diff-checker" element={<Tools />} />
            <Route path="/tools/url-encoder-decoder" element={<Tools />} />
            <Route path="/tools/url-encoder" element={<Tools />} />
            <Route path="/tools/image-steganography" element={<Tools />} />
            <Route path="/tools/steganography" element={<Tools />} />
            <Route path="/image-steganography" element={<Tools />} />
            <Route path="/steganography" element={<Tools />} />
            <Route path="/tools/website-seo-audit" element={<Tools />} />
            <Route path="/tools/seo-audit" element={<Tools />} />
            <Route path="/tools/seo-geo-aeo-research" element={<Tools />} />
            <Route path="/tools/aeo-geo-research" element={<Tools />} />
            <Route path="/seo-geo-aeo-research" element={<Tools />} />
            <Route path="/aeo-geo-research" element={<Tools />} />
            <Route path="/tools/website-speed-checker" element={<Tools />} />
            <Route path="/tools/speed-checker" element={<Tools />} />
            <Route path="/tools/website-project-brief" element={<Tools />} />
            <Route path="/tools/project-brief" element={<Tools />} />
            <Route path="/tools/analyzer" element={<Tools />} />
            <Route path="/analyzer" element={<Tools />} />
            <Route path="/website-analyzer" element={<Tools />} />
            <Route path="/tools/compressor" element={<Tools />} />
            <Route path="/tools/image-compressor" element={<Tools />} />
            <Route path="/tools/resizer" element={<Tools />} />
            <Route path="/tools/converter" element={<Tools />} />
            <Route path="/tools/calculator" element={<Tools />} />
            <Route path="/tools/roi-calculator" element={<Tools />} />
            <Route path="/tools/website-roi" element={<Tools />} />
            <Route path="/tools/qr-generator" element={<Tools />} />
            <Route path="/tools/qr-code" element={<Tools />} />
            <Route path="/tools/business-name-generator" element={<Tools />} />
            <Route path="/tools/name-generator" element={<Tools />} />
            <Route path="/tools/invoice-generator" element={<Tools />} />
            <Route path="/tools/invoice" element={<Tools />} />
            <Route path="/tools/bg-remover" element={<Tools />} />
            <Route path="/tools/upscaler" element={<Tools />} />
            <Route path="/tools/vectorizer" element={<Tools />} />
            <Route path="/tools/pdf-tool" element={<Tools />} />

            {/* 10 Production Suite Shortcut Routes */}
            <Route path="/glassmorphism-neumorphism-generator" element={<Tools />} />
            <Route path="/glassmorphism" element={<Tools />} />
            <Route path="/svg-optimizer" element={<Tools />} />
            <Route path="/cron-generator" element={<Tools />} />
            <Route path="/cron-explainer" element={<Tools />} />
            <Route path="/regex-tester" element={<Tools />} />
            <Route path="/markdown-to-html" element={<Tools />} />
            <Route path="/jwt-debugger" element={<Tools />} />
            <Route path="/jwt-decoder" element={<Tools />} />
            <Route path="/favicon-generator" element={<Tools />} />
            <Route path="/whatsapp-link-generator" element={<Tools />} />
            <Route path="/whatsapp-link" element={<Tools />} />
            <Route path="/css-animation-builder" element={<Tools />} />
            <Route path="/css-animation" element={<Tools />} />
            <Route path="/color-contrast-checker" element={<Tools />} />
            <Route path="/color-contrast" element={<Tools />} />

            <Route path="/tools/:toolId" element={<Tools />} />
            <Route path="/tools/:categoryId/:toolId" element={<Tools />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/admin/*" element={<AdminPanel />} />
            <Route path="/audit-fix" element={<AuditFixRequest />} />
            <Route path="/tools/audit-fix" element={<AuditFixRequest />} />
            <Route path="/audit-fix-request" element={<AuditFixRequest />} />
            <Route path="/tools/audit-fix-request" element={<AuditFixRequest />} />

            {/* Dedicated Service Experience & Request Portal */}
            <Route path="/service-request" element={<ServiceRequest />} />
            <Route path="/service-portal" element={<ServiceRequest />} />

            {/* Case Study Detail Page */}
            <Route path="/case-study/:id" element={<CaseStudyDetail />} />

            {/* Niche Landing Pages */}
            <Route path="/banquet-hall-website-design" element={<SEOPage niche="banquet" />} />
            <Route path="/resort-website-design" element={<SEOPage niche="resort" />} />
            <Route path="/hotel-website-design" element={<SEOPage niche="hotel" />} />
            <Route path="/gym-website-design" element={<SEOPage niche="gym" />} />
            <Route path="/restaurant-website-design" element={<SEOPage niche="restaurant" />} />
            <Route path="/business-website-design" element={<SEOPage niche="business" />} />
            <Route path="/school-website-design" element={<SEOPage niche="school" />} />
            <Route path="/clinic-website-design" element={<SEOPage niche="clinic" />} />
            <Route path="/interior-designer-website-design" element={<SEOPage niche="interior" />} />

            <Route path="/website-design-for-hotels-delhi" element={<SEOPage niche="hotel_delhi" />} />
            <Route path="/interior-design-website-development" element={<SEOPage niche="interior_dev" />} />
            <Route path="/gaming-website-development-india" element={<SEOPage niche="gaming_india" />} />
            <Route path="/business-automation-lead-generation-services" element={<SEOPage niche="business_auto" />} />
            <Route path="/website-development-delhi" element={<SEOPage niche="delhi_local" />} />

            {/* Branded 404 Route for Unmatched URLs */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </div>
      </main>

      {/* Soft-3D Bento Global Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  useLayoutEffect(() => {
    dismissBootSkeleton();
  }, []);

  return (
    <BrowserRouter>
      <TopRouteProgress />
      <ScrollToTop />
      <HashUrlRedirector />
      <MainAppContent />
    </BrowserRouter>
  );
}
