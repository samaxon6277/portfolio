import About from '../../src/views/About';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "About SamaXon Digital Solutions | Founder-Led Studio in Delhi-NCR",
  description: "Learn how SamaXon Digital Solutions in Delhi-NCR builds fast custom websites, web apps, and AI workflow automations with direct founder execution and 48-hour live demos.",
  path: "/about",
});

export default function Page() {
  return <About />;
}
