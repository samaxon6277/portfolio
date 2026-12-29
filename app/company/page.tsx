import Company from '../../src/views/Company';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Company Overview | SamaXon Digital Solutions",
  description: "Learn about SamaXon Digital Solutions — a founder-led custom web, app, and AI automation studio in Delhi-NCR, India.",
  path: "/company",
});

export default function Page() {
  return <Company />;
}
