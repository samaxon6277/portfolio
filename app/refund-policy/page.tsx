import type { Metadata } from 'next';
import LegalPages from '../../src/views/LegalPages';

export const metadata: Metadata = {
  "title": "Refund Policy | SamaXon Digital Solutions",
  "description": "Demo-first protection and transparent milestone refund terms at SamaXon Digital Solutions.",
  "alternates": {
    "canonical": "https://samaxon.site/refund-policy"
  }
};

export default function Page() {
  return <LegalPages type="refund" />;
}
