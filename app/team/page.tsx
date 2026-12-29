import type { Metadata } from 'next';
import Team from '../../src/views/Team';

export const metadata: Metadata = {
  "title": "Meet Our Team of Engineers & Product Designers | SamaXon Digital Solutions",
  "description": "Meet the multi-disciplinary engineers, UI/UX designers, and technical SEO specialists at SamaXon Digital Solutions.",
  "alternates": {
    "canonical": "https://samaxon.site/team"
  }
};

export default function Page() {
  return <Team />;
}
