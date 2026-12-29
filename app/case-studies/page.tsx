import CaseStudies from '../../src/views/CaseStudies';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Client Case Studies & Architecture Breakdowns | SamaXon Digital Solutions",
  description: "Explore how SamaXon Digital Solutions engineers custom web platforms, direct booking systems, and business automations.",
  path: "/case-studies",
});

export default function Page() {
  return <CaseStudies />;
}
