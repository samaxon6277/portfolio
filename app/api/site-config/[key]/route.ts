import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../../_lib/adapter';
import { handleSiteConfigKey } from '../../_lib/handlers/site-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET/POST /api/site-config/[key] — key allowlist + admin-auth-on-write live
// in the ported handler. (The Vercel rewrite also accepted ?key=; the Next
// route param is now the single source.)
async function handle(
  request: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  return runLegacyHandler(request, (req, res) => handleSiteConfigKey(req, res, key));
}

export const GET = handle;
export const POST = handle;
export const OPTIONS = handle;
