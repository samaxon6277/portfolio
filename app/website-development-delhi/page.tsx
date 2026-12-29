import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Website Development Agency Delhi NCR | Web Design Company | SamaXon",
  description: "High-performance website development agency in Delhi NCR and Noida. Custom-coded React & Node.js business websites, modern web applications, and SEO systems.",
  path: "/website-development-delhi",
});

export default function Page() {
  return <SEOPage niche="delhi_local" />;
}
