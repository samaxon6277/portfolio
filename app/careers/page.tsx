import Careers from '../../src/views/Careers';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Careers at SamaXon Digital Solutions — Join Our Engineering & Design Studio",
  description: "Explore open remote and Delhi-NCR roles at SamaXon Digital Solutions. We hire practical React/TypeScript engineers, UI/UX product designers, and technical SEO specialists.",
  path: "/careers",
});

export default function Page() {
  return <Careers />;
}
