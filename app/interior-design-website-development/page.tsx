import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Interior Designer Website Development | Architecture Portfolios",
  "description": "Elite portfolio website developer for interior designers and architecture studios. Luxury cinematic project sliders, high-res catalog downloads, and budget estimation tools.",
  "alternates": {
    "canonical": "https://samaxon.site/interior-design-website-development"
  }
};

export default function Page() {
  return <SEOPage niche="interior_dev" />;
}
