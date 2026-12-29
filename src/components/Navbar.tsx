'use client';

import { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  X,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  Users,
  Briefcase,
  Compass,
  Sliders,
  BookOpen,
  Search,
  Sparkles,
  Download,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveWebsiteSettings } from '../config/siteConfig';
import { getToolsConfig, getVisibleToolsCount, fetchToolsStatusFromServer } from '../utils/toolsConfig';
import { useSlidingPill, SlidingPillIndicator } from './ui/SlidingPillTrack';
import {
  BrandNavbarConfig,
  BRAND_NAVBAR_UPDATED_EVENT,
  DEFAULT_BRAND_LOGO_URL,
  fetchBrandNavbarConfigFromSupabase,
  getBrandNavbarConfig,
  getResolvedPlacement,
  getLogoFrameStyles,
} from '../utils/brandNavbarConfig';
import { usePwaInstall } from '../utils/usePwaInstall';
import { useScrollLock } from '../utils/useScrollLock';

interface NavbarProps {
  currentPage?: string;
  setCurrentPage?: (page: string) => void;
}

export default function Navbar({}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const location = useLocation();
  // Default blended (transparent) on server AND client so refresh at the top
  // never flashes the white scrolled navbar; the layout effect below corrects
  // it before paint when the page loads already scrolled down.
  const [overDarkHero, setOverDarkHero] = useState(
    () => !location.pathname.startsWith('/admin')
  );
  const [optimisticPath, setOptimisticPath] = useState(location.pathname);
  const settings = useLiveWebsiteSettings();
  const [brandConfig, setBrandConfig] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const { isInstallable, isInstalled, triggerInstall } = usePwaInstall();
  const moreDropdownRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const lastScrollYRef = useRef(0);
  const moreOpenScrollYRef = useRef(0);

  // Sync unified Brand & Navbar config from localStorage + Supabase + live studio event
  useEffect(() => {
    fetchBrandNavbarConfigFromSupabase().then((remote) => {
      setBrandConfig(remote);
    });
    const handleBrandUpdate = (e: Event) => {
      const custom = e as CustomEvent<BrandNavbarConfig>;
      if (custom.detail) {
        setBrandConfig(custom.detail);
      } else {
        setBrandConfig(getBrandNavbarConfig());
      }
    };
    window.addEventListener(BRAND_NAVBAR_UPDATED_EVENT, handleBrandUpdate);
    window.addEventListener('storage', handleBrandUpdate);
    return () => {
      window.removeEventListener(BRAND_NAVBAR_UPDATED_EVENT, handleBrandUpdate);
      window.removeEventListener('storage', handleBrandUpdate);
    };
  }, []);

  // Sync optimisticPath whenever actual route finishes transitioning
  useEffect(() => {
    setOptimisticPath(location.pathname);
  }, [location.pathname]);

  const [totalToolsCount, setTotalToolsCount] = useState(() =>
    getVisibleToolsCount(getToolsConfig())
  );

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setTotalToolsCount(getVisibleToolsCount(list)));
    const syncToolsCount = () => setTotalToolsCount(getVisibleToolsCount(getToolsConfig()));
    window.addEventListener('samaxon_tools_status_updated', syncToolsCount);
    return () => window.removeEventListener('samaxon_tools_status_updated', syncToolsCount);
  }, []);

  const primaryNavItems = useMemo(
    () => [
      { id: 'home', label: 'Home', path: '/' },
      { id: 'portfolio', label: 'Work', path: '/projects' },
      { id: 'services', label: 'Services', path: '/services' },
      { id: 'tools', label: 'Tools', path: '/tools', badge: `${totalToolsCount} Free` },
      { id: 'pricing', label: 'Pricing', path: '/pricing' },
    ],
    [totalToolsCount]
  );

  const moreMenuItems = useMemo(
    () => [
      {
        id: 'partner',
        label: 'Partner Program',
        sublabel: 'Earn 15%–20% direct referral payouts',
        path: '/partner',
        badge: '15–20%',
        icon: Users,
      },
      {
        id: 'careers',
        label: 'Careers & Talent',
        sublabel: 'Open roles in engineering, design & growth',
        path: '/careers',
        icon: Briefcase,
      },
      {
        id: 'about',
        label: 'About SamaXon',
        sublabel: 'Our 48-hour demo-first engineering story',
        path: '/about',
        icon: Compass,
      },
      {
        id: 'control',
        label: 'Client Preview',
        sublabel: 'Interactive live project control sandbox',
        path: '/control',
        icon: Sliders,
      },
      {
        id: 'guides',
        label: "Buyer's Guides",
        sublabel: 'Architecture & pricing playbooks',
        path: '/guides',
        icon: BookOpen,
      },
      {
        id: 'analyzer',
        label: 'Website SEO & AEO Audit',
        sublabel: 'Free live website diagnostic suite',
        path: '/tools/analyzer',
        badge: 'Live',
        icon: Search,
      },
    ],
    []
  );

  const activeNavId = useMemo(() => {
    const matched = primaryNavItems.find((item) => {
      if (item.path === '/') return optimisticPath === '/';
      if (item.id === 'portfolio') {
        return optimisticPath.startsWith('/projects') || optimisticPath.startsWith('/work');
      }
      return optimisticPath.startsWith(item.path);
    });
    return matched?.id ?? null;
  }, [optimisticPath, primaryNavItems]);

  const { trackRef, registerItem, pill } = useSlidingPill(activeNavId, [optimisticPath]);

  const isMoreActive = moreMenuItems.some((item) => optimisticPath.startsWith(item.path));

  // Close More dropdown & mobile drawer when changing route
  useEffect(() => {
    setMoreOpen(false);
    setIsOpen(false);
    setNavHidden(false);
  }, [location.pathname]);

  // Track whether navbar sits over ANY deep-blue hero/header section ([data-dark-hero="true"])
  useLayoutEffect(() => {
    let rafId = 0;
    const findDarkHero = () =>
      document.querySelector<HTMLElement>('[data-dark-hero="true"], #hero-section');

    const updateHeroBlend = () => {
      rafId = 0;
      if (location.pathname.startsWith('/admin')) {
        setOverDarkHero((prev) => (prev ? false : prev));
        return;
      }
      const heroEl = findDarkHero();
      if (!heroEl) {
        const atTop = (window.scrollY || document.documentElement.scrollTop || 0) < 48;
        setOverDarkHero((prev) => (prev === atTop ? prev : atTop));
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      // Only stay transparent at the top of the dark hero so scrolling over hero pills/content gets a solid frosted backing.
      // At the very top of the page (load/refresh) always blend, even if an
      // announcement bar offsets the hero rect.
      const atTop = (window.scrollY || document.documentElement.scrollTop || 0) < 48;
      const next = atTop || (rect.top >= -16 && rect.bottom > 84);
      setOverDarkHero((prev) => (prev === next ? prev : next));
    };

    const scheduleHeroBlend = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateHeroBlend);
    };

    updateHeroBlend();
    // Re-check once lazy routes mount their <PageHeroBanner>
    const observer = new MutationObserver(() => {
      if (!rafId) scheduleHeroBlend();
    });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      observer.observe(mainEl, { childList: true, subtree: true });
    }

    window.addEventListener('scroll', scheduleHeroBlend, { passive: true });
    window.addEventListener('resize', scheduleHeroBlend, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleHeroBlend);
      window.removeEventListener('resize', scheduleHeroBlend);
    };
  }, [location.pathname]);

  // Safety Lock: Never keep navbar hidden if drawer or More menu opens
  useEffect(() => {
    if (isOpen || moreOpen) {
      setNavHidden(false);
    }
    if (moreOpen) {
      moreOpenScrollYRef.current = window.scrollY || document.documentElement.scrollTop || 0;
    }
  }, [isOpen, moreOpen]);

  // Unified Smart Auto-Hide / Auto-Show on Scroll (BOTH Desktop >= 1024px & Mobile < 1024px) with 12px Deadzone
  useEffect(() => {
    lastScrollYRef.current = window.scrollY || document.documentElement.scrollTop || 0;

    let rafId = 0;
    const handleScroll = () => {
      rafId = 0;
      const currentY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);

      // If More dropdown is open and user scrolls the page past 10px threshold, close More immediately
      if (moreOpen && Math.abs(currentY - moreOpenScrollYRef.current) > 10) {
        setMoreOpen(false);
      }

      // Safety lock: never hide if mobile menu or a modal/CommandPalette is open
      const hasOpenDialog = Boolean(document.querySelector('[role="dialog"]'));
      if (isOpen || hasOpenDialog) {
        setNavHidden((prev) => (prev ? false : prev));
        lastScrollYRef.current = currentY;
        return;
      }

      // Near top (< 48px): always visible
      if (currentY < 48) {
        setNavHidden((prev) => (prev ? false : prev));
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;

      // 12px scroll delta deadzone to prevent jitter flicker
      if (Math.abs(delta) < 12) {
        return;
      }

      // Hide smoothly on scroll down (>= 80px), reveal smoothly on scroll up
      if (delta > 0 && currentY >= 80) {
        setMoreOpen((prev) => (prev ? false : prev));
        setNavHidden((prev) => (prev ? prev : true));
      } else if (delta < 0) {
        setNavHidden((prev) => (prev ? false : prev));
      }

      lastScrollYRef.current = currentY;
    };

    const scheduleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(handleScroll);
    };

    window.addEventListener('scroll', scheduleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleScroll);
    };
  }, [isOpen, moreOpen]);

  // Close More dropdown & Mobile drawer on outside pointerdown, Escape key, or outside wheel/touchmove scroll
  useEffect(() => {
    const handlePointerDownOutside = (e: PointerEvent | MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;

      if (
        moreOpen &&
        moreDropdownRef.current &&
        !moreDropdownRef.current.contains(target)
      ) {
        setMoreOpen(false);
      }

      if (
        isOpen &&
        mobileDrawerRef.current &&
        !mobileDrawerRef.current.contains(target) &&
        (!mobileToggleRef.current || !mobileToggleRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (moreOpen) setMoreOpen(false);
        if (isOpen) setIsOpen(false);
      }
    };

    const handleWheelOutside = (e: WheelEvent) => {
      const target = e.target as Node | null;
      if (Math.abs(e.deltaY) < 10 && Math.abs(e.deltaX) < 10) return;

      if (
        moreOpen &&
        moreDropdownRef.current &&
        target &&
        !moreDropdownRef.current.contains(target)
      ) {
        setMoreOpen(false);
      }

      if (
        isOpen &&
        mobileDrawerRef.current &&
        target &&
        !mobileDrawerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    let touchStartY = 0;
    const handleTouchStartOutside = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMoveOutside = (e: TouchEvent) => {
      const target = e.target as Node | null;
      if (!target || e.touches.length === 0) return;
      const dy = Math.abs(e.touches[0].clientY - touchStartY);
      if (dy < 10) return;

      if (
        moreOpen &&
        moreDropdownRef.current &&
        !moreDropdownRef.current.contains(target)
      ) {
        setMoreOpen(false);
      }

      if (
        isOpen &&
        mobileDrawerRef.current &&
        !mobileDrawerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheelOutside, { passive: true });
    window.addEventListener('touchstart', handleTouchStartOutside, { passive: true });
    window.addEventListener('touchmove', handleTouchMoveOutside, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheelOutside);
      window.removeEventListener('touchstart', handleTouchStartOutside);
      window.removeEventListener('touchmove', handleTouchMoveOutside);
    };
  }, [moreOpen, isOpen]);

  // Lock background page scroll cleanly on iOS, Android, and desktop when mobile drawer is open
  useScrollLock(isOpen);

  // Focus trap inside mobile drawer & restore focus to toggle button on close
  const drawerWasOpenRef = useRef(false);
  useEffect(() => {
    if (!isOpen) {
      if (drawerWasOpenRef.current) {
        drawerWasOpenRef.current = false;
        mobileToggleRef.current?.focus();
      }
      return;
    }

    drawerWasOpenRef.current = true;
    const drawerEl = mobileDrawerRef.current;

    const getFocusable = () => {
      if (!drawerEl) return [];
      return Array.from(
        drawerEl.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const raf = window.requestAnimationFrame(() => {
      getFocusable()[0]?.focus();
    });

    const handleTrap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusables = getFocusable();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !drawerEl?.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !drawerEl?.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleTrap);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleTrap);
    };
  }, [isOpen]);

  const handleNavPrefetch = (path: string) => {
    if (path.startsWith('/tools')) {
      import('../views/Tools').catch(() => {});
    }
  };

  return (
    <>
      {/* Floating Soft-3D Bento Pill Bar — Unified Desktop & Mobile Auto-Hide */}
      <header
        style={{
          top: 'calc(0.875rem + var(--sx-announcement-h, 0px))',
          transform: navHidden
            ? 'translate3d(-50%, -125%, 0)'
            : 'translate3d(-50%, 0, 0)',
          opacity: navHidden ? 0 : 1,
          pointerEvents: navHidden ? 'none' : 'auto',
          transition:
            'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, top 200ms ease',
        }}
        className="fixed left-1/2 w-[94%] max-w-7xl z-50 will-change-[transform,opacity]"
      >
        <nav
          aria-label="Primary Navigation"
          className={`rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between border-[1.5px] transition-[background-color,border-color,box-shadow] duration-300 ${
            overDarkHero
              ? 'bg-transparent border-transparent shadow-none ring-0 outline-none'
              : 'bg-[#F6F7FA] border-white/95 shadow-[0_22px_48px_-12px_rgba(23,26,36,0.09),0_4px_14px_-2px_rgba(23,26,36,0.04),inset_0_2px_0_0_rgba(255,255,255,1),0_0_0_1px_rgba(15,23,42,0.06)]'
          }`}
        >
          {/* Brand Logo — Bound Directly to Unified BrandNavbarConfig */}
          <Link
            to="/"
            id="brand-logo"
            onClick={() => {
              setOptimisticPath('/');
              setIsOpen(false);
            }}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none"
          >
            {(() => {
              const navPlacement = getResolvedPlacement(brandConfig, 'navbar');
              const { containerStyle, imageStyle } = getLogoFrameStyles(navPlacement, {
                forceTransparent: overDarkHero,
                useSoft3DOrb: !overDarkHero && brandConfig.showSoft3DBackground,
              });
              return (
                <div
                  style={{
                    ...containerStyle,
                    overflow: 'visible',
                    borderRadius: 0,
                    padding:
                      containerStyle.padding && containerStyle.padding !== '0px'
                        ? containerStyle.padding
                        : '3px',
                  }}
                  className={`flex items-center justify-center shrink-0 relative transition-[transform,background-color,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.03] ${
                    overDarkHero
                      ? 'bg-transparent border-0 shadow-none ring-0 outline-none'
                      : brandConfig.showSoft3DBackground
                      ? 'soft-orb shadow-[0_6px_14px_-3px_rgba(81,70,214,0.42),inset_0_1.5px_1px_0_rgba(255,255,255,0.45)]'
                      : ''
                  }`}
                >
                  <img
                    src={brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? brandConfig.logoUrl : DEFAULT_BRAND_LOGO_URL}
                    alt={brandConfig.brandName || 'SamaXon'}
                    width={navPlacement.sizePx}
                    height={navPlacement.sizePx}
                    fetchPriority="high"
                    decoding="async"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
                        e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
                      }
                    }}
                    style={{ ...imageStyle, borderRadius: 0, objectFit: 'contain' }}
                    className="w-full h-full object-contain overflow-visible"
                  />
                </div>
              );
            })()}

            <div className="flex flex-col text-left">
              <span
                className={`font-display font-extrabold tracking-[-0.02em] text-[17px] sm:text-[18.5px] leading-[1.25] overflow-visible transition-colors duration-300 ${
                  overDarkHero ? 'text-white' : 'text-[#171A24]'
                }`}
              >
                {brandConfig.brandName || 'SamaXon'}
              </span>
              {brandConfig.showTagline && brandConfig.tagline && (
                <span
                  className={`text-[11px] font-semibold leading-[1.35] overflow-visible mt-0.5 transition-colors duration-300 ${
                    overDarkHero ? 'text-white/75' : 'text-[#5B6475]'
                  }`}
                >
                  {brandConfig.tagline}
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Center Navigation Pills (Zero-Glitch Horizontal Sliding Pill + Optimistic Click State) */}
          <div className="hidden lg:flex items-center gap-2">
            <div
              ref={trackRef}
              className={`relative flex items-center gap-1.5 p-1 rounded-full transition-[background-color,border-color,box-shadow] duration-300 ${
                overDarkHero
                  ? 'bg-transparent border border-transparent shadow-none ring-0 outline-none'
                  : 'bg-[#E9ECF1]/85 border border-white/80 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)]'
              }`}
            >
              <SlidingPillIndicator
                pill={pill}
                insetY={4}
                className={
                  overDarkHero
                    ? 'bg-transparent border-0 shadow-none ring-0 after:content-[""] after:absolute after:bottom-[2px] after:left-1/2 after:-translate-x-1/2 after:w-5 after:h-[2px] after:rounded-full after:bg-white/90'
                    : 'rounded-full bg-white shadow-[0_6px_14px_-3px_rgba(23,26,36,0.09),0_2px_4px_-1px_rgba(23,26,36,0.04),inset_0_1.5px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]'
                }
              />

              {primaryNavItems.map((item) => {
                const isActive = activeNavId === item.id;

                return (
                  <NavLink
                    key={item.id}
                    ref={registerItem(item.id)}
                    to={item.path}
                    end={item.path === '/'}
                    id={`nav-${item.id}`}
                    onPointerEnter={() => handleNavPrefetch(item.path)}
                    onFocus={() => handleNavPrefetch(item.path)}
                    onClick={() => setOptimisticPath(item.path)}
                    className={`relative z-10 px-4 py-1.5 text-[13px] font-semibold rounded-full transition-colors duration-200 cursor-pointer select-none flex items-center gap-1.5 whitespace-nowrap ${
                      overDarkHero
                        ? isActive
                          ? 'text-white font-bold'
                          : 'text-white/80 hover:text-white'
                        : isActive
                        ? 'text-[#171A24] font-bold'
                        : 'text-[#4B5565] hover:text-[#171A24]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            {/* More Dropdown Trigger */}
            <div className="relative" ref={moreDropdownRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={`relative px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 cursor-pointer select-none flex items-center gap-1 whitespace-nowrap ${
                  overDarkHero
                    ? isMoreActive || moreOpen
                      ? 'bg-transparent text-white border-0 shadow-none ring-0 outline-none font-bold'
                      : 'bg-transparent text-white/85 hover:text-white border-0 shadow-none ring-0 outline-none hover:-translate-y-0.5'
                    : isMoreActive || moreOpen
                    ? 'soft-inset-active font-bold'
                    : 'bg-white text-[#171A24] border border-slate-900/[0.055] shadow-[0_6px_14px_-3px_rgba(23,26,36,0.06),0_2px_4px_-1px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,1)] hover:-translate-y-0.5'
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    moreOpen
                      ? overDarkHero
                        ? 'rotate-180 text-white'
                        : 'rotate-180 text-[#5146D6]'
                      : overDarkHero
                      ? 'text-white/80'
                      : ''
                  }`}
                  strokeWidth={1.85}
                />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    data-lenis-prevent
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'top right' }}
                    role="menu"
                    className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] max-h-[calc(100svh-104px)] overflow-y-auto p-2 rounded-[22px] bg-[#F6F7FA] border border-white/95 shadow-[0_24px_48px_-12px_rgba(23,26,36,0.14),0_4px_12px_-2px_rgba(23,26,36,0.05),inset_0_1.5px_0_0_rgba(255,255,255,1),0_0_0_1px_rgba(15,23,42,0.06)] z-50 will-change-[transform,opacity]"
                  >
                    <div className="space-y-1">
                      {moreMenuItems.map((sub) => {
                        const Icon = sub.icon;
                        const subActive = optimisticPath.startsWith(sub.path);
                        return (
                          <Link
                            key={sub.id}
                            to={sub.path}
                            role="menuitem"
                            onClick={() => {
                              setOptimisticPath(sub.path);
                              setMoreOpen(false);
                            }}
                            className={`flex items-start gap-3 p-2.5 rounded-[16px] transition-all duration-150 ${
                              subActive
                                ? 'bg-white text-[#171A24] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)]'
                                : 'hover:bg-white text-[#171A24]'
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 mt-0.5 ${
                                subActive
                                  ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_6px_14px_-3px_rgba(81,70,214,0.35)]'
                                  : 'bg-[#E9ECF1] text-[#5B6475]'
                              }`}
                            >
                              <Icon className="w-4 h-4" strokeWidth={1.75} />
                            </div>
                            <div className="min-w-0 flex-1 text-left">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#171A24]">
                                  {sub.label}
                                </span>
                                {sub.badge && (
                                  <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full badge-tint-indigo">
                                    {sub.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#5B6475] leading-snug mt-0.5">
                                {sub.sublabel}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Primary Pill CTA — Single focused action */}
          <div className="hidden lg:flex items-center shrink-0">
            <Link
              to="/contact"
              id="desktop-cta-start"
              onClick={() => setOptimisticPath('/contact')}
              className={`min-h-[40px] pl-5 pr-4 py-2 text-[13px] font-semibold rounded-full hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                overDarkHero
                  ? 'bg-white hover:bg-[#F3F6FF] text-[#0B1736] border-0 border-transparent shadow-none ring-0 outline-none'
                  : 'bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25),inset_0_1px_0_0_rgba(255,255,255,0.18)]'
              }`}
            >
              <span>Get 48h Demo</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            </Link>
          </div>

          {/* Mobile Menu Trigger Button — Uncurved minimal rectangular target with crisp GPU 3-bar-to-X morph */}
          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            id="mobile-menu-toggle"
            className={`lg:hidden w-11 h-11 rounded-none active:opacity-75 flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 border-0 outline-none ring-0 shadow-none ${
              overDarkHero
                ? 'bg-transparent text-white'
                : 'bg-transparent text-[#171A24]'
            }`}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-menu-drawer"
          >
            <span className="relative w-[22px] h-[16px] flex flex-col justify-between pointer-events-none" aria-hidden="true">
              <span
                className="block w-full h-[2px] origin-center will-change-transform bg-current"
                style={{
                  transform: isOpen
                    ? 'translate3d(0, 7px, 0) rotate(45deg)'
                    : 'translate3d(0, 0, 0) rotate(0deg)',
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <span
                className="block w-full h-[2px] origin-center will-change-[transform,opacity] bg-current"
                style={{
                  opacity: isOpen ? 0 : 1,
                  transform: isOpen ? 'scaleX(0.35)' : 'scaleX(1)',
                  transition: 'opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <span
                className="block w-full h-[2px] origin-center will-change-transform bg-current"
                style={{
                  transform: isOpen
                    ? 'translate3d(0, -7px, 0) rotate(-45deg)'
                    : 'translate3d(0, 0, 0) rotate(0deg)',
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* Mobile Curved Deep-Blue Floating Panel — Zero Scroll, Fits One Screen Cleanly */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-[#040B1D]/58 z-[60] lg:hidden touch-none will-change-[opacity]"
              id="mobile-menu-backdrop"
            />

            <motion.div
              ref={mobileDrawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              data-lenis-prevent
              initial={{ x: '108%', opacity: 0.72 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '108%', opacity: 0.72 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background:
                  'linear-gradient(165deg, #06132E 0%, #0C2560 48%, #091B42 100%)',
                paddingTop: 'env(safe-area-inset-top, 0px)',
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              }}
              className="fixed right-2 top-2 bottom-2 max-h-[calc(100svh-16px)] w-[calc(100%-16px)] max-w-[368px] rounded-[24px] border border-white/[0.12] z-[70] lg:hidden shadow-[0_24px_56px_-14px_rgba(2,7,20,0.68),inset_0_1px_0_rgba(255,255,255,0.14)] flex flex-col text-left text-white overflow-hidden will-change-[transform,opacity]"
              id="mobile-menu-drawer"
            >
              {/* Fixed Compact Header — Logo + Close Button Always Visible */}
              <div className="shrink-0 flex items-center justify-between px-4 py-[clamp(10px,1.8svh,16px)] border-b border-white/[0.10]">
                <Link
                  to="/"
                  onClick={() => {
                    setOptimisticPath('/');
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  {(() => {
                    const mobilePlacement = getResolvedPlacement(brandConfig, 'navbar');
                    const { containerStyle, imageStyle, boxSizePx } = getLogoFrameStyles(mobilePlacement, {
                      sizeMultiplier: 0.9,
                      forceTransparent: true,
                    });
                    return (
                      <div
                        style={{
                          ...containerStyle,
                          overflow: 'visible',
                          borderRadius: 0,
                          backgroundColor: 'transparent',
                          border: '0',
                          boxShadow: 'none',
                          padding:
                            containerStyle.padding && containerStyle.padding !== '0px'
                              ? containerStyle.padding
                              : '3px',
                        }}
                        className="flex items-center justify-center shrink-0 overflow-visible"
                      >
                        <img
                          src={brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? brandConfig.logoUrl : DEFAULT_BRAND_LOGO_URL}
                          alt={brandConfig.brandName || 'SamaXon'}
                          width={boxSizePx}
                          height={boxSizePx}
                          style={{ ...imageStyle, borderRadius: 0, objectFit: 'contain' }}
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
                              e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
                            }
                          }}
                          className="w-full h-full object-contain overflow-visible"
                        />
                      </div>
                    );
                  })()}
                  <div className="min-w-0">
                    <span className="font-display font-extrabold text-[15px] text-white block leading-[1.3] overflow-visible tracking-[-0.02em]">
                      {brandConfig.brandName || 'SamaXon'}
                    </span>
                    <span className="text-[11px] text-[#B9CDFF] block mt-0.5 leading-[1.4] overflow-visible">
                      {brandConfig.tagline || 'Digital Solutions'} · 48h Studio
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-none bg-transparent hover:bg-white/[0.08] flex items-center justify-center text-white/90 hover:text-white transition-colors cursor-pointer shrink-0 border-0 outline-none"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" strokeWidth={1.9} />
                </button>
              </div>

              {/* Body — fits one screen normally; scrolls smoothly (never
                  clips a button) on short screens / large font settings. */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain scrollbar-none px-3.5 pt-[clamp(10px,1.8svh,18px)] pb-[max(18px,env(safe-area-inset-bottom))] flex flex-col gap-[clamp(10px,1.6svh,18px)]">
                {/* Primary Links (2-col grid, Pricing spans full width) */}
                <div className="space-y-[clamp(5px,0.9svh,10px)]">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#9EC1FF]/85 block px-1 leading-[1.4] overflow-visible">
                    Core Navigation
                  </span>
                  <div className="grid grid-cols-2 gap-[clamp(5px,0.85svh,8px)]">
                    {primaryNavItems.map((item, idx) => {
                      const isLastOdd = idx === primaryNavItems.length - 1 && primaryNavItems.length % 2 === 1;
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: 0.03 + idx * 0.02,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={isLastOdd ? 'col-span-2' : ''}
                        >
                          <NavLink
                            to={item.path}
                            end={item.path === '/'}
                            onClick={() => {
                              setOptimisticPath(item.path);
                              setIsOpen(false);
                            }}
                            className={({ isActive }) =>
                              `w-full min-h-[clamp(42px,6.2svh,50px)] text-left px-3 py-2 rounded-[12px] text-[clamp(12.5px,1.8svh,14px)] font-semibold transition-colors flex items-center justify-between gap-1.5 leading-[1.4] overflow-visible ${
                                isActive
                                  ? 'bg-white/[0.16] text-white font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                                  : 'bg-white/[0.05] text-[#DCE7FF] hover:bg-white/[0.10] hover:text-white'
                              }`
                            }
                          >
                            <span className="leading-[1.4] overflow-visible whitespace-nowrap">{item.label}</span>
                            {item.badge && (
                              <span className="px-1.5 py-0.5 bg-[#5298FA]/24 text-[#C6E3FF] text-[10px] font-mono font-semibold rounded-full shrink-0 leading-[1.4]">
                                {item.badge.replace(' Free', '')}
                              </span>
                            )}
                          </NavLink>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Secondary Ecosystem Links (2-col compact tiles) */}
                <div className="space-y-[clamp(5px,0.9svh,10px)]">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#9EC1FF]/85 block px-1 leading-[1.4] overflow-visible">
                    Studio &amp; Programs
                  </span>
                  <div className="grid grid-cols-2 gap-[clamp(5px,0.85svh,8px)]">
                    {moreMenuItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: 0.1 + idx * 0.018,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <NavLink
                            to={item.path}
                            onClick={() => {
                              setOptimisticPath(item.path);
                              setIsOpen(false);
                            }}
                            className={({ isActive }) =>
                              `w-full h-full min-h-[clamp(48px,7.2svh,58px)] text-left px-2.5 py-2.5 rounded-[12px] text-[clamp(11.5px,1.6svh,12.5px)] font-semibold transition-colors flex items-center gap-2 leading-[1.4] overflow-visible ${
                                isActive
                                  ? 'bg-white/[0.16] text-white font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                                  : 'bg-white/[0.04] text-[#D6E3FF] hover:bg-white/[0.09] hover:text-white'
                              }`
                            }
                          >
                            <Icon className="w-3.5 h-3.5 text-[#8AB8FF] shrink-0" strokeWidth={1.85} />
                            <span className="min-w-0 flex-1 flex flex-col gap-0.5 overflow-visible">
                              <span className="leading-[1.4] overflow-visible">{item.label}</span>
                              {item.badge && (
                                <span className="text-[10px] font-mono font-semibold text-[#9DD0FF] leading-[1.4] overflow-visible">
                                  {item.badge}
                                </span>
                              )}
                            </span>
                          </NavLink>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Condensed Bottom Studio Contact Card (+ Optional Install Pill, NO Demo Button) */}
                <div className="mt-auto pt-[clamp(10px,1.4svh,14px)] border-t border-white/[0.10] space-y-2 shrink-0">
                  {isInstallable && !isInstalled && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerInstall();
                      }}
                      className="w-full min-h-[40px] py-2 px-3 rounded-full bg-white/[0.12] hover:bg-white/[0.18] text-white text-[12px] font-semibold leading-[1.4] overflow-visible flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      <span>Install SamaXon App</span>
                    </button>
                  )}

                  <div className="p-[clamp(10px,1.6svh,14px)] bg-white/[0.06] border border-white/[0.10] rounded-[16px] space-y-1.5 text-[11.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#A9C9FF] font-bold text-[11.5px] leading-[1.4] overflow-visible">
                        <Sparkles className="w-3 h-3 shrink-0" strokeWidth={1.9} />
                        <span>Direct Studio Desk</span>
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-emerald-200 bg-emerald-500/20 px-2 py-0.5 rounded-full leading-[1.4]">
                        48h SLA
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-0.5">
                      <a
                        href={`tel:${(settings.directPhone || settings.phoneWhatsapp).replace(/[^0-9+]/g, '')}`}
                        className="flex items-center gap-1.5 text-white hover:text-[#9EC1FF] font-semibold transition-colors whitespace-nowrap"
                      >
                        <Phone className="w-3 h-3 text-[#8AB8FF] shrink-0" strokeWidth={1.8} />
                        <span className="font-mono text-[11.5px] leading-[1.4] overflow-visible">{settings.directPhone || settings.phoneWhatsapp}</span>
                      </a>
                      <div className="flex items-center gap-1 text-[#C7D7FF] text-[11px] whitespace-nowrap">
                        <MapPin className="w-3 h-3 text-[#8AB8FF] shrink-0" strokeWidth={1.8} />
                        <span>Delhi-NCR, India</span>
                      </div>
                    </div>

                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="flex items-center gap-1.5 text-[#C7D7FF] hover:text-white transition-colors min-w-0"
                    >
                      <Mail className="w-3 h-3 text-[#8AB8FF] shrink-0" strokeWidth={1.8} />
                      <span className="font-mono text-[11px] leading-[1.45] overflow-visible break-all">{settings.contactEmail}</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
