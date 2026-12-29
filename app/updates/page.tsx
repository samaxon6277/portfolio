import Updates from '../../src/views/Updates';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Platform Changelog & Release Notes | SamaXon Digital Solutions",
  description: "Track platform updates, UI/UX improvements, and tool releases on SamaXon Digital Solutions.",
  path: "/updates",
});

export default function Page() {
  return <Updates />;
}
