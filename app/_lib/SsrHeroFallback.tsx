/**
 * Server-rendered hero used as the Suspense fallback for views that call
 * useSearchParams() (Contact, Guides, AuditFixRequest). Without a boundary
 * those routes bail out to client-side rendering and ship empty SSR HTML
 * (no H1/content for crawlers or first paint). The fallback carries the
 * real eyebrow/H1/intro copy from the view, in the same dark-hero styling,
 * and is swapped for the interactive view on hydration.
 */
export default function SsrHeroFallback({
  eyebrow,
  heading,
  intro,
  children,
}: {
  eyebrow: string;
  heading: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#161922] pb-12 overflow-x-clip">
      <section
        data-dark-hero="true"
        className="sx-dark-hero-surface relative w-full max-w-full min-w-0 overflow-hidden text-white text-left pt-24 sm:pt-28 pb-10 sm:pb-14"
      >
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="space-y-3 max-w-3xl">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9EC1FF] block leading-[1.4]">
              {eyebrow}
            </span>
            <h1 className="text-[32px] sm:text-[44px] font-bold text-white leading-[1.15]">{heading}</h1>
            <p className="text-[15.5px] sm:text-[16.5px] text-[#C7D7FF] leading-relaxed max-w-2xl">{intro}</p>
          </div>
        </div>
      </section>
      {children}
    </div>
  );
}
