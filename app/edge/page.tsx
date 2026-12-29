import type { Metadata } from 'next';
import SamaXonEdge from '../../src/views/SamaXonEdge';

export const metadata: Metadata = {
  "title": "The SamaXon Edge - Demo-First & 48H Process",
  "description": "We do not sell promises. We show direction. Read about our elite demo-first model, senior developer execution, and the 48-Hour Promise.",
  "alternates": {
    "canonical": "https://samaxon.site/edge"
  }
};

export default function Page() {
  return <SamaXonEdge />;
}
