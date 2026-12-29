import type { Metadata } from 'next';
import NotFound from '../src/views/NotFound';

export const metadata: Metadata = {
  title: '404: Page Not Found | SamaXon Digital Solutions',
  description: 'The requested page could not be found on SamaXon Digital Solutions.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <NotFound />;
}
