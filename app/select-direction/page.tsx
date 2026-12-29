import SelectDirection from '../../src/views/SelectDirection';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Initiate Your Selected Direction | SamaXon",
  description: "Share your requirements for your chosen package. Connect instantly via standard portal submission, direct WhatsApp chat, or direct professional email.",
  path: "/select-direction",
});

export default function Page() {
  return <SelectDirection />;
}
