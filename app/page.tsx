import type { Metadata } from 'next';
import Home from '../src/views/Home';

export const metadata: Metadata = {
  "title": "SamaXon Digital Solutions — Custom Websites, Apps & AI Automation",
  "description": "SamaXon Digital Solutions designs and builds custom websites, mobile apps, and AI workflows for businesses in Delhi-NCR and across India. Review a clickable live demo in 48 hours before kickoff.",
  "alternates": {
    "canonical": "https://samaxon.site/"
  }
};

export default function Page() {
  return <Home />;
}
