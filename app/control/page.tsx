import type { Metadata } from 'next';
import ClientControl from '../../src/views/ClientControl';

export const metadata: Metadata = {
  "title": "Client Control Sandbox & Handover Overview | SamaXon Digital Solutions",
  "description": "Explore the interactive Client Control Sandbox included with custom SamaXon web and software builds.",
  "alternates": {
    "canonical": "https://samaxon.site/control"
  },
  "robots": {
    "index": false,
    "follow": false
  }
};

export default function Page() {
  return <ClientControl />;
}
