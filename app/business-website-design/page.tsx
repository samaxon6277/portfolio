import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Corporate Website Design & Business Web Development | SamaXon",
  "description": "Bespoke corporate website design company and business web development agency. High-performance enterprise portals, consultation schedulers, and inbound B2B lead capture systems.",
  "alternates": {
    "canonical": "https://samaxon.site/business-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="business" />;
}
