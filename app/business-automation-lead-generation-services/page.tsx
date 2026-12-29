import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Business Automation & B2B Lead Generation Services | SamaXon",
  description: "Integrate B2B lead generation forms, custom API pipelines, and automated Google Sheets synchronizations. Convert passive web traffic into verified high-value enterprise contracts.",
  path: "/business-automation-lead-generation-services",
});

export default function Page() {
  return <SEOPage niche="business_auto" />;
}
