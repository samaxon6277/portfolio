import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "School Website Design & Educational Portal Development | SamaXon",
  "description": "Custom school website design and educational institution portal development company. Modern K-12 school websites, academic calendars, fee calculators, and online admission inquiry portals.",
  "alternates": {
    "canonical": "https://samaxon.site/school-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="school" />;
}
