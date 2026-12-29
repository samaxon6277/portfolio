import Pricing from '../../src/views/Pricing';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Pricing | Transparent Website & App Tiers — SamaXon",
  description: "Transparent INR starting tiers for custom business websites (From ₹15,000), custom web systems (From ₹35,000), and web/mobile apps & AI automation (From ₹80,000). Zero hidden fees.",
  path: "/pricing",
});

export default function Page() {
  return <Pricing />;
}
