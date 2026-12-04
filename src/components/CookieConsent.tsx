import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck } from 'lucide-react';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('samaxon-cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('samaxon-cookie-consent', 'accepted');
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem('samaxon-cookie-consent', 'declined');
    setShowBanner(false);
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 max-w-sm w-[calc(100%-5.5rem)] sm:w-full z-40 font-sans"
        >
          <div className="bg-white/95 backdrop-blur-xl border border-slate-900/[0.08] rounded-[20px] p-4 sm:p-5 shadow-[0_18px_36px_-8px_rgba(23,26,36,0.12),0_4px_10px_-2px_rgba(23,26,36,0.05),inset_0_1px_0_0_rgba(255,255,255,1)] text-left space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#6355E8]/10 border border-[#6355E8]/20 rounded-full flex items-center justify-center text-[#6355E8] shrink-0">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.85} />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-wider text-[#6355E8] uppercase font-semibold block">
                  Privacy & Diagnostics
                </span>
                <h4 className="text-xs font-display font-bold text-[#171A24]">
                  Cookie Preferences
                </h4>
              </div>
            </div>

            <p className="text-xs text-[#5B6475] leading-relaxed">
              We use lightweight cookies to keep tool preferences saved locally and measure page
              speed.
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleDecline}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#5B6475] hover:text-[#171A24] bg-[#E9ECF1] hover:bg-[#dfe3eb] rounded-full transition-colors cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={handleAccept}
                className="px-4 py-1.5 text-xs font-semibold bg-[linear-gradient(180deg,#272C3D_0%,#171A24_100%)] hover:brightness-110 text-white rounded-full transition-all cursor-pointer shadow-xs"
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
