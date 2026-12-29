import LegalPages from '../../src/views/LegalPages';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Privacy Policy | SamaXon Digital Solutions",
  description: "How SamaXon Digital Solutions handles inquiry details, browser tools, server-side page fetches, AI features, local storage, and data deletion requests.",
  path: "/privacy",
});

export default function Page() {
  return <LegalPages type="privacy" />;
}
