import type { Metadata } from 'next';
import CaseStudies from '../../src/views/CaseStudies';

export const metadata: Metadata = {
  "title": "Client Case Studies & Architecture Breakdowns | SamaXon Digital Solutions",
  "description": "Explore how SamaXon Digital Solutions engineers custom web platforms, direct booking systems, and business automations.",
  "alternates": {
    "canonical": "https://samaxon.site/case-studies"
  }
};

export default function Page() {
  return <CaseStudies />;
}
