import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../_lib/adapter';
import { handleSubmitAuditLead } from '../_lib/handlers/leads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  return runLegacyHandler(request, handleSubmitAuditLead, {
    // Express auditLeadRateLimiter: 15 / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 15, message: 'Too many audit fix submissions from this IP. Please wait a few moments.' }],
  });
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, handleSubmitAuditLead, {
    // Express auditLeadRateLimiter: 15 / 10 min / IP.
    rateLimits: [{ windowMs: 10 * 60 * 1000, max: 15, message: 'Too many audit fix submissions from this IP. Please wait a few moments.' }],
  });
}
