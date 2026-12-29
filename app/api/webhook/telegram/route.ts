import crypto from 'crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../../_lib/adapter';
import { sanitizeServerInput } from '../../_lib/sanitize';
import { getServerSupabase } from '../../_lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Ported from Express POST /api/webhook/telegram in portfolio-anim/server.ts
// (this endpoint had no Vercel-function equivalent).
// Env: TELEGRAM_WEBHOOK_SECRET (optional; if set, the
// x-telegram-bot-api-secret-token header must match, as in Express).
export async function POST(request: NextRequest) {
  // Express webhookRateLimiter: 30 webhooks/minute/IP.
  const rate = applyRateLimits(request, [
    { windowMs: 60 * 1000, max: 30, message: 'Webhook intake limit reached.' },
  ]);
  if (rate.response) return rate.response;

  const incomingSecret = request.headers.get('x-telegram-bot-api-secret-token');
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (expectedSecret && incomingSecret !== expectedSecret) {
    return NextResponse.json(
      { error: 'Unauthorized webhook invocation.' },
      { status: 401, headers: rate.headers }
    );
  }

  try {
    const payload: unknown = await request.json().catch(() => ({}));
    const logId = crypto.randomUUID();

    const { client, configured } = getServerSupabase();
    if (configured && client) {
      // Parameterized log write; insert errors are ignored exactly as in
      // Express (it never checked the returned error either).
      await client.from('webhook_logs').insert({
        id: logId,
        webhook_type: 'Telegram Bot Event',
        payload_summary: sanitizeServerInput(
          JSON.stringify(payload ?? {}).slice(0, 500),
          500
        ),
        created_at: new Date().toISOString(),
      });
    }

    return NextResponse.json({ ok: true, logId }, { headers: rate.headers });
  } catch (whErr) {
    console.warn('Webhook logging error:', whErr);
    // Return 200 to prevent webhook retry storms (as in Express).
    return NextResponse.json({ ok: true }, { headers: rate.headers });
  }
}
