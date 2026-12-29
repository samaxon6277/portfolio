import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../../_lib/adapter';
import generateBusinessNamesHandler from '../../_lib/handlers/tools-generate-business-names';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  return runLegacyHandler(request, generateBusinessNamesHandler, {
    // Express businessNamesLimiter: 40 / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 40, message: 'Business name generator rate limit reached. Please wait a few moments.' }],
  });
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, generateBusinessNamesHandler, {
    // Express businessNamesLimiter: 40 / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 40, message: 'Business name generator rate limit reached. Please wait a few moments.' }],
  });
}
