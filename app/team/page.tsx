import Team from '../../src/views/Team';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Meet Our Team of Engineers & Product Designers | SamaXon Digital Solutions",
  description: "Meet the multi-disciplinary engineers, UI/UX designers, and technical SEO specialists at SamaXon Digital Solutions.",
  path: "/team",
});

export default function Page() {
  return <Team />;
}
