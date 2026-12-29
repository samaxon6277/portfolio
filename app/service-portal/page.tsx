import ServiceRequest from '../../src/views/ServiceRequest';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Service Request Portal & Instant Experience | SamaXon",
  description: "Test drive and configure SamaXon services in an interactive portal with transparent pricing and a 48-hour live demo before you commit.",
  path: "/service-portal",
});

export default function Page() {
  return <ServiceRequest />;
}
