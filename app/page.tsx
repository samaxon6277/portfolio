import Home from '../src/views/Home';
import { pageMetadata } from './_lib/page-metadata';

export const metadata = pageMetadata({
  title: "SamaXon Digital Solutions — Custom Websites, Apps & AI Automation",
  description: "SamaXon Digital Solutions designs and builds custom websites, mobile apps, and AI workflows for businesses in Delhi-NCR and across India. Review a clickable live demo in 48 hours before kickoff.",
  path: "/",
});

export default function Page() {
  return <Home />;
}
