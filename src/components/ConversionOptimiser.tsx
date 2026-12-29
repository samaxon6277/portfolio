'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, Send, Phone, ArrowRight, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SITE_CONFIG, getWhatsAppInquiryUrl } from '../config/siteConfig';
import { COOKIE_BANNER_EVENT } from './CookieConsent';
import {
  CHAT_CONFIG_STORAGE_KEY,
  CHAT_CONFIG_UPDATED_EVENT,
  ChatConfig,
  DEFAULT_CHAT_CONFIG,
  fetchChatConfig,
  getLocalChatConfig,
  matchFaqAnswer,
} from '../utils/chatFaqData';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  ctaLabel?: string;
  ctaPath?: string;
  showHandoff?: boolean;
}

export default function ConversionOptimiser() {
  const navigate = useNavigate();
  const location = useLocation();
  const [chatConfig, setChatConfig] = useState<ChatConfig>(() => getLocalChatConfig());
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [cookieBarVisible, setCookieBarVisible] = useState<boolean>(() =>
    typeof window !== 'undefined' ? Boolean((window as any).__samaxonCookieBannerVisible) : false
  );
  const [hideOnMobileHero, setHideOnMobileHero] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/' && window.innerWidth < 768
  );
  const [hideOnFooter, setHideOnFooter] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync prepared-answer config from server & Admin live updates
  useEffect(() => {
    let mounted = true;
    fetchChatConfig().then((cfg) => {
      if (mounted) setChatConfig(cfg);
    });

    const handleConfigUpdate = () => {
      setChatConfig(getLocalChatConfig());
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CHAT_CONFIG_STORAGE_KEY) {
        setChatConfig(getLocalChatConfig());
      }
    };

    window.addEventListener(CHAT_CONFIG_UPDATED_EVENT, handleConfigUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      mounted = false;
      window.removeEventListener(CHAT_CONFIG_UPDATED_EVENT, handleConfigUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Initialize welcome message when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'bot',
          text: chatConfig.welcomeEn || DEFAULT_CHAT_CONFIG.welcomeEn,
        },
      ]);
    }
  }, [isOpen, messages.length, chatConfig.welcomeEn]);

  useEffect(() => {
    if (!isOpen) return;
    const el = threadRef.current;
    if (!el) return;
    if (messages.length <= 1) {
      el.scrollTop = 0;
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    const handleCookieChange = (e: Event) => {
      const detail = (e as CustomEvent<{ visible?: boolean }>).detail;
      setCookieBarVisible(Boolean(detail?.visible));
    };
    window.addEventListener(COOKIE_BANNER_EVENT, handleCookieChange);
    return () => window.removeEventListener(COOKIE_BANNER_EVENT, handleCookieChange);
  }, []);

  // Avoid covering hero stat labels on mobile viewports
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

  // Never cover footer content, CTAs, or legal links on mobile or desktop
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
      const shouldHide = rect.top < window.innerHeight - 12 && rect.bottom > 0;
      setHideOnFooter((prev) => (prev === shouldHide ? prev : shouldHide));
    };

    const scheduleCheck = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(checkFooterOverlap);
    };

    const footerEl = document.querySelector('footer');
    if (footerEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(() => scheduleCheck(), { threshold: [0, 0.01, 0.1] });
      observer.observe(footerEl);
    }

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

  // Hide Ask Desk when any modal dialog is open so controls are never covered
  useEffect(() => {
    const checkModals = () => {
      const dialogs = Array.from(
        document.querySelectorAll('[data-modal-dialog], [role="dialog"][aria-modal="true"]')
      );
      const hasExternalDialog = dialogs.some(
        (el) => !containerRef.current?.contains(el)
      );
      if (hasExternalDialog) {
        setIsOpen(false);
      }
      setModalOpen(hasExternalDialog);
    };
    checkModals();
    const observer = new MutationObserver(checkModals);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-modal-dialog', 'aria-modal'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  // Admin ON/OFF kill switch + hide on Admin Panel & Contact form page
  if (!chatConfig.enabled || location.pathname.startsWith('/admin') || location.pathname === '/contact') {
    return null;
  }

  const quickChips = (chatConfig.faqs || []).filter((f) => f.enabled && f.showAsQuickChip).slice(0, 5);

  const sendQuery = (rawQuery: string) => {
    const text = rawQuery.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };

    const result = matchFaqAnswer(text, chatConfig);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: result.reply,
      ctaLabel: result.matched ? result.faq?.ctaLabel : undefined,
      ctaPath: result.matched ? result.faq?.ctaPath : undefined,
      showHandoff: !result.matched,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(inputValue);
  };

  const handleRouteClick = (path: string) => {
    setIsOpen(false);
    navigate(path);
  };

  const isHidden = modalOpen || (!isOpen && (hideOnMobileHero || hideOnFooter));
  const waUrl = getWhatsAppInquiryUrl('Hello SamaXon, I have a question from the website chat.');
  const phoneHref = `tel:${SITE_CONFIG.phoneWhatsapp.replace(/[^+\d]/g, '')}`;

  return (
    <div id="conversion-optimiser-global-hooks">
      <div
        ref={containerRef}
        aria-hidden={isHidden}
        className={`fixed right-3 sm:right-5 z-50 flex flex-col items-end font-sans transition-[bottom,opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] ${
          cookieBarVisible ? 'bottom-[126px] sm:bottom-[78px]' : 'bottom-3 sm:bottom-5'
        } ${
          isHidden
            ? 'invisible opacity-0 translate-y-4 pointer-events-none'
            : 'visible opacity-100 translate-y-0'
        }`}
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              data-lenis-prevent
              className="mb-3 w-[calc(100vw-24px)] max-w-[360px] h-[min(70vh,500px)] rounded-[24px] overflow-hidden bg-white border border-slate-900/[0.10] shadow-[0_24px_60px_-14px_rgba(5,14,36,0.34)] flex flex-col text-left"
              role="dialog"
              aria-label="SamaXon Ready-Answer Chat"
            >
              {/* Deep-Blue Premium Header */}
              <div className="bg-[linear-gradient(135deg,#6C60EB_0%,#5146D6_100%)] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-white/[0.12] border border-white/[0.18] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-[#9EC1FF]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold leading-tight truncate">
                      {chatConfig.widgetTitle || DEFAULT_CHAT_CONFIG.widgetTitle}
                    </div>
                    <div className="text-[11px] text-[#C7D7FF] truncate">
                      {chatConfig.widgetSubtitle || DEFAULT_CHAT_CONFIG.widgetSubtitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className="w-8 h-8 rounded-full bg-white/[0.12] hover:bg-white/[0.22] text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Message Thread */}
              <div ref={threadRef} className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 bg-[#F4F6FA]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-[18px] px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line ${
                        msg.sender === 'user'
                          ? 'bg-[linear-gradient(135deg,#6C60EB_0%,#5146D6_100%)] text-white rounded-br-md'
                          : 'bg-white text-[#171A24] border border-slate-900/[0.06] shadow-xs rounded-bl-md'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.ctaLabel && msg.ctaPath && (
                      <button
                        type="button"
                        onClick={() => handleRouteClick(msg.ctaPath!)}
                        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                      >
                        <span>{msg.ctaLabel}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}

                    {msg.showHandoff && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={phoneHref}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-900/[0.10] text-[#5146D6] text-[11px] font-semibold transition-colors"
                        >
                          <Phone className="w-3 h-3" />
                          <span>Call</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRouteClick('/contact')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                        >
                          <span>Request 48h Demo</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick-Reply Chips */}
              {quickChips.length > 0 && (
                <div className="px-3 py-2 bg-white border-t border-slate-900/[0.06] flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
                  {quickChips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => sendQuery(chip.quickChipLabel || chip.question)}
                      className="px-3 py-1.5 rounded-full bg-[#EEF2FA] hover:bg-[#DCE5F7] text-[#5146D6] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      {chip.quickChipLabel || chip.question}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Row */}
              <form
                onSubmit={handleSubmit}
                className="p-2.5 bg-white border-t border-slate-900/[0.06] flex items-center gap-2 shrink-0" noValidate>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask in English, Hinglish or हिंदी..."
                  aria-label="Type your question"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-full bg-[#F1F4F9] focus:bg-white border border-slate-900/[0.07] focus:border-[#5146D6] text-[12.5px] text-[#171A24] placeholder:text-[#7A8499] outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-10 h-10 rounded-full bg-[linear-gradient(135deg,#6C60EB_0%,#5146D6_100%)] text-white flex items-center justify-center shrink-0 cursor-pointer hover:brightness-110 transition-[transform,opacity,background-color,border-color,color,box-shadow,filter]"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Deep-Blue Chat Launcher Button */}
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="relative h-10 w-10 sm:h-11 sm:w-auto px-0 sm:px-4 rounded-full bg-[linear-gradient(135deg,#6C60EB_0%,#5146D6_100%)] text-white flex items-center justify-center gap-0 sm:gap-2 shadow-[0_12px_26px_-8px_rgba(81,70,214,0.42)] border border-white/[0.16] cursor-pointer focus-visible:outline-none"
          aria-label={isOpen ? 'Close SamaXon chat' : 'Open SamaXon quick answers chat'}
          aria-expanded={isOpen}
          tabIndex={isHidden ? -1 : 0}
        >
          {isOpen ? (
            <X className="w-4 h-4 text-white" strokeWidth={2.2} />
          ) : (
            <>
              <MessageSquare className="w-4 h-4 text-[#9EC1FF]" strokeWidth={2.1} />
              <span className="hidden sm:inline text-[12.5px] font-semibold tracking-tight whitespace-nowrap">
                Ask Desk
              </span>
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
