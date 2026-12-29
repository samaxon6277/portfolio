import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Resort Website Design & Booking System | SamaXon",
  description: "Custom resort website design and web development company building immersive vacation retreat portals, luxury hotel websites, and direct reservation engines.",
  path: "/resort-website-design",
});

export default function Page() {
  return <SEOPage niche="resort" />;
}
