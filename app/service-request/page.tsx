import ServiceRequest from '../../src/views/ServiceRequest';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Request a Service — Instant Experience & Pricing | SamaXon",
  description: "Configure a SamaXon website, app or automation service, preview it interactively, and see transparent pricing with a 48-hour demo guarantee.",
  path: "/service-request",
});

export default function Page() {
  return <ServiceRequest />;
}
