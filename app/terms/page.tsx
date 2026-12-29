import LegalPages from '../../src/views/LegalPages';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Terms of Service | SamaXon Digital Solutions",
  description: "Project terms, 48-hour live preview scope, source code ownership, partner terms, and free tool usage terms for SamaXon Digital Solutions.",
  path: "/terms",
});

export default function Page() {
  return <LegalPages type="terms" />;
}
