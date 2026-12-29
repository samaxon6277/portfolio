import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Clinic Website Design & Healthcare Web Development | SamaXon",
  description: "Custom clinic website design company and healthcare web developer. Doctor practice websites, diagnostic centers, and wellness clinics with patient appointment booking and doctor profiles.",
  path: "/clinic-website-design",
});

export default function Page() {
  return <SEOPage niche="clinic" />;
}
