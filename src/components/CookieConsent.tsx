'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const COOKIE_BANNER_EVENT = 'samaxon-cookie-banner-change';

function emitCookieBannerState(visible: boolean) {
  if (typeof window === 'undefined') return;
  (window as any).__samaxonCookieBannerVisible = visible;
  window.dispatchEvent(new CustomEvent(COOKIE_BANNER_EVENT, { detail: { visible } }));
}

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  // Reserve page-bottom space equal to the banner height while it is
  // visible, so the fixed bar never covers footer/page content.
  useEffect(() => {
    if (!showBanner) return;
    const el = bannerRef.current;
    if (!el) return;
    const prevPadding = document.body.style.paddingBottom;
    const prevTransition = document.body.style.transition;
    document.body.style.transition = 'padding-bottom 240ms cubic-bezier(0.22, 1, 0.36, 1)';
    const apply = () => {
      document.body.style.paddingBottom = `${el.offsetHeight}px`;
    };
    apply();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null;
    ro?.observe(el);
    return () => {
      ro?.disconnect();
      document.body.style.paddingBottom = prevPadding;
      window.setTimeout(() => {
        document.body.style.transition = prevTransition;
      }, 260);
    };
  }, [showBanner]);

  useEffect(() => {
    let consent: string | null = null;
    try {
      consent = localStorage.getItem('samaxon-cookie-consent');
    } catch {
      consent = 'accepted';
    }
    if (!consent) {
      const timer = window.setTimeout(() => {
        setShowBanner(true);
        emitCookieBannerState(true);
      }, 2200);
      return () => {
        window.clearTimeout(timer);
        emitCookieBannerState(false);
      };
    }
    emitCookieBannerState(false);
  }, []);

  const handleChoice = (choice: 'accepted' | 'declined') => {
    try {
      localStorage.setItem('samaxon-cookie-consent', choice);
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setShowBanner(false);
    emitCookieBannerState(false);
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          ref={bannerRef}
          role="region"
          aria-label="Cookie preferences"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 inset-x-0 z-40 font-sans bg-white/96 backdrop-blur-md border-t border-slate-900/[0.08] shadow-[0_-6px_24px_-8px_rgba(23,26,36,0.10)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck
                className="w-4 h-4 text-[#5146D6] shrink-0"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <p className="text-[12.5px] sm:text-[13px] text-[#4B5565] leading-snug">
                We use lightweight storage to save tool preferences and measure site speed.{' '}
                <Link
                  to="/privacy"
                  className="font-semibold text-[#5146D6] hover:underline whitespace-nowrap"
                >
                  Privacy Policy
                </Link>
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleChoice('declined')}
                className="min-h-[44px] px-3.5 text-[12.5px] font-semibold text-[#4B5565] hover:text-[#171A24] bg-[#E9ECF1] hover:bg-[#dfe3eb] rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleChoice('accepted')}
                className="min-h-[44px] px-4 text-[12.5px] font-semibold bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer whitespace-nowrap"
              >
                Accept
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
