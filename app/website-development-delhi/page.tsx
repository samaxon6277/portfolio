import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Website Development Agency Delhi NCR | Web Design Company | SamaXon",
  "description": "High-performance website development agency in Delhi NCR and Noida. Custom-coded React & Node.js business websites, modern web applications, and SEO systems.",
  "alternates": {
    "canonical": "https://samaxon.site/website-development-delhi"
  }
};

export default function Page() {
  return <SEOPage niche="delhi_local" />;
}
