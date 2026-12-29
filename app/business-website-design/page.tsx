import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Corporate Website Design & Business Web Development | SamaXon",
  description: "Bespoke corporate website design company and business web development agency. High-performance enterprise portals, consultation schedulers, and inbound B2B lead capture systems.",
  path: "/business-website-design",
});

export default function Page() {
  return <SEOPage niche="business" />;
}
