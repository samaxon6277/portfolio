'use client';

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { WebsiteUpdateLog } from '../types';
import { getSiteUpdates, formatTimeAgo, SITE_UPDATES_EVENT } from '../utils/siteUpdatesManager';

export default function LiveUpdateSection() {
  const [updates, setUpdates] = useState<WebsiteUpdateLog[]>([]);

  useEffect(() => {
    const load = () => {
      const all = getSiteUpdates();
      setUpdates(all.filter(u => u.status !== 'draft'));
    };
    load();

    window.addEventListener(SITE_UPDATES_EVENT, load);
    return () => window.removeEventListener(SITE_UPDATES_EVENT, load);
  }, []);

  const latestUpdate = updates[0];
  if (!latestUpdate) return null;

  return (
    <section className="py-20 md:py-28 bg-[#f2f0ec] hairline-t" id="website-live-updates-section">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="section-eyebrow">Release Log &middot; {latestUpdate.version}</p>
            <h2 className="section-h2">
              Recent platform upgrades.
            </h2>
          </div>

          <Link to="/updates" className="pill-outline self-start md:self-auto">
            View full changelog
          </Link>
        </div>

        <div className="editorial-card p-8 sm:p-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 hairline-b text-[13px] text-[rgba(13,12,11,0.64)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#0d0c0b] font-medium">{latestUpdate.version}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{latestUpdate.category}</span>
              <span aria-hidden="true">&middot;</span>
              <span>Updated {formatTimeAgo(latestUpdate.timestamp)}</span>
            </div>
            <div>
              {latestUpdate.displayDate} &middot; {latestUpdate.displayTime.split('(')[0].trim()}
            </div>
          </div>

          <div className="space-y-3 max-w-3xl">
            <h3 className="card-h3">{latestUpdate.title}</h3>
            <p className="body-copy">{latestUpdate.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 hairline-t">
            {latestUpdate.changes.map((change, idx) => (
              <div key={idx} className="flex items-start gap-3 text-[15px] text-[rgba(13,12,11,0.64)]">
                <span className="text-[#0d0c0b] font-medium">0{idx + 1}.</span>
                <span>{change}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
