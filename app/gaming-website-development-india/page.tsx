import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Gaming Website Development India | Esports Website Designer | SamaXon",
  description: "Gaming and esports website development company in India. High-performance gaming team portals, tournament reservation charts, and secure gaming community platforms.",
  path: "/gaming-website-development-india",
});

export default function Page() {
  return <SEOPage niche="gaming_india" />;
}
