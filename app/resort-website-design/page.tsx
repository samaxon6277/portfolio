import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Resort Website Design & Booking System | SamaXon",
  "description": "Custom resort website design and web development company building immersive vacation retreat portals, luxury hotel websites, and direct reservation engines.",
  "alternates": {
    "canonical": "https://samaxon.site/resort-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="resort" />;
}
