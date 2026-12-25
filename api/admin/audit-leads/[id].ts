// Vercel Serverless Function: /api/admin/audit-leads/[id]
import {
  getUserScopedSupabase,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from '../../_supabase';

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'PATCH, DELETE, OPTIONS', false);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const rawId = Array.isArray(req.query?.id) ? req.query.id[0] : req.query?.id;
  const id = sanitizeText(String(rawId || ''), 80);
  if (!id) {
    return res.status(400).json({ success: false, error: 'Missing audit lead ID.' });
  }

  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return res.status(401).json({ success: false, error: auth.error });
  }

  const db = getUserScopedSupabase(auth.token);
  if (!db) {
    return res.status(503).json({
      success: false,
      error: 'Supabase is not configured on the server.',
    });
  }

  if (req.method === 'PATCH') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body.status) updates.status = sanitizeText(body.status, 30);
    if (body.clientNotes !== undefined) updates.message = sanitizeText(body.clientNotes, 2000);

    if (body.priority) {
      const { data: existing } = await db
        .from('audit_leads')
        .select('data')
        .eq('id', id)
        .maybeSingle();
      const prevData = existing?.data && typeof existing.data === 'object' ? existing.data : {};
      updates.data = { ...prevData, priority: sanitizeText(body.priority, 30) };
    }

    const { error } = await db.from('audit_leads').update(updates).eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true });
  }

  if (req.method === 'DELETE') {
    const { error } = await db.from('audit_leads').delete().eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}
