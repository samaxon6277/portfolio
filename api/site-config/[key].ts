// Vercel Serverless Function: /api/site-config/[key]
import {
  extractConfigData,
  getServerSupabase,
  getUserScopedSupabase,
  setCorsHeaders,
  verifyAdminRequest,
} from '../_supabase';

const ALLOWED_KEYS = new Map<
  string,
  { dedicatedTable?: string; dedicatedRowId?: string; extraField?: 'brand' | 'settings' }
>([
  ['brand', { extraField: 'brand' }],
  ['announcement', { dedicatedTable: 'samaxon_announcements', dedicatedRowId: 'primary' }],
  ['pricing', { dedicatedTable: 'pricing_plans', dedicatedRowId: 'active_plans' }],
  [
    'website_settings',
    { dedicatedTable: 'website_settings', dedicatedRowId: 'default', extraField: 'settings' },
  ],
  ['chat_config', { dedicatedTable: 'chat_config', dedicatedRowId: 'default' }],
]);

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS', req.method === 'GET');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const rawKey = Array.isArray(req.query?.key) ? req.query.key[0] : req.query?.key;
  const key = String(rawKey || '').trim();
  const meta = ALLOWED_KEYS.get(key);
  if (!meta) {
    return res.status(404).json({ success: false, error: `Unknown site config key: ${key}` });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(503).json({
      success: false,
      error: 'Supabase is not configured on the server (set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY).',
    });
  }

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const { data, error } = await client
      .from('site_settings')
      .select('*')
      .eq('id', key)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    let payload = extractConfigData(data);

    if (payload === null && meta.dedicatedTable) {
      const { data: ded } = await client
        .from(meta.dedicatedTable)
        .select('*')
        .eq('id', meta.dedicatedRowId || key)
        .maybeSingle();
      payload = extractConfigData(ded);
    }

    return res.status(200).json({ success: true, key, data: payload ?? null });
  }

  if (req.method === 'POST') {
    const auth = await verifyAdminRequest(req);
    if (!auth.ok) {
      return res.status(401).json({ success: false, error: auth.error });
    }
    const db = getUserScopedSupabase(auth.token);
    if (!db) {
      return res.status(503).json({ success: false, error: 'Supabase client unavailable.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || 'null') : req.body;
    if (body === undefined || body === null || (key === 'pricing' && !Array.isArray(body))) {
      return res.status(400).json({ success: false, error: 'Invalid config payload.' });
    }

    if (
      key === 'brand' &&
      typeof body.logoUrl === 'string' &&
      body.logoUrl.trim().startsWith('data:')
    ) {
      return res.status(400).json({
        success: false,
        error: 'Logo must be uploaded to Supabase Storage (samaxon-media) instead of saving a base64 data URL.',
      });
    }

    const nowIso = new Date().toISOString();
    const row: Record<string, any> = {
      id: key,
      key,
      value: body,
      data: body,
      updated_at: nowIso,
    };
    if (meta.extraField === 'brand') {
      row.brand = body;
      if (typeof body.logoUrl === 'string') row.logo_url = body.logoUrl;
      if (typeof body.brandName === 'string') row.site_name = body.brandName;
    }
    if (meta.extraField === 'settings') {
      row.settings = body;
      if (typeof body.logoUrl === 'string' && !body.logoUrl.startsWith('data:')) {
        row.logo_url = body.logoUrl;
      }
      if (typeof body.brandName === 'string') row.site_name = body.brandName;
    }

    const { error } = await db.from('site_settings').upsert(row, { onConflict: 'id' });
    if (error) {
      return res.status(500).json({
        success: false,
        savedToServer: false,
        error: error.message,
      });
    }

    if (meta.dedicatedTable) {
      try {
        await db.from(meta.dedicatedTable).upsert(
          {
            id: meta.dedicatedRowId || key,
            key,
            title: key,
            value: body,
            data: body,
            config: body,
            is_published: true,
            is_active: true,
            updated_at: nowIso,
          },
          { onConflict: 'id' }
        );
      } catch {
        // Non-blocking mirror failure
      }
    }

    return res.status(200).json({
      success: true,
      savedToServer: true,
      key,
      data: body,
    });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}
