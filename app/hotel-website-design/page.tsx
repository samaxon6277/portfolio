import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Hotel Website Design & Direct Booking Engines | SamaXon",
  "description": "Bespoke hotel website design company and hospitality web developer. Fast-loading boutique hotel websites with room matrices, direct booking engines, and local SEO.",
  "alternates": {
    "canonical": "https://samaxon.site/hotel-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="hotel" />;
}
