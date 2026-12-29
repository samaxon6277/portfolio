'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Scale,
  Monitor,
  Smartphone,
  Cpu,
  Bot,
  Calendar,
  MapPin,
  Radar,
  ShieldCheck,
  Palette,
  TrendingUp,
  Layers,
  Send,
  Linkedin,
  Instagram,
  MessageSquare,
  ArrowUpRight,
  ArrowRight,
  Search,
  Wrench,
  Users,
  Briefcase,
  Sliders,
  BookOpen,
  Mail,
  Phone,
  Download,
} from 'lucide-react';
import { SITE_CONFIG, useLiveWebsiteSettings } from '../config/siteConfig';
import { getToolsConfig, getVisibleToolsCount, fetchToolsStatusFromServer } from '../utils/toolsConfig';
import {
  BrandNavbarConfig,
  BRAND_NAVBAR_UPDATED_EVENT,
  DEFAULT_BRAND_LOGO_URL,
  getBrandNavbarConfig,
  getResolvedPlacement,
  getLogoFrameStyles,
} from '../utils/brandNavbarConfig';
import { usePwaInstall } from '../utils/usePwaInstall';

interface FooterProps {
  setCurrentPage?: (page: string) => void;
}

export default function Footer({}: FooterProps) {
  const settings = useLiveWebsiteSettings();
  const [brandConfig, setBrandConfig] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const { isInstallable, isInstalled, triggerInstall } = usePwaInstall();
  const [totalToolsCount, setTotalToolsCount] = useState(() =>
    getVisibleToolsCount(getToolsConfig())
  );

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setTotalToolsCount(getVisibleToolsCount(list)));
    const syncTools = () => setTotalToolsCount(getVisibleToolsCount(getToolsConfig()));
    window.addEventListener('samaxon_tools_status_updated', syncTools);
    return () => window.removeEventListener('samaxon_tools_status_updated', syncTools);
  }, []);

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<BrandNavbarConfig>;
      setBrandConfig(custom.detail || getBrandNavbarConfig());
    };
    window.addEventListener(BRAND_NAVBAR_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(BRAND_NAVBAR_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const whatsappInquiryLink = `https://wa.me/${settings.phoneWhatsappRaw}?text=${encodeURIComponent(
    'Hello SamaXon Team, I would like to request a 48-hour interactive prototype for a custom build.'
  )}`;

  return (
    <footer className="bg-[#EEF0F4] text-[#171A24] pt-4 sm:pt-6 pb-4 sm:pb-6 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Primary Soft-3D Bento Footer Shell */}
        <div className="soft-bento p-8 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Column 1 (4 cols): Brand Identity & Honest Location */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
              <div className="space-y-4 text-left">
                <Link
                  to="/"
                  className="inline-flex items-center gap-3 cursor-pointer group"
                  aria-label="SamaXon Digital Solutions Home"
                >
                  {(() => {
                    const footerPlacement = getResolvedPlacement(brandConfig, 'footer');
                    const { containerStyle, imageStyle, boxSizePx } = getLogoFrameStyles(footerPlacement);
                    return (
                      <div
                        style={{
                          ...containerStyle,
                          // Atom tips sit at the image edge: never clip them
                          // with a rounded/overflow-hidden frame.
                          overflow: 'visible',
                          borderRadius: 0,
                          backgroundColor: 'transparent',
                          border: '0',
                          boxShadow: 'none',
                          padding:
                            containerStyle.padding && containerStyle.padding !== '0px'
                              ? containerStyle.padding
                              : '4px',
                        }}
                        className="flex items-center justify-center shrink-0 overflow-visible transition-transform duration-200 group-hover:scale-105"
                      >
                        <img
                          src={brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? brandConfig.logoUrl : DEFAULT_BRAND_LOGO_URL}
                          alt={brandConfig.brandName || 'SamaXon'}
                          width={boxSizePx}
                          height={boxSizePx}
                          loading="lazy"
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
                    <span className="font-display font-bold text-lg text-[#171A24] tracking-tight leading-tight">
                      {`${brandConfig.brandName || 'SamaXon'} ${brandConfig.tagline || 'Digital Solutions'}`}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#4B5565] mt-1">
                      Custom Web, App &amp; AI Automation Studio
                    </span>
                  </div>
                </Link>

                <p className="text-[13.5px] sm:text-sm text-[#4B5565] leading-relaxed max-w-sm">
                  Founder-led engineering studio in Delhi-NCR, India. We deliver working,
                  interactive prototypes in 48 hours before you commit to full-scale development.
                </p>

                {/* Honest Contact Details Card */}
                <div className="p-4 rounded-[18px] bg-white border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.04)] space-y-2 text-xs">
                  <div className="flex items-center gap-2.5 text-[#171A24] font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.85} />
                    <span>Delhi-NCR, India</span>
                  </div>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="flex items-center gap-2.5 text-[#5B6475] hover:text-[#5146D6] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.85} />
                    <span className="truncate">{settings.contactEmail}</span>
                  </a>
                  <a
                    href={`tel:${settings.phoneWhatsapp.replace(/[^0-9+]/g, '')}`}
                    className="flex items-center gap-2.5 text-[#5B6475] hover:text-[#171A24] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.85} />
                    <span className="whitespace-nowrap">{settings.phoneWhatsapp.replace(/\s+/g, ' ').trim()}</span>
                  </a>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-2.5 flex-wrap" id="footer-social-panel">
                <a
                  href={settings.linkedinLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-full bg-white border border-slate-900/[0.07] hover:border-[#5146D6]/40 text-[#5B6475] hover:text-[#5146D6] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 flex items-center justify-center cursor-pointer hover:-translate-y-0.5 shrink-0"
                  aria-label="Samar on LinkedIn"
                >
                  <Linkedin className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <a
                  href={settings.instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-full bg-white border border-slate-900/[0.07] hover:border-[#5146D6]/40 text-[#5B6475] hover:text-[#5146D6] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 flex items-center justify-center cursor-pointer hover:-translate-y-0.5 shrink-0"
                  aria-label="SamaXon on Instagram"
                >
                  <Instagram className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <a
                  href={settings.telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-full bg-white border border-slate-900/[0.07] hover:border-[#5146D6]/40 text-[#5B6475] hover:text-[#5146D6] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 flex items-center justify-center cursor-pointer hover:-translate-y-0.5 shrink-0"
                  aria-label="Telegram"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <a
                  href={whatsappInquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-full bg-white border border-slate-900/[0.07] hover:border-emerald-500/40 text-[#5B6475] hover:text-emerald-600 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 flex items-center justify-center cursor-pointer hover:-translate-y-0.5 shrink-0"
                  aria-label="WhatsApp"
                >
                  <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>

            {/* Column 2 (2.5 cols): Services & Capabilities */}
            <div className="lg:col-span-3 flex flex-col gap-4 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-[#171A24]">
                Services & Builds
              </span>
              <div className="flex flex-col gap-2">
                <Link
                  to="/services#custom-websites"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Monitor className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Custom Websites</span>
                </Link>
                <Link
                  to="/services#web-mobile-apps"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Web &amp; Mobile Apps</span>
                </Link>
                <Link
                  to="/services#ai-automation"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Cpu className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>AI &amp; Workflow Automation</span>
                </Link>
                <Link
                  to="/services#bots-chatbots"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Bot className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>WhatsApp, Chatbots &amp; Telegram</span>
                </Link>
                <Link
                  to="/services#seo"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>SEO &amp; Search Visibility</span>
                </Link>
                <Link
                  to="/services#booking-systems"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Booking Systems</span>
                </Link>
                <Link
                  to="/services#gbp-setup"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Google Business Profile Setup</span>
                </Link>
                <Link
                  to="/services#gbp-audit"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Radar className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Google Business Profile Audit</span>
                </Link>
                <Link
                  to="/services#website-audit"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Website Audit</span>
                </Link>
                <Link
                  to="/services#graphic-design"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Palette className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Graphic Design</span>
                </Link>
                <Link
                  to="/services#digital-solutions"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-2"
                >
                  <Layers className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>Complete Digital Solutions</span>
                </Link>
                <Link
                  to="/projects"
                  className="text-xs font-semibold text-[#171A24] hover:text-[#5146D6] transition-colors pt-1"
                >
                  Selected Work &amp; Case Studies →
                </Link>
                <Link
                  to="/pricing"
                  className="text-xs font-semibold text-[#171A24] hover:text-[#5146D6] transition-colors"
                >
                  Transparent INR Pricing →
                </Link>
              </div>
            </div>

            {/* Column 3 (2.5 cols): Free Tools, Audit Suite & Programs */}
            <div className="lg:col-span-2 flex flex-col gap-4 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-[#171A24]">
                Ecosystem
              </span>
              <div className="flex flex-col gap-2.5">
                <Link
                  to="/tools"
                  className="text-[13px] font-semibold text-[#171A24] hover:text-[#5146D6] transition-colors flex items-center gap-1.5 min-h-[36px] whitespace-nowrap"
                >
                  <Wrench className="w-3.5 h-3.5 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                  <span>{`All ${totalToolsCount} Tools`}</span>
                  <span className="text-[11px] font-semibold text-[#5146D6] bg-[#5146D6]/10 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">Free</span>
                </Link>
                <Link
                  to="/tools/analyzer"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Search className="w-3.5 h-3.5 text-[#5298FA] shrink-0" strokeWidth={1.75} />
                  <span>Website Analyzer</span>
                </Link>
                <Link
                  to="/partner"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5 text-[#10B981] shrink-0" strokeWidth={1.75} />
                  <span>Partner Program</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[11px] rounded-full font-semibold whitespace-nowrap shrink-0">
                    15–20%
                  </span>
                </Link>
                <Link
                  to="/careers"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-1.5"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#5B6475]" strokeWidth={1.75} />
                  <span>Careers & Talent</span>
                </Link>
                <Link
                  to="/control"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5 text-[#5B6475]" strokeWidth={1.75} />
                  <span>Client Control Preview</span>
                </Link>
                <Link
                  to="/guides"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#5B6475]" strokeWidth={1.75} />
                  <span>Buyer&apos;s Guides</span>
                </Link>
                <Link
                  to="/about"
                  className="text-xs text-[#5B6475] hover:text-[#5146D6] transition-colors"
                >
                  About SamaXon
                </Link>
              </div>
            </div>

            {/* Column 4 (3 cols): 48h Prototype CTA Card */}
            <div className="lg:col-span-3 flex flex-col justify-between">
              <div className="p-6 rounded-[20px] bg-white border border-slate-900/[0.06] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05),inset_0_1px_0_0_rgba(255,255,255,1)] text-left space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9ECF1] text-[#171A24] text-[11px] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <span>48-Hour Prototype Sprint</span>
                </div>

                <h4 className="font-display text-base font-bold text-[#171A24] leading-snug">
                  See a working interactive demo before you commit.
                </h4>

                <p className="text-xs text-[#5B6475] leading-relaxed">
                  Share your project brief today and review a clickable UI & architecture prototype
                  within 48 hours.
                </p>

                <Link
                  to="/contact"
                  className="w-full py-3 px-5 bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white font-semibold text-xs rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)]"
                >
                  <span>Get 48h Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </Link>

                <a
                  href={whatsappInquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#171A24] font-semibold text-xs rounded-full border border-slate-900/[0.06] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Chat on WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5B6475]" strokeWidth={1.85} />
                </a>

                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={triggerInstall}
                    className="w-full py-2.5 px-4 soft-pill text-[#5146D6] font-semibold text-xs rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.9} />
                    <span>Install App (PWA)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Legal & Copyright Bar */}
          <div className="mt-10 pt-6 border-t border-slate-900/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#4B5565]">
            <p className="text-[13px] text-center sm:text-left font-medium text-[#4B5565]">
              {`© ${new Date().getFullYear()} ${SITE_CONFIG.name} • Delhi-NCR, India. All rights reserved.`}
            </p>

            <div className="flex items-center gap-5 flex-wrap justify-center">
              {isInstallable && !isInstalled && (
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="hover:text-[#5146D6] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.85} />
                  <span>Install App</span>
                </button>
              )}
              <Link
                to="/privacy"
                className="hover:text-[#171A24] text-xs flex items-center gap-1.5 transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
                <span>Privacy Policy</span>
              </Link>
              <Link
                to="/terms"
                className="hover:text-[#171A24] text-xs flex items-center gap-1.5 transition-colors"
              >
                <Scale className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
                <span>Terms of Service</span>
              </Link>
              <Link
                to="/refund-policy"
                className="hover:text-[#171A24] text-xs flex items-center gap-1.5 transition-colors"
              >
                <Scale className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
                <span>Refund Policy</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
