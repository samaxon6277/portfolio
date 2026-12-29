import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Hotel Website Design & Direct Booking Engines | SamaXon",
  description: "Bespoke hotel website design company and hospitality web developer. Fast-loading boutique hotel websites with room matrices, direct booking engines, and local SEO.",
  path: "/hotel-website-design",
});

export default function Page() {
  return <SEOPage niche="hotel" />;
}
