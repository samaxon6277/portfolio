import Updates from '../../src/views/Updates';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "System Updates & Release Notes | SamaXon Digital Solutions",
  description: "System updates, platform improvements and release notes from SamaXon Digital Solutions.",
  path: "/system-updates",
});

export default function Page() {
  return <Updates />;
}
