import type { Metadata } from 'next';
import SelectDirection from '../../src/views/SelectDirection';

export const metadata: Metadata = {
  "title": "Initiate Your Selected Direction | SamaXon",
  "description": "Share your requirements for your chosen package. Connect instantly via standard portal submission, direct WhatsApp chat, or direct professional email.",
  "alternates": {
    "canonical": "https://samaxon.site/select-direction"
  }
};

export default function Page() {
  return <SelectDirection />;
}
