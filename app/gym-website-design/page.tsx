import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Gym Website Design & Fitness Club Web Development | SamaXon",
  "description": "Custom gym website design and fitness club web development company. Modern fitness centers, CrossFit boxes, and Pilates studios with membership cards and class schedulers.",
  "alternates": {
    "canonical": "https://samaxon.site/gym-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="gym" />;
}
