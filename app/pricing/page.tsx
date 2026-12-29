import type { Metadata } from 'next';
import Pricing from '../../src/views/Pricing';

export const metadata: Metadata = {
  "title": "Pricing | Transparent Website & App Tiers — SamaXon",
  "description": "Transparent INR starting tiers for custom business websites (From ₹15,000), custom web systems (From ₹35,000), and web/mobile apps & AI automation (From ₹80,000). Zero hidden fees.",
  "alternates": {
    "canonical": "https://samaxon.site/pricing"
  }
};

export default function Page() {
  return <Pricing />;
}
