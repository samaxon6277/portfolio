// POST /api/tools/submit-questionnaire — persists a Client Discovery
// Questionnaire submission as a lead in client_inquiries (same table as
// /api/inquire). Success is returned only after the database confirms the
// write; otherwise an honest error is returned so the UI never shows a
// fake success screen.
import { NextResponse, type NextRequest } from 'next/server';
import { applyRateLimits } from '../../_lib/adapter';
import { getServerSupabase, sanitizeText } from '../../_lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RATE_LIMITS = [
  {
    windowMs: 10 * 60 * 1000,
    max: 6,
    message: 'Bahut zyada baar submit ho gaya hai. Thodi der ruk kar phir try karo.',
  },
];

function textList(value: unknown, maxItems = 30): string {
  if (!Array.isArray(value)) return '';
  return value
    .slice(0, maxItems)
    .map((item) =>
      typeof item === 'string'
        ? item
        : item && typeof item === 'object' && 'name' in item
          ? String((item as { name?: unknown }).name || '')
          : ''
    )
    .filter(Boolean)
    .join(', ');
}

export async function POST(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 256 * 1024) {
    return NextResponse.json(
      { success: false, error: 'Details bahut lambi ho gayi hain. Thoda chhota karke phir submit karo.' },
      { status: 413, headers: rate.headers }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw || '{}');
  } catch {
    return NextResponse.json(
      { success: false, error: 'Details padh nahi paaye. Ek baar phir submit karo.' },
      { status: 400, headers: rate.headers }
    );
  }

  const fullName = sanitizeText(body.fullName, 100);
  const email = sanitizeText(body.businessEmail, 120);
  const phone = sanitizeText(body.phone, 40);
  const businessName = sanitizeText(body.businessName, 120);

  if (!fullName || !phone || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { success: false, error: 'Apna naam, sahi email aur phone/WhatsApp number daalo.' },
      { status: 400, headers: rate.headers }
    );
  }
  if (body.consentAgreed !== true) {
    return NextResponse.json(
      { success: false, error: 'Submit karne se pehle neeche wala permission box tick karo.' },
      { status: 400, headers: rate.headers }
    );
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return NextResponse.json(
      {
        success: false,
        error:
          'Sorry, abhi aapki details save nahi ho paayi — hum tak nahi pahunchi hain. WhatsApp par bhej do, taaki kuch khoye nahi.',
      },
      { status: 503, headers: rate.headers }
    );
  }

  const referenceId = `SMX-DISC-${Math.floor(100000 + Math.random() * 900000)}`;
  const submittedAt = new Date().toISOString();
  const summaryLines = [
    '[Client Discovery Questionnaire]',
    `Reference: ${referenceId}`,
    businessName ? `Business: ${businessName}` : '',
    sanitizeText(body.businessCategory, 120) ? `Category: ${sanitizeText(body.businessCategory, 120)}` : '',
    textList(body.objectives) ? `Objectives: ${textList(body.objectives)}` : '',
    textList(body.selectedPages) ? `Pages: ${textList(body.selectedPages)}` : '',
    textList(body.selectedFeatures) ? `Features: ${textList(body.selectedFeatures)}` : '',
    sanitizeText(body.budgetTier, 120) ? `Budget: ${sanitizeText(body.budgetTier, 120)}` : '',
    sanitizeText(body.desiredLaunchTimeline, 120)
      ? `Timeline: ${sanitizeText(body.desiredLaunchTimeline, 120)}`
      : '',
    sanitizeText(body.existingWebsiteUrl, 255)
      ? `Current website: ${sanitizeText(body.existingWebsiteUrl, 255)}`
      : '',
    sanitizeText(body.additionalNotes, 1000) ? `Notes: ${sanitizeText(body.additionalNotes, 1000)}` : '',
  ].filter(Boolean);

  const { error } = await client.from('client_inquiries').upsert(
    {
      id: `lead-discovery-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      full_name: fullName,
      business_name: businessName || fullName,
      phone,
      whatsapp: phone,
      email,
      city: sanitizeText(body.location, 100) || 'Discovery Questionnaire',
      service_required: 'Client Discovery Questionnaire',
      message: sanitizeText(summaryLines.join('\n'), 2500),
      status: 'new',
      priority: 'high',
      notes: `Source: client_discovery_questionnaire\nReference: ${referenceId}`,
      created_at: submittedAt,
    },
    { onConflict: 'id' }
  );

  if (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          'Sorry, abhi aapki details save nahi ho paayi — hum tak nahi pahunchi hain. Connection check karke phir try karo, ya WhatsApp par bhej do.',
      },
      { status: 500, headers: rate.headers }
    );
  }

  return NextResponse.json(
    { success: true, referenceId, submittedAt, dbPersisted: true },
    { headers: rate.headers }
  );
}

export async function OPTIONS(request: NextRequest) {
  const rate = applyRateLimits(request, RATE_LIMITS);
  if (rate.response) return rate.response;
  return new NextResponse(null, {
    status: 204,
    headers: { ...rate.headers, Allow: 'POST, OPTIONS' },
  });
}
