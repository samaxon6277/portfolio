import Services from '../../src/views/Services';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Services | Websites, Apps, AI, Bots, SEO, GBP, Audits & Graphic Design — SamaXon",
  description: "Complete end-to-end digital services from SamaXon in Delhi-NCR: custom websites, web & mobile apps, AI automation, WhatsApp & Telegram bots, SEO, booking systems, Google Business Profile setup & audit, website audits, and graphic design.",
  path: "/services",
});

export default function Page() {
  return <Services />;
}
