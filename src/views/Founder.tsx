'use client';

import React, { useState, useEffect } from 'react';
import { Award, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { DEFAULT_FOUNDER } from '../utils/defaultData';
import { FounderDetails } from '../types';
import { useNavigate } from 'react-router-dom';

export default function Founder() {
  const navigate = useNavigate();
  const [founder, setFounder] = useState<FounderDetails>(DEFAULT_FOUNDER);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('samaxon_founder_details');
      if (stored) {
        setFounder(JSON.parse(stored));
      }
    } catch {
      // keep default
    }
  }, []);

  return (
    <div
      className="pb-20 min-h-screen text-[#171A24] bg-[#EEF0F4] text-left overflow-x-clip"
      id="founder-viewport"
    >
      <SEO
        title={`${founder.name} — ${founder.designation} | SamaXon Digital Solutions`}
        description={founder.bio}
        canonicalPath="/founder"
      />

      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-3">
        <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
          Founder &amp; Principal Architect
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold text-white">
          Direct engineering leadership. Zero middlemen.
        </h1>
        <p className="text-[15.5px] text-[#C7D7FF] max-w-2xl leading-relaxed">
          Meet the technical architect behind SamaXon&rsquo;s 48-hour live demo workflow and hand-coded web, app, and automation systems.
        </p>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 space-y-10">

        {/* Founder Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Portrait & Track Record */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bento-surface p-4 space-y-4">
              <div className="relative overflow-visible rounded-none bg-[#E9ECF1]">
                <img
                  src={founder.photoUrl}
                  alt={founder.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-[380px] object-contain object-center rounded-none overflow-visible p-5 sm:p-6"
                />
              </div>
              <div className="soft-card p-5 space-y-1">
                <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#5146D6] block">
                  Principal Systems Architect
                </span>
                <h2 className="text-xl font-bold text-[#171A24]">{founder.name}</h2>
                <p className="text-[13.5px] text-[#5B6475]">{founder.designation}</p>
              </div>
            </div>

            <div className="bento-surface p-6 space-y-4">
              <h3 className="text-base font-bold text-[#171A24] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#5146D6]" strokeWidth={2} />
                <span>Core Focus &amp; Track Record</span>
              </h3>
              <div className="space-y-2.5">
                {founder.experience.map((exp, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start text-[13.5px] text-[#5B6475]">
                    <span className="w-2 h-2 mt-1.5 rounded-full bg-[#5146D6] shrink-0" />
                    <span>{exp}</span>
                  </div>
                ))}
              </div>

              {founder.socialLinks?.email && (
                <div className="pt-4 border-t border-slate-900/[0.06] flex items-center justify-between text-[13px]">
                  <span className="text-[#5B6475]">Direct Email:</span>
                  <a
                    href={`mailto:${founder.socialLinks.email}`}
                    className="font-mono font-semibold text-[#5146D6] hover:underline"
                  >
                    {founder.socialLinks.email}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Story, Mission, Vision */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bento-surface p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#5146D6]" />
                <h2 className="text-2xl font-bold text-[#171A24]">The SamaXon Approach</h2>
              </div>

              <div className="soft-card p-5 text-[15px] font-medium text-[#171A24] leading-relaxed">
                {founder.bio}
              </div>

              <div className="text-[14.5px] text-[#5B6475] leading-relaxed space-y-4">
                {founder.story.split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="soft-card p-6 space-y-2">
                <span className="section-eyebrow block">Core Mission</span>
                <h3 className="text-base font-bold text-[#171A24]">Speed &amp; Clarity</h3>
                <p className="text-[13.5px] text-[#5B6475] leading-relaxed">{founder.mission}</p>
              </div>

              <div className="soft-card p-6 space-y-2">
                <span className="section-eyebrow block">Core Vision</span>
                <h3 className="text-base font-bold text-[#171A24]">100% Client Ownership</h3>
                <p className="text-[13.5px] text-[#5B6475] leading-relaxed">{founder.vision}</p>
              </div>
            </div>

            <div className="soft-pill-indigo rounded-[24px] p-6 sm:p-8 space-y-3">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white/80 block">
                Personal Commitment
              </span>
              <h3 className="text-lg font-bold text-white">A Note from {founder.name}</h3>
              <p className="text-[14.5px] text-white/90 leading-relaxed italic">
                &ldquo;{founder.message}&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  navigate('/contact');
                  window.scrollTo(0, 0);
                }}
                className="soft-cta-dark px-7 py-3.5 text-[14px] cursor-pointer"
              >
                <span>Request a 48-Hour Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate('/team');
                  window.scrollTo(0, 0);
                }}
                className="soft-pill px-6 py-3.5 text-[14px] cursor-pointer"
              >
                <span>Meet the Engineering Team</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
