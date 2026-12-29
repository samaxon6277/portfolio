import Founder from '../../src/views/Founder';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Mohd Samar — Founder & Lead Engineer | SamaXon Digital Solutions",
  description: "Mohd Samar is a full-stack engineer and product designer building responsive web applications, custom booking calculators, and business workflow automations for growing Indian businesses.",
  path: "/founder",
});

export default function Page() {
  return <Founder />;
}
