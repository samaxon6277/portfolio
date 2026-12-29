import type { Metadata } from 'next';
import SEOPage from '../../src/views/SEOPage';

export const metadata: Metadata = {
  "title": "Business Automation & B2B Lead Generation Services | SamaXon",
  "description": "Integrate B2B lead generation forms, custom API pipelines, and automated Google Sheets synchronizations. Convert passive web traffic into verified high-value enterprise contracts.",
  "alternates": {
    "canonical": "https://samaxon.site/business-automation-lead-generation-services"
  }
};

export default function Page() {
  return <SEOPage niche="business_auto" />;
}
