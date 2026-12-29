import type { Metadata } from 'next';
import LegalPages from '../../src/views/LegalPages';

export const metadata: Metadata = {
  "title": "Privacy Policy | SamaXon Digital Solutions",
  "description": "How SamaXon Digital Solutions handles inquiry details, browser tools, server-side page fetches, AI features, local storage, and data deletion requests.",
  "alternates": {
    "canonical": "https://samaxon.site/privacy"
  }
};

export default function Page() {
  return <LegalPages type="privacy" />;
}
