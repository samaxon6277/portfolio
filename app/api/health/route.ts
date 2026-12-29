import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../_lib/adapter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Ported from Express GET /api/health in portfolio-anim/server.ts
// (this endpoint had no Vercel-function equivalent).
//
// The security_headers value describes what next.config.ts headers()
// actually configures for every route (this handler cannot inspect the
// response headers Next/Vercel finally sends, so it must not claim more
// than the config guarantees). HSTS and upgrade-insecure-requests are
// production-only in that config, hence the NODE_ENV wording.
export async function GET(request: NextRequest) {
  const rate = applyRateLimits(request);
  if (rate.response) return rate.response;
  const isProduction = process.env.NODE_ENV === 'production';
  return NextResponse.json(
    {
      status: 'ok',
      service: 'SamaXon Core Server',
      time: new Date().toISOString(),
      security_headers:
        'configured in next.config.ts: Content-Security-Policy, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy, Permissions-Policy' +
        (isProduction
          ? ', Strict-Transport-Security (production)'
          : ' (Strict-Transport-Security is production-only and not sent in this environment)'),
      hsts: isProduction
        ? 'configured in next.config.ts for production responses'
        : 'not sent outside production',
    },
    { headers: rate.headers }
  );
}
