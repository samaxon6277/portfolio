'use client';

import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { EDGE_BULLETS } from '../data';

interface SamaXonEdgeProps {
  setCurrentPage?: (page: string) => void;
}

export default function SamaXonEdge({ setCurrentPage }: SamaXonEdgeProps) {
  const navigate = useNavigate();
  const handleInquire = () => {
    navigate('/contact');
    window.scrollTo({ top: 0, behavior: 'instant' as any });
  };

  return (
    <div className="min-h-screen pb-8 sm:pb-10 overflow-x-clip" style={{ background: 'var(--shade)', color: 'var(--fg)' }} id="samaxon-edge-page">
      <SEO 
        title="The SamaXon Edge - Demo-First & 48H Process"
        description="We do not sell promises. We show direction. Read about our elite demo-first model, senior developer execution, and the 48-Hour Promise."
        canonicalPath="/edge"
      />

      <PageHeroBanner maxWidthClass="max-w-7xl" innerClassName="space-y-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF]">
          STUDIO ADVANTAGE &middot; DEMO-FIRST PROTOCOL
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold text-white leading-[1.12] max-w-4xl">
          We do not sell promises. We show direction.
        </h1>
        <p className="text-[15.5px] sm:text-[17px] text-[#C7D7FF] max-w-2xl leading-relaxed">
          SamaXon’s demo-first model is engineered for founders and operators who expect tangible proof of speed, visual discipline, and technical execution before commitment.
        </p>
      </PageHeroBanner>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">

        {/* --- MAIN VALUE PROPOSITION WINGS --- */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20" id="edge-pillars">
          
          {/* Key Differentiators Stack */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <h2 className="card-h3 text-2xl">
              Core Differentiators
            </h2>
            
            <div className="space-y-4">
              {EDGE_BULLETS.map((bullet, idx) => (
                <div 
                  key={idx}
                  className="editorial-card p-6"
                >
                  <span className="section-eyebrow block mb-1">0{idx + 1} / ADVANTAGE</span>
                  <h3 className="card-h3 mb-2">
                    {bullet.title}
                  </h3>
                  <p className="body-copy">
                    {bullet.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Comparative Matrix */}
          <div className="lg:col-span-5 editorial-card p-8 text-left space-y-6 sticky top-24">
            <div>
              <span className="section-eyebrow block mb-1">COMPARATIVEBENCHMARK</span>
              <h3 className="card-h3 text-xl">Traditional Agencies vs. SamaXon</h3>
            </div>

            <div className="space-y-5 pt-4 hairline-t text-left">
              <div className="pb-4 hairline-b">
                <span className="section-eyebrow block mb-2">VISUAL LANGUAGE</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[12px] block mb-1" style={{ color: 'var(--fg-faint)' }}>Others</span>
                    <p className="text-[13px]" style={{ color: 'var(--fg-soft)' }}>Generic theme builders, cluttered widgets, heavy templates.</p>
                  </div>
                  <div>
                    <span className="text-[12px] block mb-1" style={{ color: 'var(--fg)', fontWeight: 500 }}>SamaXon</span>
                    <p className="text-[13px]" style={{ color: 'var(--fg)' }}>Bespoke editorial systems, hairline grids, quiet precision.</p>
                  </div>
                </div>
              </div>

              <div className="pb-4 hairline-b">
                <span className="section-eyebrow block mb-2">TIMELINE COMMITMENTS</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[12px] block mb-1" style={{ color: 'var(--fg-faint)' }}>Others</span>
                    <p className="text-[13px]" style={{ color: 'var(--fg-soft)' }}>3 to 6 weeks of slide decks and delayed milestones.</p>
                  </div>
                  <div>
                    <span className="text-[12px] block mb-1" style={{ color: 'var(--fg)', fontWeight: 500 }}>SamaXon</span>
                    <p className="text-[13px]" style={{ color: 'var(--fg)' }}>Live interactive staging link delivered within 48 hours.</p>
                  </div>
                </div>
              </div>

              <div className="pb-2">
                <span className="section-eyebrow block mb-2">CLIENT HANDOVER</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[12px] block mb-1" style={{ color: 'var(--fg-faint)' }}>Others</span>
                    <p className="text-[13px]" style={{ color: 'var(--fg-soft)' }}>Locked systems requiring developer retainers for basic copy edits.</p>
                  </div>
                  <div>
                    <span className="text-[12px] block mb-1" style={{ color: 'var(--fg)', fontWeight: 500 }}>SamaXon</span>
                    <p className="text-[13px]" style={{ color: 'var(--fg)' }}>Unrestricted source ownership with autonomous Client OS controls.</p>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={handleInquire}
              className="pill w-full justify-center flex items-center gap-2 cursor-pointer"
            >
              <span>Start Build (SamaXon Way)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* --- DEMO EXPLANATION DEEP BLOCK --- */}
        <section className="editorial-card p-8 sm:p-12 text-left" id="edge-culture-cta">
          <div className="max-w-3xl space-y-4">
            <span className="section-eyebrow block">
              EXECUTION INTEGRITY GUIDE
            </span>
            <h3 className="section-h2">
              See before you decide.
            </h3>
            <p className="body-copy">
              Traditional digital agencies ask business owners to sign bulk retainers based on static PDFs or verbal pitches. SamaXon lets live software speak first.
            </p>
            <p className="body-copy">
              Our studio compiles the core visual and structural direction of your proposed platform within 24 to 48 hours. Once the typography, speed, and architecture align with your goals, we finalize deployment.
            </p>
            <div className="pt-3">
              <button
                onClick={handleInquire}
                className="pill flex items-center gap-2 cursor-pointer"
              >
                <span>Inquire For Staging Direction</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
