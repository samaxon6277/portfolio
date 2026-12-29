'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Compass, MessageSquare } from 'lucide-react';
import SEO from '../components/SEO';
import { getToolsConfig, getVisibleToolsCount, fetchToolsStatusFromServer } from '../utils/toolsConfig';

export default function NotFound() {
  const [totalToolsCount, setTotalToolsCount] = useState(() => getVisibleToolsCount(getToolsConfig()));

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setTotalToolsCount(getVisibleToolsCount(list)));
    const sync = () => setTotalToolsCount(getVisibleToolsCount(getToolsConfig()));
    window.addEventListener('samaxon_tools_status_updated', sync);
    return () => window.removeEventListener('samaxon_tools_status_updated', sync);
  }, []);
  return (
    <div
      data-dark-hero="true"
      className="sx-dark-hero-surface relative w-full min-h-[100svh] overflow-hidden pt-28 pb-20 flex items-center justify-center text-white"
      id="not-found-page"
    >
      <SEO
        title="404: Page Not Found | SamaXon Digital Solutions"
        description="The requested page could not be found on SamaXon Digital Solutions."
        canonicalPath="/404"
        noindex={true}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[92%] max-w-[1040px] h-[90%] rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 38%, rgba(81, 70, 214, 0.36) 0%, rgba(47, 124, 246, 0.24) 44%, transparent 74%)',
          }}
        />
        <div className="absolute inset-0 sx-hero-grid-dark opacity-85" />
        <div className="hidden md:block absolute inset-0 sx-hero-grain opacity-[0.025]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 w-full">
        <div className="rounded-[28px] bg-white/[0.08] border border-white/[0.16] p-8 sm:p-12 text-center space-y-6 shadow-[0_24px_60px_-20px_rgba(6,19,46,0.45)]">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.12] border border-white/[0.2] px-4 py-1.5 text-[12px] font-semibold text-[#BFDBFE]">
            <span>404 &middot; Page Not Found</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-6xl sm:text-7xl font-bold text-white tracking-tight">
              404
            </h1>
            <h2 className="text-2xl font-bold text-white">
              We couldn&rsquo;t find that page.
            </h2>
            <p className="text-[15px] text-blue-100/85 max-w-md mx-auto leading-relaxed">
              The link you followed may have moved or no longer exists. Use one of the quick paths below to continue.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B1940] hover:bg-blue-50 font-semibold px-6 py-3 text-[14px] transition-colors shadow-[0_12px_28px_-10px_rgba(6,19,46,0.4)]"
              id="not-found-home-btn"
            >
              <Home className="w-4 h-4" strokeWidth={2} />
              <span>Back to Home</span>
            </Link>

            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.2] text-white font-semibold px-5 py-3 text-[14px] transition-colors"
              id="not-found-services-btn"
            >
              <Compass className="w-4 h-4 text-[#93C5FD]" strokeWidth={1.9} />
              <span>Explore Services</span>
            </Link>

            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.2] text-white font-semibold px-5 py-3 text-[14px] transition-colors"
              id="not-found-contact-btn"
            >
              <MessageSquare className="w-4 h-4 text-[#34D399]" strokeWidth={1.9} />
              <span>{totalToolsCount} Free Tools</span>
            </Link>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
