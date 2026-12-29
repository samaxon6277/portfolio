import { Suspense } from 'react';
import Guides from '../../src/views/Guides';
import { pageMetadata } from '../_lib/page-metadata';
import SsrHeroFallback from '../_lib/SsrHeroFallback';

export const metadata = pageMetadata({
  title: "Website Cost, Contract & Tech Guides | SamaXon Digital Solutions",
  description: "Plain-language guides on website design and development costs in India, contract checklists, and tech stack comparisons.",
  path: "/guides",
});

// The view reads useSearchParams(), which bails the whole route out to
// client-side rendering; the Suspense fallback keeps the real H1/intro in
// the server-rendered HTML (also covers /start-project -> /contact).
export default function Page() {
  return (
    <Suspense
      fallback={
        <SsrHeroFallback
          eyebrow="Buyer's Guides & Cost Clarity"
          heading='Clarity before you invest. Zero fine print.'
          intro='Practical Indian market pricing ranges, contract clauses to verify, and honest stack comparisons so you can evaluate any web or app proposal with confidence.'
        />
      }
    >
      <Guides />
    </Suspense>
  );
}
