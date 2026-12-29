import SamaXonEdge from '../../src/views/SamaXonEdge';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "The SamaXon Edge - Demo-First & 48H Process",
  description: "We do not sell promises. We show direction. Read about our elite demo-first model, senior developer execution, and the 48-Hour Promise.",
  path: "/edge",
});

export default function Page() {
  return <SamaXonEdge />;
}
