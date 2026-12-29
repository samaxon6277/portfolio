import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Gaming Website Development India | Esports Website Designer | SamaXon",
  "description": "Gaming and esports website development company in India. High-performance gaming team portals, tournament reservation charts, and secure gaming community platforms.",
  "alternates": {
    "canonical": "https://samaxon.site/gaming-website-development-india"
  }
};

export default function Page() {
  return <SEOPage niche="gaming_india" />;
}
