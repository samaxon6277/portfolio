// POST /api/tools/speed-check — measured server response/HTML checks with
// mobile and/or desktop user agents. Not a Lighthouse run; the response
// says so in partialWarnings. Used by WebsiteSpeedChecker.
import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../../_lib/adapter';
import {
  AuditInputError,
  DESKTOP_UA,
  MOBILE_UA,
  SPEED_NOTE,
  buildSpeedStrategyResult,
  fetchPublicPage,
  normalizeTargetUrl,
  parsePage,
} from '../../_lib/website-audit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const RATE_LIMITS = [
  {
    windowMs: 10 * 60 * 1000,
    max: 20,
    message: 'Bahut zyada check ho gaye hain. Thodi der ruk kar phir try karo.',
  },
];

export async function POST(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;

  let body: { url?: unknown; strategy?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Pehle website ka address daalo, jaise example.com.' },
      { status: 400, headers: rate.headers }
    );
  }

  try {
    const target = normalizeTargetUrl(body?.url);
    const strategy = body?.strategy === 'mobile' || body?.strategy === 'desktop' ? body.strategy : 'both';
    const warnings: string[] = [SPEED_NOTE];

    const runStrategy = async (name: 'mobile' | 'desktop') => {
      const page = await fetchPublicPage(target, { userAgent: name === 'mobile' ? MOBILE_UA : DESKTOP_UA });
      return { page, result: buildSpeedStrategyResult(name, { page, parsed: parsePage(page.html, page.finalUrl) }) };
    };

    let mobile: ReturnType<typeof buildSpeedStrategyResult> | null = null;
    let desktop: ReturnType<typeof buildSpeedStrategyResult> | null = null;
    let finalUrl = target.toString();
    let hostname = target.hostname;

    if (strategy === 'both') {
      const [mobileOutcome, desktopOutcome] = await Promise.allSettled([
        runStrategy('mobile'),
        runStrategy('desktop'),
      ]);
      if (mobileOutcome.status === 'fulfilled') {
        mobile = mobileOutcome.value.result;
        finalUrl = mobileOutcome.value.page.finalUrl;
        hostname = mobileOutcome.value.page.hostname;
      } else {
        warnings.push('Mobile wala check poora nahi ho paaya, isliye sirf desktop ka result dikh raha hai.');
      }
      if (desktopOutcome.status === 'fulfilled') {
        desktop = desktopOutcome.value.result;
        if (!mobile) {
          finalUrl = desktopOutcome.value.page.finalUrl;
          hostname = desktopOutcome.value.page.hostname;
        }
      } else {
        warnings.push('Desktop wala check poora nahi ho paaya, isliye sirf mobile ka result dikh raha hai.');
      }
      if (!mobile && !desktop) {
        const reason =
          mobileOutcome.status === 'rejected' ? mobileOutcome.reason : undefined;
        if (reason instanceof AuditInputError) throw reason;
        throw new AuditInputError(
          'Ye website abhi khul nahi rahi. Address check karke thodi der mein phir try karo.',
          502
        );
      }
    } else {
      const outcome = await runStrategy(strategy);
      if (strategy === 'mobile') mobile = outcome.result;
      else desktop = outcome.result;
      finalUrl = outcome.page.finalUrl;
      hostname = outcome.page.hostname;
    }

    return NextResponse.json(
      {
        success: true,
        source: 'samaxon-speed-test',
        url: target.toString(),
        finalUrl,
        hostname,
        timestamp: new Date().toISOString(),
        mobile,
        desktop,
        partialWarnings: warnings,
      },
      { headers: rate.headers }
    );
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
