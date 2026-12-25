// Consolidated Vercel Serverless Function: /api/admin-audit-leads
// Handles:
// - GET    /api/admin/audit-leads      (list all audit leads)
// - PATCH  /api/admin/audit-leads/:id  (update status / notes / priority)
// - DELETE /api/admin/audit-leads/:id  (delete audit lead)
import {
  getUserScopedSupabase,
  mapAuditLeadRow,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from './_supabase';

function parseUrl(req: any): URL {
  try {
    return new URL(String(req?.url || '/'), 'http://localhost');
  } catch {
    return new URL('/', 'http://localhost');
  }
}

function getLeadId(req: any, url: URL): string {
  const rawId = req?.query?.id;
  if (Array.isArray(rawId) && rawId[0]) {
    return sanitizeText(String(rawId[0]), 80);
  }
  if (rawId !== undefined && rawId !== null && String(rawId).trim() !== '') {
    return sanitizeText(String(rawId), 80);
  }
  const queryParam = url.searchParams.get('id');
  if (queryParam) {
    return sanitizeText(queryParam, 80);
  }
  const pathMatch = url.pathname.match(/^\/api\/admin\/audit-leads\/([^/?#]+)/);
  if (pathMatch) {
    return sanitizeText(decodeURIComponent(pathMatch[1]), 80);
  }
  return '';
}

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, PATCH, DELETE, OPTIONS', false);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const url = parseUrl(req);
  const id = getLeadId(req, url);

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

  if (req.method === 'GET') {
    if (id) {
      const { data, error } = await db
        .from('audit_leads')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) {
        return res.status(500).json({ success: false, error: error.message });
      }
      if (!data) {
        return res.status(404).json({ success: false, error: 'Audit lead not found.' });
      }
      return res.status(200).json({ success: true, lead: mapAuditLeadRow(data) });
    }

    const { data, error } = await db
      .from('audit_leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    const leads = (data || []).map(mapAuditLeadRow);
    return res.status(200).json({ success: true, leads });
  }

  if (req.method === 'PATCH') {
    if (!id) {
      return res.status(400).json({ success: false, error: 'Missing audit lead ID.' });
    }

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
    if (!id) {
      return res.status(400).json({ success: false, error: 'Missing audit lead ID.' });
    }

    const { error } = await db.from('audit_leads').delete().eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}
