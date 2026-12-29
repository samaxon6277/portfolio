import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Interior Designer Website Development | Architecture Portfolios",
  description: "Elite portfolio website developer for interior designers and architecture studios. Luxury cinematic project sliders, high-res catalog downloads, and budget estimation tools.",
  path: "/interior-design-website-development",
});

export default function Page() {
  return <SEOPage niche="interior_dev" />;
}
