import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Interior Designer Website Design & Architecture Portfolios | SamaXon",
  description: "Custom interior designer website design and architecture portfolio web developer. High-end residential, commercial, and modular interior studios with immersive galleries and project estimators.",
  path: "/interior-designer-website-design",
});

export default function Page() {
  return <SEOPage niche="interior" />;
}
