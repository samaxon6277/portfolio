import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, Calendar, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getWhatsAppInquiryUrl } from '../config/siteConfig';
import { CustomTooltip } from './ui/CustomTooltip';

export default function ConversionOptimiser() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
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

  return (
    <div id="conversion-optimiser-global-hooks">
      <div
        ref={containerRef}
        className="fixed bottom-4 right-4 z-40 flex flex-col items-end font-sans"
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.92 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-end gap-2 mb-2.5 p-2 rounded-[20px] bg-[#F6F7FA]/95 backdrop-blur-xl border border-white/95 shadow-[0_20px_44px_-12px_rgba(23,26,36,0.14),0_0_0_1px_rgba(15,23,42,0.06)]"
            >
              <button
                type="button"
                onClick={handleBookConsultation}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-white hover:bg-[#FAFBFD] text-[#171A24] rounded-full shadow-[0_4px_10px_-2px_rgba(23,26,36,0.06)] font-semibold text-xs whitespace-nowrap border border-slate-900/[0.06] cursor-pointer transition-all"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.85} />
                  <span>Request 48h Demo</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#8C96A8]" strokeWidth={1.85} />
              </button>

              <button
                type="button"
                onClick={handleWhatsAppClick}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] hover:brightness-105 text-white rounded-full shadow-[0_8px_18px_-4px_rgba(16,185,129,0.32)] font-semibold text-xs whitespace-nowrap border border-white/25 cursor-pointer transition-all"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-white" strokeWidth={1.85} />
                  <span>WhatsApp Studio Desk</span>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Circular Soft-3D Quick Action Trigger */}
        <CustomTooltip
          content={isOpen ? 'Close quick chat' : 'Quick Studio Chat'}
          position="left"
        >
          <motion.button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="relative w-11 h-11 rounded-full bg-white text-[#171A24] flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(23,26,36,0.14),0_2px_6px_-1px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.08] hover:border-[#6355E8]/35 cursor-pointer focus:outline-none transition-all"
            aria-label="Quick Studio Contact"
          >
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#10B981] ring-2 ring-white" />
            {isOpen ? (
              <X className="w-4 h-4 text-[#5B6475]" strokeWidth={1.85} />
            ) : (
              <MessageSquare className="w-4 h-4 text-[#6355E8]" strokeWidth={1.85} />
            )}
          </motion.button>
        </CustomTooltip>
      </div>
    </div>
  );
}
