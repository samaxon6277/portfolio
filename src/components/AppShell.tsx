'use client';

/**
 * Next.js equivalent of the Vite SPA's App.tsx MainAppContent +
 * ScrollToTop + HashUrlRedirector + main.tsx boot side-effects,
 * minus everything admin (AdminPanel is a separate project).
 * The boot-skeleton overlay is dropped: Next.js SSRs real content.
 */
import '../utils/patchFetch';
import { useState, useEffect, useLayoutEffect, Suspense } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Wrench, RefreshCw } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import ConversionOptimiser from './ConversionOptimiser';
import CookieConsent from './CookieConsent';
import AnnouncementBar from './ui/AnnouncementBar';
import TopRouteProgress from './ui/TopRouteProgress';
import ErrorBoundary from './ErrorBoundary';
import { SkeletonPageHero } from './ui/CustomLoadingState';
import { CustomUiProvider } from '../context/CustomUiContext';
import { analytics } from '../utils/analytics';
import {
  useSmoothInertiaScroll,
  resetScrollToTop,
  resizeSmoothScroll,
  smoothScrollTo,
} from '../utils/motion';
import { fetchBrandNavbarConfigFromSupabase } from '../utils/brandNavbarConfig';

const PROJECTS_SCROLL_KEY = 'samaxon_projects_scroll_pos';

function ScrollToTop() {
  const pathname = usePathname() || '/';
  const [hash, setHash] = useState('');
  const [isPop, setIsPop] = useState(false);

  useEffect(() => {
    setHash(window.location.hash || '');
    const onPop = () => setIsPop(true);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [pathname]);

  // Save scroll position while browsing /projects so browser Back restores it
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
          if (!scrollToTarget()) window.setTimeout(scrollToTarget, 120);
          resizeSmoothScroll();
        });
        return () => window.cancelAnimationFrame(raf);
      }
      resizeSmoothScroll();
      return;
    }

    if (pathname === '/projects' && isPop) {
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
  }, [pathname, hash, isPop]);
  return null;
}

function HashUrlRedirector() {
  const router = useRouter();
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
      // admin intentionally excluded (separate SamaXon Admin project)
    };
    if (hash && hashToPageMap[hash]) {
      router.replace(hashToPageMap[hash]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  useSmoothInertiaScroll();
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);

  // Premium scroll reveal for every page (inner pages included), layout untouched.
  // Elements already wrapped in ScrollReveal are skipped to avoid double animation.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let observer: IntersectionObserver | null = null;
    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const els = Array.from(
        document.querySelectorAll<HTMLElement>('main section, main .soft-card, main .bento-surface')
      ).filter(
        (el) =>
          !el.closest('[data-sx-reveal-root]') &&
          !el.parentElement?.closest('.sx-reveal') &&
          !el.classList.contains('sx-reveal')
      );
      if (!els.length) return;
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              (entry.target as HTMLElement).classList.add('sx-in');
              observer?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px 60px 0px', threshold: 0.01 }
      );
      els.forEach((el, i) => {
        el.classList.add('sx-reveal');
        el.style.transitionDelay = `${Math.min(i % 6, 5) * 35}ms`;
        observer?.observe(el);
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [pathname]);

  // main.tsx boot side-effects: scroll restoration, SW registration, cache purge
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((keys) => {
          keys.forEach((k) => {
            if (k !== 'samaxon-pwa-v6') caches.delete(k).catch(() => {});
          });
        })
        .catch(() => {});
    }
    if (
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = (window as any).requestIdleCallback(() => {
        analytics.trackPageView(pathname);
      });
      return () => (window as any).cancelIdleCallback(id);
    }
    const timer = setTimeout(() => analytics.trackPageView(pathname), 500);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const checkMaintenance = () => {
      try {
        const stored = localStorage.getItem('samaxon_website_settings');
        if (stored) setMaintenanceMode(!!JSON.parse(stored).maintenanceMode);
      } catch {}
    };
    checkMaintenance();
    window.addEventListener('storage', checkMaintenance);
    window.addEventListener('samaxon_website_settings_updated', checkMaintenance);
    return () => {
      window.removeEventListener('storage', checkMaintenance);
      window.removeEventListener('samaxon_website_settings_updated', checkMaintenance);
    };
  }, [pathname]);

  useEffect(() => {
    void fetchBrandNavbarConfigFromSupabase();
    void import('../utils/websiteSettingsConfig').then((m) =>
      m.fetchWebsiteSettingsFromSupabase()
    );
  }, []);

  if (maintenanceMode) {
    return (
      <CustomUiProvider>
        <div
          className="min-h-screen bg-[#EEF0F4] flex items-center justify-center p-6 relative overflow-hidden text-[#171A24]"
          id="maintenance-mode-active-screen"
        >
          <div className="max-w-md w-full soft-bento p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-white border border-slate-900/[0.06] rounded-[18px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.06)] flex items-center justify-center mx-auto text-[#5146D6]">
              <Wrench className="w-7 h-7" strokeWidth={1.85} />
            </div>
            <div className="space-y-2 text-center">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#5146D6] font-bold block">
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
                    if (stored) setMaintenanceMode(!!JSON.parse(stored).maintenanceMode);
                  } catch {}
                }}
                className="px-6 py-3 bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] text-white text-xs font-semibold rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] flex items-center gap-2 cursor-pointer shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)] w-full justify-center"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.85} />
                <span>Check Status</span>
              </button>
              {/* Administrative Access link removed: admin is a separate project */}
            </div>
          </div>
        </div>
      </CustomUiProvider>
    );
  }

  return (
    <CustomUiProvider>
      <TopRouteProgress />
      <ScrollToTop />
      <HashUrlRedirector />
      <div
        className="flex flex-col min-h-screen w-full max-w-full bg-[#EEF0F4] text-[#171A24] selection:bg-[#5146D6]/15 selection:text-[#171A24] relative overflow-x-clip"
        id="app-viewport"
      >
        <AnnouncementBar />
        <Navbar />
        <ConversionOptimiser />
        <CookieConsent />
        <main className="flex-grow">
          <div key={pathname} className="animate-route-enter">
            <ErrorBoundary>
              <Suspense fallback={<SkeletonPageHero />}>{children}</Suspense>
            </ErrorBoundary>
          </div>
        </main>
        <Footer />
      </div>
    </CustomUiProvider>
  );
}
