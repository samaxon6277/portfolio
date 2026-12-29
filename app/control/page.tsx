import ClientControl from '../../src/views/ClientControl';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Client Control Sandbox & Handover Overview | SamaXon Digital Solutions",
  description: "Explore the interactive Client Control Sandbox included with custom SamaXon web and software builds.",
  path: "/control",
});

export default function Page() {
  return <ClientControl />;
}
