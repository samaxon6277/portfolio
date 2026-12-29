'use client';

import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Target, Cpu, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { DEFAULT_COMPANY } from '../utils/defaultData';

export default function Company() {
  const renderIcon = (iconName?: string) => {
    switch (iconName?.toLowerCase()) {
      case 'shield':
        return <ShieldCheck className="w-5 h-5 text-[#5B7CFA]" strokeWidth={1.75} />;
      case 'zap':
        return <Zap className="w-5 h-5 text-[#5B7CFA]" strokeWidth={1.75} />;
      case 'target':
        return <Target className="w-5 h-5 text-[#5B7CFA]" strokeWidth={1.75} />;
      default:
        return <Cpu className="w-5 h-5 text-[#5B7CFA]" strokeWidth={1.75} />;
    }
  };

  return (
    <div className="min-h-screen text-[#161922] bg-[#EEF0F4] pb-8 sm:pb-10 text-left overflow-x-clip" id="company-viewport">
      <SEO
        title="Company Overview | SamaXon Digital Solutions"
        description="Learn about SamaXon Digital Solutions — a founder-led custom web, app, and AI automation studio in Delhi-NCR, India."
        canonicalPath="/company"
      />

      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-4">
        <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block">
          Company
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          SamaXon Digital Solutions — Delhi-NCR, India
        </h1>
        <p className="text-[15.5px] text-[#C7D7FF] leading-relaxed max-w-3xl">
          {DEFAULT_COMPANY.overview}
        </p>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-12">

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {DEFAULT_COMPANY.coreValues.map((value) => (
            <div key={value.title} className="soft-card p-6 space-y-3">
              <div className="w-10 h-10 rounded-[14px] bg-[#F6F7FA] border border-slate-900/[0.06] flex items-center justify-center">
                {renderIcon(value.iconName)}
              </div>
              <h2 className="text-[17px] font-semibold text-[#161922]">{value.title}</h2>
              <p className="text-[14px] text-[#5A6475] leading-relaxed">{value.description}</p>
            </div>
          ))}
        </section>

        <section className="soft-card p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#161922]">Want to work directly with our studio?</h2>
            <p className="text-sm text-[#5A6475]">Request a 48-hour live demo tailored to your business.</p>
          </div>
          <Link to="/contact" className="soft-cta-dark px-6 py-3 text-[14px] shrink-0 self-start sm:self-center">
            <span>Start a Brief</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </section>
      </div>
    </div>
  );
}
