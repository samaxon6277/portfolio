import type { Metadata } from 'next';
import Portfolio from '../../src/views/Portfolio';

export const metadata: Metadata = {
  "title": "Work & Live Demos | SamaXon Digital Solutions",
  "description": "Explore interactive live demos, client deployments, and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon.",
  "alternates": {
    "canonical": "https://samaxon.site/portfolio"
  }
};

export default function Page() {
  return <Portfolio />;
}
