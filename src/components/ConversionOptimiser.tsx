import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, Calendar, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getWhatsAppInquiryUrl } from '../config/siteConfig';
import { CustomTooltip } from './ui/CustomTooltip';
import { COOKIE_BANNER_EVENT } from './CookieConsent';

export default function ConversionOptimiser() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [cookieBarVisible, setCookieBarVisible] = useState<boolean>(() =>
    typeof window !== 'undefined' ? Boolean((window as any).__samaxonCookieBannerVisible) : false
  );
  const [hideOnMobileHero, setHideOnMobileHero] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/' && window.innerWidth < 768
  );
  const [hideOnFooter, setHideOnFooter] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleCookieChange = (e: Event) => {
      const detail = (e as CustomEvent<{ visible?: boolean }>).detail;
      setCookieBarVisible(Boolean(detail?.visible));
    };
    window.addEventListener(COOKIE_BANNER_EVENT, handleCookieChange);
    return () => window.removeEventListener(COOKIE_BANNER_EVENT, handleCookieChange);
  }, []);

  // Avoid covering the right-most hero stat label ("Code & domain") on mobile & small tablet viewports
  useEffect(() => {
    if (location.pathname !== '/') {
      setHideOnMobileHero(false);
      return;
    }

    let rafId = 0;
    const updateVisibility = () => {
      rafId = 0;
      if (window.innerWidth >= 768) {
        setHideOnMobileHero((prev) => (prev ? false : prev));
        return;
      }
      const heroEl = document.getElementById('hero-section');
      if (!heroEl) {
        setHideOnMobileHero((prev) => (prev ? false : prev));
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      // Keep hidden while the hero bottom stats area still occupies the lower viewport
      const shouldHide = rect.bottom > window.innerHeight * 0.78 && rect.top < window.innerHeight;
      setHideOnMobileHero((prev) => (prev === shouldHide ? prev : shouldHide));
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateVisibility);
    };

    updateVisibility();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [location.pathname]);

  // Never overlap footer content, CTAs, or legal links on mobile or desktop
  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let rafId = 0;

    const checkFooterOverlap = () => {
      rafId = 0;
      const footerEl = document.querySelector('footer');
      if (!footerEl) {
        setHideOnFooter((prev) => (prev ? false : prev));
        return;
      }
      const rect = footerEl.getBoundingClientRect();
      const shouldHide = rect.top < window.innerHeight - 16 && rect.bottom > 0;
      setHideOnFooter((prev) => (prev === shouldHide ? prev : shouldHide));
    };

    const scheduleCheck = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(checkFooterOverlap);
    };

    const bindObserver = () => {
      const footerEl = document.querySelector('footer');
      if (!footerEl || typeof IntersectionObserver === 'undefined') return;
      observer = new IntersectionObserver(
        () => scheduleCheck(),
        { threshold: [0, 0.01, 0.1] }
      );
      observer.observe(footerEl);
    };

    bindObserver();
    checkFooterOverlap();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getWhatsAppInquiryUrl(
      'Hello SamaXon team, I would like to discuss a 48-hour interactive prototype for my project.'
    );
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  const handleBookConsultation = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate('/contact', { state: { source: 'floating-cta-consult' } });
    setIsOpen(false);
  };

  // Hide on Admin Panel or Contact page so it never overlaps form submit buttons
  if (location.pathname.startsWith('/admin') || location.pathname === '/contact') {
    return null;
  }

  const isHidden = !isOpen && (hideOnMobileHero || hideOnFooter);

  return (
    <div id="conversion-optimiser-global-hooks">
      <div
        ref={containerRef}
        aria-hidden={isHidden}
        className={`fixed right-3 sm:right-5 z-40 flex flex-col items-end font-sans transition-[bottom,opacity,transform] duration-250 ease-out will-change-[transform,opacity] ${
          cookieBarVisible ? 'bottom-[104px] sm:bottom-[64px]' : 'bottom-4 sm:bottom-5'
        } ${isHidden ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'}`}
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-end gap-2 mb-2.5 p-2 rounded-[20px] bg-white/96 backdrop-blur-xl border border-slate-900/[0.08] shadow-[0_20px_44px_-12px_rgba(23,26,36,0.16)]"
            >
              <button
                type="button"
                onClick={handleBookConsultation}
                className="w-full min-h-[44px] sm:min-h-[40px] flex items-center justify-between gap-3 px-4 py-2 bg-[#F6F7FA] hover:bg-[#EEF0F4] text-[#171A24] rounded-full font-semibold text-[13px] whitespace-nowrap border border-slate-900/[0.06] cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#5146D6]" strokeWidth={1.85} />
                  <span>Request 48h Demo</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#596273]" strokeWidth={1.85} />
              </button>

              <button
                type="button"
                onClick={handleWhatsAppClick}
                className="w-full min-h-[44px] sm:min-h-[40px] flex items-center justify-between gap-3 px-4 py-2 bg-[linear-gradient(135deg,#10B981_0%,#0B8F65_100%)] hover:brightness-105 text-white rounded-full shadow-[0_8px_18px_-4px_rgba(13,138,101,0.32)] font-semibold text-[13px] whitespace-nowrap cursor-pointer transition-all"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-white" strokeWidth={1.85} />
                  <span>WhatsApp Studio Desk</span>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Circular Soft-3D Quick Action Trigger (44px tap target, shifts cleanly above cookie bar) */}
        {isOpen ? (
          <motion.button
            type="button"
            onClick={() => setIsOpen(false)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="relative w-11 h-11 rounded-full bg-white/95 backdrop-blur-md text-[#171A24] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(23,26,36,0.16),0_2px_6px_-1px_rgba(23,26,36,0.06)] border border-slate-900/[0.10] hover:border-[#5146D6]/40 cursor-pointer focus-visible:outline-none transition-colors"
            aria-label="Close Quick Studio Contact"
            aria-expanded={true}
          >
            <X className="w-4 h-4 text-[#4B5565]" strokeWidth={2} />
          </motion.button>
        ) : (
          <CustomTooltip content="Quick Studio Chat" position="left">
            <motion.button
              type="button"
              onClick={() => setIsOpen(true)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-11 h-11 rounded-full bg-white/95 backdrop-blur-md text-[#171A24] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(23,26,36,0.16),0_2px_6px_-1px_rgba(23,26,36,0.06)] border border-slate-900/[0.10] hover:border-[#5146D6]/40 cursor-pointer focus-visible:outline-none transition-colors"
              aria-label="Quick Studio Contact"
              aria-expanded={false}
              tabIndex={isHidden ? -1 : 0}
            >
              <MessageSquare className="w-4 h-4 text-[#5146D6]" strokeWidth={2} />
            </motion.button>
          </CustomTooltip>
        )}
      </div>
    </div>
  );
}
