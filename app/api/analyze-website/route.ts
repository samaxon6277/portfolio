// /api/analyze-website — comprehensive server-side audit of the served HTML.
// POST { url, crawlMultiPage?, maxPages? } (WebsiteAnalyzer) and
// GET ?url= (AuditCompareModal). Scores are computed from real checks;
// browser-only metrics are reported as not measured, never invented.
import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../_lib/adapter';
import {
  AuditInputError,
  buildAnalyzeReport,
  fetchPublicPage,
  normalizeTargetUrl,
  parsePage,
  probeSameOrigin,
  scanInternalPages,
} from '../_lib/website-audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const RATE_LIMITS = [
  {
    windowMs: 10 * 60 * 1000,
    max: 20,
    message: 'Bahut zyada check ho gaye hain. Thodi der ruk kar phir try karo.',
  },
];

async function runAudit(rawUrl: unknown, crawlMultiPage: boolean, maxPagesRaw: unknown) {
  const target = normalizeTargetUrl(rawUrl);
  const page = await fetchPublicPage(target);
  const parsed = parsePage(page.html, page.finalUrl);
  const [robots, sitemap] = await Promise.all([
    probeSameOrigin(page.finalUrl, '/robots.txt'),
    probeSameOrigin(page.finalUrl, '/sitemap.xml'),
  ]);
  const ctx = { page, parsed, robots, sitemap };
  const maxPages = crawlMultiPage
    ? Math.min(4, Math.max(1, Number(maxPagesRaw) || 4))
    : 1;
  const internalPages = await scanInternalPages(ctx, maxPages);
  return buildAnalyzeReport(ctx, internalPages);
}

function errorResponse(err: unknown, headers: Record<string, string>) {
  if (err instanceof AuditInputError) {
    return NextResponse.json(
      { success: false, reachable: false, error: err.message },
      { status: err.status, headers }
    );
  }
  return NextResponse.json(
    {
      success: false,
      reachable: false,
      error: 'Abhi ye website check nahi ho paayi. Address check karke thodi der mein phir try karo.',
    },
    { status: 500, headers }
  );
}

export async function POST(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;

  let body: { url?: unknown; crawlMultiPage?: unknown; maxPages?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, reachable: false, error: 'Pehle website ka address daalo, jaise samaxon.site.' },
      { status: 400, headers: rate.headers }
    );
  }

  try {
    const report = await runAudit(body?.url, body?.crawlMultiPage !== false, body?.maxPages);
    return NextResponse.json(report, { headers: rate.headers });
  } catch (err) {
    return errorResponse(err, rate.headers);
  }
}

export async function GET(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;

  try {
    const report = await runAudit(request.nextUrl.searchParams.get('url'), false, 1);
    return NextResponse.json(report, { headers: rate.headers });
  } catch (err) {
    return errorResponse(err, rate.headers);
  }
}

export async function OPTIONS(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;
  return new NextResponse(null, {
    status: 204,
    headers: { ...rate.headers, Allow: 'GET, POST, OPTIONS' },
  });
}
