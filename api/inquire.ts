// Vercel Serverless Function: /api/inquire
import { getServerSupabase, sanitizeText, setCorsHeaders } from './_supabase';

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS', true);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(503).json({
      success: false,
      error: 'Supabase is not configured on the server.',
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const name = sanitizeText(body.name || body.full_name, 100);
  const business = sanitizeText(body.business || body.business_name, 120);
  const phone = sanitizeText(body.phone || body.whatsapp, 40);
  const email = sanitizeText(body.email, 120);
  const city = sanitizeText(body.city, 100);
  const serviceNeeded = sanitizeText(body.serviceNeeded || body.service_required, 120) || '48h Live Demo Inquiry';
  const message = sanitizeText(body.message || body.description, 2500);
  const budget = sanitizeText(body.budget, 60);
  const source = sanitizeText(body.source, 60) || 'Website Inquiry';

  if (!name || (!phone && !email)) {
    return res.status(400).json({
      success: false,
      error: 'Please provide your name and at least a phone/WhatsApp number or email address.',
    });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  const leadId =
    typeof body.id === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(body.id)
      ? body.id
      : `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const nowIso = new Date().toISOString();
  const { error } = await client.from('client_inquiries').upsert(
    {
      id: leadId,
      full_name: name,
      business_name: business || name,
      phone,
      whatsapp: phone,
      email,
      city: city || source,
      service_required: serviceNeeded,
      message: budget ? `${message}\nBudget: ${budget}`.trim() : message,
      status: 'new',
      priority: sanitizeText(body.priority, 20) || 'medium',
      notes: `Source: ${source}`,
      created_at: nowIso,
    },
    { onConflict: 'id' }
  );

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({
    success: true,
    leadId,
    dbPersisted: true,
    message: 'Your inquiry has been received and saved.',
  });
}
