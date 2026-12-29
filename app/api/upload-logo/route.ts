import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../_lib/adapter';
import { handleUploadLogo } from '../_lib/handlers/site-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  return runLegacyHandler(request, handleUploadLogo, {
    // Express used a 4mb JSON parser for this route only (base64 logo).
    // Note: Vercel serverless request bodies are capped ~4.5MB by platform.
    bodyLimitBytes: 4 * 1024 * 1024,
  });
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, handleUploadLogo, {
    // Express used a 4mb JSON parser for this route only (base64 logo).
    // Note: Vercel serverless request bodies are capped ~4.5MB by platform.
    bodyLimitBytes: 4 * 1024 * 1024,
  });
}
