import type { Metadata } from 'next';
import Contact from '../../src/views/Contact';

export const metadata: Metadata = {
  "title": "Contact & Request 48h Live Demo | SamaXon Digital Solutions",
  "description": "Start a short project brief or message SamaXon directly on WhatsApp (+91 80768 74034). Founder-led digital engineering in Delhi-NCR, India.",
  "alternates": {
    "canonical": "https://samaxon.site/contact"
  }
};

export default function Page() {
  return <Contact />;
}
