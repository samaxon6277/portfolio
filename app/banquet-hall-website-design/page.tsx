import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Banquet Hall Website Design & Booking System | SamaXon",
  "description": "Custom banquet hall website design company crafting luxury wedding venue websites, interactive slot booking calendars, plate cost calculators, and direct event inquiry systems.",
  "alternates": {
    "canonical": "https://samaxon.site/banquet-hall-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="banquet" />;
}
