'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { DEFAULT_CASE_STUDIES } from '../utils/defaultData';
import { CaseStudy } from '../types';
import { useNavigate } from 'react-router-dom';

export default function CaseStudies() {
  const navigate = useNavigate();
  const [studies, setStudies] = useState<CaseStudy[]>(DEFAULT_CASE_STUDIES);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('samaxon_case_studies');
      if (stored) {
        setStudies(JSON.parse(stored));
      } else {
        localStorage.setItem('samaxon_case_studies', JSON.stringify(DEFAULT_CASE_STUDIES));
      }
    } catch {
      // keep defaults
    }
  }, []);

  return (
    <div
      className="pb-20 min-h-screen text-[#171A24] bg-[#EEF0F4] text-left overflow-x-clip"
      id="casestudies-viewport"
    >
      <SEO
        title="Client Case Studies & Architecture Breakdowns | SamaXon Digital Solutions"
        description="Explore how SamaXon Digital Solutions engineers custom web platforms, direct booking systems, and business automations."
        canonicalPath="/case-studies"
      />

      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.10] border border-white/[0.16] px-3.5 py-1.5 text-[12px] font-semibold text-[#D6E3FF]">
          <TrendingUp className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
          <span>Architecture Case Studies</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-white">
          Real architectures &amp; measurable outcomes.
        </h1>
        <p className="text-[15.5px] text-[#C7D7FF] max-w-2xl leading-relaxed">
          Compare before-and-after workflows, page speed improvements, and direct conversion results from our custom builds.
        </p>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 space-y-10">

        {/* Case Studies Display Stack */}
        <div className="space-y-8">
          {studies.map((study) => (
            <div
              key={study.id}
              className="bento-surface p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Image Column */}
              <div className="lg:col-span-5 relative overflow-hidden rounded-[20px] bg-[#E9ECF1] h-[300px] sm:h-[360px]">
                <img
                  src={study.screenshotUrl}
                  alt={study.clientName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute top-4 left-4">
                  <span className="soft-pill px-3.5 py-1 text-[11.5px] font-semibold text-[#171A24]">
                    {study.industry}
                  </span>
                </div>
              </div>

              {/* Content Column */}
              <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div>
                    <span className="section-eyebrow block">Implementation Breakdown</span>
                    <h2 className="text-2xl font-bold text-[#171A24] mt-0.5">
                      {study.clientName}
                    </h2>
                  </div>

                  {/* Before / After Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="soft-card p-4 space-y-1">
                      <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">
                        Before Implementation
                      </span>
                      <p className="text-[13px] text-[#5B6475] leading-relaxed">
                        {study.beforeState}
                      </p>
                    </div>

                    <div className="soft-card p-4 space-y-1">
                      <span className="text-[11px] font-bold text-[#10B981] uppercase tracking-wider block">
                        After SamaXon Build
                      </span>
                      <p className="text-[13px] text-[#171A24] leading-relaxed">
                        {study.afterState}
                      </p>
                    </div>
                  </div>

                  {/* Key Outcomes */}
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C96A8]">
                      Key Outcomes
                    </h3>
                    <div className="space-y-1.5">
                      {study.results.map((res, ri) => (
                        <div
                          key={ri}
                          className="flex gap-2.5 items-start text-[13.5px] text-[#171A24] font-medium"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                            strokeWidth={2}
                          />
                          <span>{res}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Testimonial & CTA */}
                <div className="pt-4 border-t border-slate-900/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-md">
                    <p className="text-[13px] text-[#5B6475] italic leading-relaxed">
                      &ldquo;{study.testimonial.quote}&rdquo;
                    </p>
                    <div className="text-[12px] font-semibold text-[#171A24]">
                      {study.testimonial.author} &middot;{' '}
                      <span className="text-[#5B6475] font-normal">{study.testimonial.role}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/case-study/${study.id}`);
                      window.scrollTo(0, 0);
                    }}
                    className="soft-cta-dark px-5 py-2.5 text-[13px] shrink-0 self-start sm:self-center cursor-pointer"
                  >
                    <span>Read Full Study</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="bento-surface p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171A24]">
              Want similar results for your business?
            </h2>
            <p className="text-[14.5px] text-[#5B6475]">
              Request a clickable 48-hour live demo tailored to your workflow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigate('/contact');
              window.scrollTo(0, 0);
            }}
            className="soft-cta-indigo px-6 py-3.5 text-[14px] shrink-0 self-start sm:self-center cursor-pointer"
          >
            <span>Request Your 48-Hour Demo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
