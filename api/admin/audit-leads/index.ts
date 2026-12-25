// Vercel Serverless Function: /api/admin/audit-leads
import {
  getUserScopedSupabase,
  mapAuditLeadRow,
  setCorsHeaders,
  verifyAdminRequest,
} from '../../_supabase';

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, OPTIONS', false);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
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
