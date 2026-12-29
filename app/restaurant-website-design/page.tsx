import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Restaurant Website Design & Online Menu Systems | SamaXon",
  "description": "Custom restaurant website design company and culinary web developer. Interactive menus, online reservation calendars, corporate catering calculators, and direct order workflows.",
  "alternates": {
    "canonical": "https://samaxon.site/restaurant-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="restaurant" />;
}
