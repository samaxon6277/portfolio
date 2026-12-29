// POST /api/tools/seo-audit — real server-side SEO check of the served HTML.
// Used by WebsiteSeoAudit, WebsiteAccessibilityAuditor, SeoCompetitorGapAnalyzer,
// SeoGeoAeoResearchTool, WebsiteLaunchReadinessChecker, OpenGraphPreviewDesigner.
import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../../_lib/adapter';
import {
  AuditInputError,
  buildSeoAuditReport,
  fetchPublicPage,
  normalizeTargetUrl,
  parsePage,
  probeSameOrigin,
} from '../../_lib/website-audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const RATE_LIMITS = [
  {
    windowMs: 10 * 60 * 1000,
    max: 30,
    message: 'Bahut zyada check ho gaye hain. Thodi der ruk kar phir try karo.',
  },
];

export async function POST(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Pehle website ka address daalo, jaise example.com.' },
      { status: 400, headers: rate.headers }
    );
  }

  try {
    const target = normalizeTargetUrl((body as { url?: unknown })?.url);
    const page = await fetchPublicPage(target);
    const parsed = parsePage(page.html, page.finalUrl);
    const [robots, sitemap] = await Promise.all([
      probeSameOrigin(page.finalUrl, '/robots.txt'),
      probeSameOrigin(page.finalUrl, '/sitemap.xml'),
    ]);
    return NextResponse.json(buildSeoAuditReport({ page, parsed, robots, sitemap }), {
      headers: rate.headers,
    });
  } catch (err) {
    if (err instanceof AuditInputError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.status, headers: rate.headers });
    }
    return NextResponse.json(
      { success: false, error: 'Abhi check poora nahi ho paaya. Thodi der mein phir try karo.' },
      { status: 500, headers: rate.headers }
    );
  }
}

export async function OPTIONS(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;
  return new NextResponse(null, {
    status: 204,
    headers: { ...rate.headers, Allow: 'POST, OPTIONS' },
  });
}
