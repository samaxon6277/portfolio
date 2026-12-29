import LegalPages from '../../src/views/LegalPages';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Refund Policy | SamaXon Digital Solutions",
  description: "Demo-first protection and transparent milestone refund terms at SamaXon Digital Solutions.",
  path: "/refund-policy",
});

export default function Page() {
  return <LegalPages type="refund" />;
}
