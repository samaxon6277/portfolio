import type { Metadata } from 'next';
import Updates from '../../src/views/Updates';

export const metadata: Metadata = {
  "title": "Platform Changelog & Release Notes | SamaXon Digital Solutions",
  "description": "Track platform updates, UI/UX improvements, and tool releases on SamaXon Digital Solutions.",
  "alternates": {
    "canonical": "https://samaxon.site/system-updates"
  }
};

export default function Page() {
  return <Updates />;
}
