import type { Metadata } from 'next';
import LegalPages from '../../src/views/LegalPages';

export const metadata: Metadata = {
  "title": "Terms of Service | SamaXon Digital Solutions",
  "description": "Project terms, 48-hour live preview scope, source code ownership, partner terms, and free tool usage terms for SamaXon Digital Solutions.",
  "alternates": {
    "canonical": "https://samaxon.site/terms"
  }
};

export default function Page() {
  return <LegalPages type="terms" />;
}
