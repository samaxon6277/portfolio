import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../_lib/adapter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Ported from Express GET /api/health in portfolio-anim/server.ts
// (this endpoint had no Vercel-function equivalent).
export async function GET(request: NextRequest) {
  const rate = applyRateLimits(request);
  if (rate.response) return rate.response;
  return NextResponse.json(
    {
      status: 'ok',
      service: 'SamaXon Core Server',
      time: new Date().toISOString(),
      security_headers: 'active',
      hsts: 'enforced',
    },
    { headers: rate.headers }
  );
}
