import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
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
import { getAllCatalogTools } from '../data/toolsCatalog';
import { useSlidingPill, SlidingPillIndicator } from './ui/SlidingPillTrack';
import {
  BrandNavbarConfig,
  BRAND_NAVBAR_UPDATED_EVENT,
  fetchBrandNavbarConfigFromSupabase,
  getBrandNavbarConfig,
} from '../utils/brandNavbarConfig';
import { usePwaInstall } from '../utils/usePwaInstall';
import MorphIcon from './ui/MorphIcon';

interface NavbarProps {
  currentPage?: string;
  setCurrentPage?: (page: string) => void;
}

export default function Navbar({}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const location = useLocation();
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

  const totalToolsCount = useMemo(() => getAllCatalogTools().length, []);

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

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);

      // If More dropdown is open and user scrolls the page past 10px threshold, close More immediately
      if (moreOpen && Math.abs(currentY - moreOpenScrollYRef.current) > 10) {
        setMoreOpen(false);
      }

      // Safety lock: never hide if mobile menu or a modal/CommandPalette is open
      const hasOpenDialog = Boolean(document.querySelector('[role="dialog"]'));
      if (isOpen || hasOpenDialog) {
        setNavHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      // Near top (< 48px): always visible
      if (currentY < 48) {
        setNavHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;

      // 12px scroll delta deadzone to prevent jitter flicker
      if (Math.abs(delta) < 12) {
        return;
      }

      if (delta > 0 && currentY >= 48) {
        setMoreOpen(false);
        setNavHidden(true);
      } else if (delta < 0) {
        setNavHidden(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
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

  // Disable body scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Floating Soft-3D Bento Pill Bar — Unified Desktop & Mobile Auto-Hide */}
      <header
        style={{
          transform: navHidden
            ? 'translate3d(-50%, -125%, 0)'
            : 'translate3d(-50%, 0, 0)',
          opacity: navHidden ? 0 : 1,
          pointerEvents: navHidden ? 'none' : 'auto',
          transition:
            'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
        }}
        className="fixed top-3.5 left-1/2 w-[94%] max-w-7xl z-50 will-change-[transform,opacity]"
      >
        <nav
          aria-label="Primary Navigation"
          className="bg-[#F6F7FA]/98 rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between border-[1.5px] border-white/95 shadow-[0_22px_48px_-12px_rgba(23,26,36,0.075),0_4px_14px_-2px_rgba(23,26,36,0.03),inset_0_2px_0_0_rgba(255,255,255,1),0_0_0_1px_rgba(15,23,42,0.055)]"
        >
          {/* Brand Logo — Bound Directly to Unified BrandNavbarConfig */}
          <Link
            to="/"
            id="brand-logo"
            onClick={() => {
              setOptimisticPath('/');
              setIsOpen(false);
            }}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div
              style={{
                width: `${brandConfig.containerSizePx}px`,
                height: `${brandConfig.containerSizePx}px`,
              }}
              className={`flex items-center justify-center overflow-hidden shrink-0 relative transition-transform duration-200 group-hover:scale-105 ${
                brandConfig.borderRadiusStyle === 'circle'
                  ? 'rounded-full'
                  : brandConfig.borderRadiusStyle === 'squircle'
                  ? 'rounded-[14px]'
                  : 'rounded-[11px]'
              } ${
                brandConfig.showSoft3DBackground || !brandConfig.logoUrl
                  ? 'soft-orb shadow-[0_6px_14px_-3px_rgba(99,85,232,0.42),inset_0_1.5px_1px_0_rgba(255,255,255,0.45)]'
                  : 'bg-white border border-slate-900/[0.08] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.08)]'
              }`}
            >
              {brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? (
                <img
                  src={brandConfig.logoUrl}
                  alt={brandConfig.brandName || 'SamaXon'}
                  width={brandConfig.containerSizePx}
                  height={brandConfig.containerSizePx}
                  fetchPriority="high"
                  decoding="async"
                  style={{
                    transform: `translate3d(${brandConfig.offsetX}px, ${brandConfig.offsetY}px, 0) scale(${brandConfig.logoScale})`,
                  }}
                  className="w-full h-full object-contain transition-transform duration-150"
                />
              ) : (
                <span
                  style={{
                    transform: `translate3d(${brandConfig.offsetX}px, ${brandConfig.offsetY}px, 0) scale(${brandConfig.logoScale})`,
                  }}
                  className="text-white font-display font-extrabold text-[17px] tracking-tight select-none drop-shadow-[0_1px_2px_rgba(15,23,42,0.28)]"
                >
                  {(brandConfig.brandName || 'SamaXon').charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex flex-col text-left">
              <span className="font-display font-extrabold tracking-[-0.02em] text-[17px] sm:text-[18.5px] text-[#171A24] leading-none">
                {brandConfig.brandName || 'SamaXon'}
              </span>
              {brandConfig.tagline && (
                <span className="text-[11px] font-semibold text-[#5B6475] leading-none mt-1">
                  {brandConfig.tagline}
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Center Navigation Pills (Zero-Glitch Horizontal Sliding Pill + Optimistic Click State) */}
          <div className="hidden lg:flex items-center gap-2">
            <div
              ref={trackRef}
              className="relative flex items-center gap-1.5 p-1 rounded-full bg-[#E9ECF1]/85 border border-white/80 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)]"
            >
              <SlidingPillIndicator
                pill={pill}
                insetY={4}
                className="rounded-full bg-white shadow-[0_6px_14px_-3px_rgba(23,26,36,0.09),0_2px_4px_-1px_rgba(23,26,36,0.04),inset_0_1.5px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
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
                    onClick={() => setOptimisticPath(item.path)}
                    className={`relative z-10 px-4 py-1.5 text-xs font-semibold rounded-full transition-colors duration-200 cursor-pointer select-none flex items-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? 'text-[#171A24] font-bold'
                        : 'text-[#5B6475] hover:text-[#171A24]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full transition-colors ${
                          isActive
                            ? 'bg-[#6355E8]/12 text-[#6355E8]'
                            : 'bg-white/80 text-[#5B6475]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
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
                  isMoreActive || moreOpen
                    ? 'soft-inset-active font-bold'
                    : 'bg-white text-[#171A24] border border-slate-900/[0.055] shadow-[0_6px_14px_-3px_rgba(23,26,36,0.06),0_2px_4px_-1px_rgba(23,26,36,0.03),inset_0_1.5px_0_0_rgba(255,255,255,1)] hover:-translate-y-0.5'
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    moreOpen ? 'rotate-180 text-[#6355E8]' : ''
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
                    className="absolute right-0 mt-3 w-80 p-2 rounded-[22px] bg-[#F6F7FA] border border-white/95 shadow-[0_24px_48px_-12px_rgba(23,26,36,0.14),0_4px_12px_-2px_rgba(23,26,36,0.05),inset_0_1.5px_0_0_rgba(255,255,255,1),0_0_0_1px_rgba(15,23,42,0.06)] z-50 will-change-[transform,opacity]"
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
                                  ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_6px_14px_-3px_rgba(99,85,232,0.35)]'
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

          {/* Right Primary Pill CTA */}
          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/tools/analyzer"
              onClick={() => setOptimisticPath('/tools/analyzer')}
              className="px-4 py-2 rounded-full text-xs font-semibold text-[#5B6475] hover:text-[#171A24] bg-[#F6F7FA] hover:bg-white border border-slate-900/[0.06] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.04)] active:scale-[0.97] transition-all duration-150"
            >
              Free Site Audit
            </Link>
            <Link
              to="/contact"
              id="desktop-cta-start"
              onClick={() => setOptimisticPath('/contact')}
              className="pl-5 pr-4 py-2.5 bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] hover:brightness-110 text-white text-xs font-semibold rounded-full shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25),inset_0_1px_0_0_rgba(255,255,255,0.18)] hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Get 48h Demo</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>

          {/* Mobile Menu Trigger Button with MorphIcon blur(2px) transition */}
          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            id="mobile-menu-toggle"
            className="lg:hidden w-10 h-10 rounded-full bg-[#E9ECF1] hover:bg-[#dfe3eb] active:scale-[0.97] text-[#171A24] flex items-center justify-center transition-all duration-150 cursor-pointer will-change-transform"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            <MorphIcon stateKey={isOpen ? 'close' : 'menu'}>
              {isOpen ? (
                <X className="w-5 h-5" strokeWidth={1.85} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.85} />
              )}
            </MorphIcon>
          </button>
        </nav>
      </header>

      {/* Mobile Slide-Out Soft-3D Bento Drawer with Full-Screen Touch/Scroll Close Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setIsOpen(false)}
              onTouchMove={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900/15 z-40 lg:hidden will-change-[opacity]"
              id="mobile-menu-backdrop"
            />

            <motion.div
              ref={mobileDrawerRef}
              data-lenis-prevent
              initial={{ x: '104%', opacity: 0.92 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '104%', opacity: 0.92 }}
              transition={{ type: 'tween', ease: [0.22, 1, 0.36, 1], duration: 0.26 }}
              className="fixed right-0 top-0 bottom-0 w-[88%] max-w-sm bg-[#F6F7FA] border-l border-white/90 z-50 lg:hidden shadow-[0_24px_48px_-12px_rgba(23,26,36,0.18)] flex flex-col justify-between text-left overflow-y-auto will-change-[transform,opacity]"
              id="mobile-menu-drawer"
            >
              <div className="p-6 space-y-6">
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-900/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[11px] soft-orb flex items-center justify-center overflow-hidden text-white font-display font-extrabold text-sm shadow-[0_6px_14px_-3px_rgba(99,85,232,0.4)]">
                      {brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? (
                        <img
                          src={brandConfig.logoUrl}
                          alt={brandConfig.brandName || 'SamaXon'}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span>{(brandConfig.brandName || 'SamaXon').charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <span className="font-display font-bold text-sm text-[#171A24] block leading-none">
                        {brandConfig.brandName || 'SamaXon'}
                      </span>
                      <span className="text-[11px] text-[#5B6475] block mt-1">
                        {brandConfig.tagline || 'Digital Solutions'} • 48h Studio
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-8 h-8 rounded-full bg-[#E9ECF1] hover:bg-[#dfe3eb] flex items-center justify-center text-[#5B6475] hover:text-[#171A24] transition-colors cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X className="w-4 h-4" strokeWidth={1.85} />
                  </button>
                </div>

                {/* Primary Links */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C96A8] block px-2">
                    Core Navigation
                  </span>
                  <div className="flex flex-col gap-1">
                    {primaryNavItems.map((item) => (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        end={item.path === '/'}
                        onClick={() => {
                          setOptimisticPath(item.path);
                          setIsOpen(false);
                        }}
                        className={({ isActive }) =>
                          `w-full text-left px-4 py-2.5 rounded-[14px] text-xs font-semibold transition-all flex items-center justify-between ${
                            isActive
                              ? 'bg-white text-[#171A24] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)] border border-slate-900/[0.05]'
                              : 'text-[#5B6475] hover:bg-white/60 hover:text-[#171A24]'
                          }`
                        }
                      >
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="px-2 py-0.5 bg-[#6355E8]/10 text-[#6355E8] text-[10px] font-mono font-semibold rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                </div>

                {/* Secondary Ecosystem Links */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C96A8] block px-2">
                    Studio &amp; Programs
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {moreMenuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.id}
                          to={item.path}
                          onClick={() => {
                            setOptimisticPath(item.path);
                            setIsOpen(false);
                          }}
                          className={({ isActive }) =>
                            `w-full text-left px-3.5 py-2.5 rounded-[14px] text-xs font-semibold transition-all flex items-center justify-between ${
                              isActive
                                ? 'bg-white text-[#171A24] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)]'
                                : 'text-[#5B6475] hover:bg-white/60 hover:text-[#171A24]'
                            }`
                          }
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-[#6355E8]" strokeWidth={1.75} />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className="px-2 py-0.5 bg-[#6355E8]/10 text-[#6355E8] text-[10px] font-mono font-semibold rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Drawer Footer Contact Card + PWA Install App Button */}
              <div className="p-6 border-t border-slate-900/[0.06] bg-white space-y-3">
                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerInstall();
                    }}
                    className="w-full py-2.5 px-4 rounded-full soft-pill-indigo text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Install SamaXon App</span>
                  </button>
                )}

                <div className="p-4 bg-[#F6F7FA] border border-slate-900/[0.06] rounded-[18px] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[#6355E8] font-bold text-[11px]">
                      <Sparkles className="w-3.5 h-3.5" strokeWidth={1.85} />
                      Direct Studio Desk
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      48h SLA
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <a
                      href={`tel:${(settings.directPhone || settings.phoneWhatsapp).replace(/[^0-9+]/g, '')}`}
                      className="flex items-center gap-2 text-[#171A24] hover:text-[#6355E8] font-semibold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.75} />
                      <span className="font-mono">{settings.directPhone || settings.phoneWhatsapp}</span>
                    </a>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="flex items-center gap-2 text-[#5B6475] hover:text-[#171A24] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.75} />
                      <span className="font-mono text-[11px] truncate">{settings.contactEmail}</span>
                    </a>
                    <div className="flex items-center gap-2 text-[#5B6475] text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.75} />
                      <span>Delhi-NCR, India</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/contact"
                  onClick={() => {
                    setOptimisticPath('/contact');
                    setIsOpen(false);
                  }}
                  className="w-full py-3.5 bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] text-white text-xs font-semibold rounded-full text-center transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)]"
                >
                  <span>Get 48h Interactive Demo</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
