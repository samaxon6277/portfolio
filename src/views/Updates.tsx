'use client';

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Search,
  Sparkles,
} from 'lucide-react';
import { WebsiteUpdateLog } from '../types';
import {
  getSiteUpdates,
  formatTimeAgo,
  SITE_UPDATES_EVENT,
} from '../utils/siteUpdatesManager';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';

export default function Updates() {
  const [updates, setUpdates] = useState<WebsiteUpdateLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const load = () => {
      const all = getSiteUpdates();
      setUpdates(all.filter((u) => u.status !== 'draft'));
    };
    load();

    window.addEventListener(SITE_UPDATES_EVENT, load);
    return () => {
      window.removeEventListener(SITE_UPDATES_EVENT, load);
    };
  }, []);

  const latestUpdate = updates[0];

  const filteredUpdates = updates.filter((item) => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.version.toLowerCase().includes(query) ||
      item.displayDate.toLowerCase().includes(query) ||
      item.displayDay.toLowerCase().includes(query) ||
      item.changes.some((c) => c.toLowerCase().includes(query));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#171A24] pb-8 sm:pb-10 text-left overflow-x-clip">
      <SEO
        title="Platform Changelog & Release Notes | SamaXon Digital Solutions"
        description="Track platform updates, UI/UX improvements, and tool releases on SamaXon Digital Solutions."
        canonicalPath="/updates"
      />

      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.10] border border-white/[0.16] px-3.5 py-1.5 text-[12px] font-semibold text-[#D6E3FF]">
          <Sparkles className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
          <span>Platform Changelog &amp; Release Notes</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-white">
          What&rsquo;s new on SamaXon.
        </h1>

        <p className="text-[15.5px] text-[#C7D7FF] max-w-2xl leading-relaxed">
          Transparent release notes documenting new free browser tools, UI/UX refinements, and performance improvements across the platform.
        </p>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 space-y-10">

        {/* 2. Latest Release Spotlight */}
        {latestUpdate && (
          <div className="bento-surface p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="soft-pill-indigo px-3.5 py-1 rounded-full text-xs font-bold">
                  {latestUpdate.version}
                </span>
                <span className="soft-pill-inset px-3 py-1 text-xs font-semibold text-[#171A24]">
                  {latestUpdate.category}
                </span>
                <span className="soft-pill px-3 py-1 text-xs font-semibold text-[#10B981]">
                  • Latest Release ({formatTimeAgo(latestUpdate.timestamp)})
                </span>
              </div>
              <span className="text-xs font-semibold text-[#8C96A8]">
                {latestUpdate.displayDate} &middot; {latestUpdate.displayDay}
              </span>
            </div>

            <div className="space-y-2 max-w-3xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24]">
                {latestUpdate.title}
              </h2>
              <p className="text-[15px] text-[#5B6475] leading-relaxed">
                {latestUpdate.summary}
              </p>
            </div>

            <div className="soft-card p-5 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8C96A8] block">
                Highlights in This Release
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {latestUpdate.changes.map((change, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-[13.5px] text-[#171A24]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                      strokeWidth={2}
                    />
                    <span>{change}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. Search & Category Filter */}
        <div className="space-y-6">
          <div className="bento-surface p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C96A8]" />
              <input
                type="text"
                placeholder="Search releases by title, version, or feature..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="soft-input pl-10"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {[
                { id: 'all', label: 'All Releases' },
                { id: 'Feature Release', label: 'Features' },
                { id: 'Core Architecture', label: 'Architecture' },
                { id: 'UI/UX Upgrade', label: 'UI/UX' },
                { id: 'Performance & Speed', label: 'Performance' },
              ].map((c) => {
                const active = selectedCategory === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-3.5 py-2 rounded-full text-[12px] font-semibold whitespace-nowrap transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer ${
                      active
                        ? 'soft-inset-active text-[#171A24]'
                        : 'soft-pill text-[#5B6475]'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Release List */}
          <div className="space-y-4">
            {filteredUpdates.map((item) => {
              const timeAgo = formatTimeAgo(item.timestamp);
              return (
                <div key={item.id} className="soft-card p-6 sm:p-7 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-900/[0.06]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="soft-pill-indigo px-3 py-1 rounded-full text-xs font-bold">
                        {item.version}
                      </span>
                      <span className="soft-pill-inset px-3 py-1 text-xs font-semibold text-[#5B6475]">
                        {item.category}
                      </span>
                      <span className="text-xs text-[#8C96A8] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{timeAgo}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#5B6475]">
                      <Calendar className="w-3.5 h-3.5 text-[#5146D6]" />
                      <span className="font-semibold text-[#171A24]">{item.displayDate}</span>
                      <span>&middot;</span>
                      <span>{item.displayDay}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#171A24]">{item.title}</h3>
                    {item.summary && (
                      <p className="text-[14px] text-[#5B6475] leading-relaxed">
                        {item.summary}
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.05] space-y-2">
                    <ul className="space-y-1.5">
                      {item.changes.map((change, cIdx) => (
                        <li
                          key={cIdx}
                          className="flex items-start gap-2.5 text-[13px] text-[#171A24]"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#5146D6] shrink-0 mt-0.5"
                            strokeWidth={2}
                          />
                          <span>{change}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Bottom CTA */}
        <div className="bento-surface p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171A24]">
              Ready to upgrade your own digital product?
            </h2>
            <p className="text-[14.5px] text-[#5B6475]">
              Request a clickable 48-hour live demo tailored to your business.
            </p>
          </div>
          <Link
            to="/contact"
            className="soft-cta-dark px-6 py-3.5 text-[14px] shrink-0 self-start sm:self-center"
          >
            <span>Start 48-Hour Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
