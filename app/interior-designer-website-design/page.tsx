import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Interior Designer Website Design & Architecture Portfolios | SamaXon",
  "description": "Custom interior designer website design and architecture portfolio web developer. High-end residential, commercial, and modular interior studios with immersive galleries and project estimators.",
  "alternates": {
    "canonical": "https://samaxon.site/interior-designer-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="interior" />;
}
