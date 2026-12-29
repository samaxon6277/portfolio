import { Suspense } from 'react';
import AuditFixRequest from '../../src/views/AuditFixRequest';
import { pageMetadata } from '../_lib/page-metadata';
import SsrHeroFallback from '../_lib/SsrHeroFallback';

export const metadata = pageMetadata({
  title: "48-Hour Website Audit Fix & Remediation Request | SamaXon Digital Solutions",
  description: "Submit your website audit findings for 48-hour technical SEO, speed, security, and Core Web Vitals remediation by SamaXon Digital Solutions.",
  path: "/audit-fix",
});

// The view reads useSearchParams(), which bails the whole route out to
// client-side rendering; the Suspense fallback keeps the real H1/intro in
// the server-rendered HTML (also covers /start-project -> /contact).
export default function Page() {
  return (
    <Suspense
      fallback={
        <SsrHeroFallback
          eyebrow='48-Hour Audit Fix'
          heading='Fix detected website issues in 48 hours.'
          intro='Select the audit findings you want resolved below. Our senior engineers will inspect your domain, patch security and Core Web Vitals bottlenecks, and deploy verified fixes.'
        />
      }
    >
      <AuditFixRequest />
    </Suspense>
  );
}
