import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Clinic Website Design & Healthcare Web Development | SamaXon",
  "description": "Custom clinic website design company and healthcare web developer. Doctor practice websites, diagnostic centers, and wellness clinics with patient appointment booking and doctor profiles.",
  "alternates": {
    "canonical": "https://samaxon.site/clinic-website-design"
  }
};

export default function Page() {
  return <SEOPage niche="clinic" />;
}
