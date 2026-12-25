// Vercel Serverless Function: /api/upload-logo
// Uploads brand logo directly to Supabase Storage (`samaxon-media` bucket)
// Prefers server-side SUPABASE_SERVICE_ROLE_KEY so authenticated admins succeed even with locked Storage RLS.
import {
  getServerSupabase,
  getUserScopedSupabase,
  setCorsHeaders,
  verifyAdminRequest,
} from '../server-lib/supabase';

const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/gif': 'gif',
};

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS', false);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { configured } = getServerSupabase();
  if (!configured) {
    return res.status(503).json({
      success: false,
      error:
        'Supabase is not configured on the server. Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (and optional server-only SUPABASE_SERVICE_ROLE_KEY).',
    });
  }

  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return res.status(401).json({ success: false, error: auth.error });
  }

  const db = getUserScopedSupabase(auth.token);
  if (!db) {
    return res.status(503).json({ success: false, error: 'Supabase client unavailable.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const contentType = String(body.contentType || '').toLowerCase().trim();
  const ext = ALLOWED_TYPES[contentType];
  if (!ext) {
    return res.status(400).json({
      success: false,
      error: 'Unsupported image format. Please upload PNG, WebP, JPG, SVG, or GIF.',
    });
  }

  const rawBase64 = String(body.base64Data || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!rawBase64) {
    return res.status(400).json({ success: false, error: 'Missing image data.' });
  }

  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
    return res.status(400).json({ success: false, error: 'Logo image must be between 1 byte and 2MB.' });
  }

  const filePath = `brand/samaxon-logo-${Date.now()}.${ext}`;
  const { error: uploadError } = await db.storage
    .from('samaxon-media')
    .upload(filePath, buffer, {
      cacheControl: '31536000',
      contentType,
      upsert: true,
    });

  if (uploadError) {
    return res.status(403).json({
      success: false,
      error: `Storage upload to "samaxon-media" failed: ${uploadError.message}`,
    });
  }

  const { data: pubData } = db.storage.from('samaxon-media').getPublicUrl(filePath);
  if (!pubData?.publicUrl) {
    return res.status(500).json({
      success: false,
      error: 'Uploaded to samaxon-media, but no public URL was returned. Make sure the bucket is set to Public.',
    });
  }

  return res.status(200).json({
    success: true,
    publicUrl: pubData.publicUrl,
    path: filePath,
  });
}
