import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../../_lib/adapter';
import generateBriefHandler from '../../_lib/handlers/tools-generate-brief';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  return runLegacyHandler(request, generateBriefHandler, {
    // Express briefLimiter: 20 / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 20, message: 'Project brief generator rate limit reached. Please wait a few moments.' }],
  });
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, generateBriefHandler, {
    // Express briefLimiter: 20 / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 20, message: 'Project brief generator rate limit reached. Please wait a few moments.' }],
  });
}
