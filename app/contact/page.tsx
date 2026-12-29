import { Suspense } from 'react';
import Contact from '../../src/views/Contact';
import { pageMetadata } from '../_lib/page-metadata';
import SsrHeroFallback from '../_lib/SsrHeroFallback';

export const metadata = pageMetadata({
  title: "Contact & Request 48h Live Demo | SamaXon Digital Solutions",
  description: "Start a short project brief or message SamaXon directly on WhatsApp (+91 80768 74034). Founder-led digital engineering in Delhi-NCR, India.",
  path: "/contact",
});

// The view reads useSearchParams(), which bails the whole route out to
// client-side rendering; the Suspense fallback keeps the real H1/intro in
// the server-rendered HTML (also covers /start-project -> /contact).
export default function Page() {
  return (
    <Suspense
      fallback={
        <SsrHeroFallback
          eyebrow='Start a Brief'
          heading='Request your free 48-hour live demo.'
          intro='Tell us a little about what you are building. No pushy sales calls — we review your brief and respond directly with next steps.'
        />
      }
    >
      <Contact />
    </Suspense>
  );
}
