import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Website Designer for Hotels Delhi | Hospitality Web Design Delhi NCR",
  "description": "Bespoke hotel website developer in Delhi and Noida. Luxury boutique hotel portals with real-time room availability, GST-compliant invoice generators, and hospitality SEO.",
  "alternates": {
    "canonical": "https://samaxon.site/website-design-for-hotels-delhi"
  }
};

export default function Page() {
  return <SEOPage niche="hotel_delhi" />;
}
