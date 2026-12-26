import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown, Sparkles } from 'lucide-react';
import { getToolSeoContent } from '../../data/toolsSeoContent';
import { CATALOG_TOOLS } from '../../data/toolsCatalog';
import { getToolsConfig, getVisibleToolIds } from '../../utils/toolsConfig';

interface ToolSeoContentProps {
  toolId: string;
}

export default function ToolSeoContent({ toolId }: ToolSeoContentProps) {
  const content = getToolSeoContent(toolId);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  if (!content) return null;

  const visibleIds = getVisibleToolIds(getToolsConfig());
  const relatedTools = content.relatedToolIds
    .filter((id) => visibleIds.has(id))
    .map((id) => CATALOG_TOOLS[id])
    .filter(Boolean)
    .slice(0, 4);

  return (
    <section
      aria-label={`About ${content.name}`}
      className="mt-12 space-y-8 border-t border-slate-200/80 pt-10 text-left"
    >
      {/* What is this tool? + Why use SamaXon's free tool? */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-7 soft-card-elevated p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171A24] tracking-tight">
            What is this tool?
          </h2>
          <p className="text-sm sm:text-[15px] text-[#5B6475] leading-relaxed">
            {content.whatIsTool}
          </p>
        </article>

        <article className="lg:col-span-5 soft-card-elevated p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171A24] tracking-tight">
            Why use SamaXon&apos;s free tool?
          </h2>
          <ul className="space-y-2.5 text-sm text-[#5B6475]">
            {content.whyUsePoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#6355E8] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* How to use it */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171A24] tracking-tight">
          How to use it
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {content.howToSteps.map((step, idx) => (
            <li
              key={idx}
              className="p-4 rounded-2xl bg-white border border-slate-200/70 space-y-2"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#6355E8]/10 text-[#6355E8] text-xs font-mono font-bold">
                {idx + 1}
              </span>
              <h3 className="font-display text-sm font-bold text-[#171A24] leading-snug">
                {step.name}
              </h3>
              <p className="text-xs text-[#5B6475] leading-relaxed">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* FAQ Section */}
      <div className="soft-card-elevated p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171A24] tracking-tight">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200/70">
          {content.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="font-display text-sm sm:text-[15px] font-bold text-[#171A24] group-hover:text-[#6355E8] transition-colors">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8C95A6] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#6355E8]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pt-2.5 text-sm text-[#5B6475] leading-relaxed max-w-4xl">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Internal Links: Related Tools + Services & Pricing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 soft-card-elevated p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#171A24]">
              Related free tools
            </h2>
            <Link
              to="/tools"
              className="text-xs font-bold text-[#6355E8] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse all free tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedTools.map((tool) => (
              <Link
                key={tool.id}
                to={tool.route}
                className="group p-4 rounded-2xl bg-[#F6F7FA] hover:bg-white border border-slate-200/70 hover:border-[#6355E8]/35 transition-all flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <span className="font-display text-sm font-bold text-[#171A24] group-hover:text-[#6355E8] transition-colors block truncate">
                    {tool.shortName || tool.name}
                  </span>
                  <span className="text-xs text-[#5B6475] line-clamp-2 leading-relaxed">
                    {tool.description}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8C95A6] group-hover:text-[#6355E8] shrink-0 mt-1 transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 soft-bento-card p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#6355E8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Need custom help?</span>
            </span>
            <h2 className="font-display text-lg font-bold text-[#171A24] leading-snug">
              Want a faster, higher-converting website?
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6475] leading-relaxed">
              Explore our custom web engineering services and transparent pricing built for growing businesses.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/services"
              className="soft-pill-primary px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>View Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/pricing"
              className="soft-pill-secondary px-4 py-2.5 text-xs font-bold text-[#171A24]"
            >
              See Pricing
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
