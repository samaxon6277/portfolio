import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../_lib/adapter';
import { handleInquire } from '../_lib/handlers/leads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  return runLegacyHandler(request, handleInquire, {
    // Express inquiryRateLimiter: 6 submissions / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 6, message: 'Too many project submissions from your IP. Please wait a few minutes before submitting another proposal.' }],
  });
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, handleInquire, {
    // Express inquiryRateLimiter: 6 submissions / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 6, message: 'Too many project submissions from your IP. Please wait a few minutes before submitting another proposal.' }],
  });
}
