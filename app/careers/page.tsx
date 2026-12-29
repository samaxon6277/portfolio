import type { Metadata } from 'next';
import Careers from '../../src/views/Careers';

export const metadata: Metadata = {
  "title": "Careers at SamaXon Digital Solutions — Join Our Engineering & Design Studio",
  "description": "Explore open remote and Delhi-NCR roles at SamaXon Digital Solutions. We hire practical React/TypeScript engineers, UI/UX product designers, and technical SEO specialists.",
  "alternates": {
    "canonical": "https://samaxon.site/careers"
  }
};

export default function Page() {
  return <Careers />;
}
