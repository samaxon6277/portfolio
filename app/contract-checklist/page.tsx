import type { Metadata } from 'next';
import Guides from '../../src/views/Guides';

export const metadata: Metadata = {
  "title": "Website Cost, Contract & Tech Guides | SamaXon Digital Solutions",
  "description": "Plain-language guides on website design and development costs in India, contract checklists, and tech stack comparisons.",
  "alternates": {
    "canonical": "https://samaxon.site/contract-checklist"
  }
};

export default function Page() {
  return <Guides />;
}
