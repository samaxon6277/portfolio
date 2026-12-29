import type { Metadata } from 'next';
import AuditFixRequest from '../../../src/views/AuditFixRequest';

export const metadata: Metadata = {
  "title": "48-Hour Website Audit Fix & Remediation Request | SamaXon Digital Solutions",
  "description": "Submit your website audit findings for 48-hour technical SEO, speed, security, and Core Web Vitals remediation by SamaXon Digital Solutions.",
  "alternates": {
    "canonical": "https://samaxon.site/tools/audit-fix-request"
  }
};

export default function Page() {
  return <AuditFixRequest />;
}
