import Portfolio from '../../src/views/Portfolio';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Portfolio — Live Demos & Concept Builds | SamaXon",
  description: "Browse the SamaXon portfolio: interactive live demos and concept builds for hospitality, interiors, healthcare, salons, cafes and gyms.",
  path: "/portfolio",
});

export default function Page() {
  return <Portfolio />;
}
