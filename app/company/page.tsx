import type { Metadata } from 'next';
import Company from '../../src/views/Company';

export const metadata: Metadata = {
  "title": "Company Overview | SamaXon Digital Solutions",
  "description": "Learn about SamaXon Digital Solutions — a founder-led custom web, app, and AI automation studio in Delhi-NCR, India.",
  "alternates": {
    "canonical": "https://samaxon.site/company"
  }
};

export default function Page() {
  return <Company />;
}
