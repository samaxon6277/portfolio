import type { Metadata } from 'next';
import About from '../../src/views/About';

export const metadata: Metadata = {
  "title": "About SamaXon Digital Solutions | Founder-Led Studio in Delhi-NCR",
  "description": "Learn how SamaXon Digital Solutions in Delhi-NCR builds fast custom websites, web apps, and AI workflow automations with direct founder execution and 48-hour live demos.",
  "alternates": {
    "canonical": "https://samaxon.site/about"
  }
};

export default function Page() {
  return <About />;
}
