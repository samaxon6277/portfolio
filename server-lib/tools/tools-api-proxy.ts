// Helper module (outside /api): server-side API key vault & proxy for API-backed image tools.
// Handles:
// - GET    /api/tools?toolAction=status        -> public non-secret visibility + key-present booleans
// - GET    /api/tools?toolAction=api-keys      -> admin-only masked key metadata (never raw keys)
// - POST   /api/tools?toolAction=api-keys      -> admin-only save/replace provider + API key
// - DELETE /api/tools?toolAction=api-keys      -> admin-only remove API key
// - POST   /api/tools?toolAction=process-image -> executes configured provider server-side
import {
  extractBearerToken,
  extractConfigData,
  getServerSupabase,
  getUserScopedSupabase,
  sanitizeText,
  setCorsHeaders,
} from '../supabase.js';

export const API_REQUIRED_TOOL_IDS = ['bg-remover', 'upscaler', 'vectorizer'] as const;
export type ApiRequiredToolId = (typeof API_REQUIRED_TOOL_IDS)[number];

const ALLOWED_PROVIDERS: Record<ApiRequiredToolId, string[]> = {
  'bg-remover': ['remove.bg', 'clipdrop', 'custom'],
  upscaler: ['clipdrop', 'stability', 'custom'],
  vectorizer: ['vectorizer.ai', 'custom'],
};

interface StoredToolKeyEntry {
  provider: string;
  apiKey: string;
  endpointUrl?: string;
  updatedAt: string;
}

type StoredToolKeysMap = Partial<Record<ApiRequiredToolId, StoredToolKeyEntry>>;

function isApiRequiredToolId(val: unknown): val is ApiRequiredToolId {
  return typeof val === 'string' && (API_REQUIRED_TOOL_IDS as readonly string[]).includes(val);
}

function parseJsonBody(body: any): any {
  if (typeof body !== 'string') return body && typeof body === 'object' ? body : {};
  try {
    return JSON.parse(body || '{}');
  } catch {
    return {};
  }
}

function isSafeHttpsEndpoint(rawUrl: string): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '0.0.0.0') return false;
    if (host.endsWith('.local') || host.endsWith('.internal')) return false;
    if (/^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function maskSecretKey(secret: string): string {
  const clean = String(secret || '').trim();
  if (!clean) return '';
  if (clean.length <= 6) return '••••••';
  return `${clean.slice(0, 3)}${'•'.repeat(Math.min(12, clean.length - 6))}${clean.slice(-3)}`;
}

async function requireStrictAdminAuth(req: any): Promise<{
  ok: boolean;
  token?: string;
  userId?: string;
  status?: number;
  error?: string;
}> {
  const token = extractBearerToken(req);
  if (!token) {
    return {
      ok: false,
      status: 401,
      error: 'Please sign in to the Admin Panel to manage tool API keys.',
    };
  }
  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return {
      ok: false,
      status: 503,
      error: 'Server storage is not configured yet.',
    };
  }
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) {
    return {
      ok: false,
      status: 401,
      error: 'Your admin session has expired. Please sign in again.',
    };
  }
  return { ok: true, token, userId: data.user.id };
}

async function readStoredKeys(db: any): Promise<StoredToolKeysMap> {
  if (!db) return {};
  try {
    const { data, error } = await db
      .from('site_settings')
      .select('*')
      .eq('id', 'tool_api_keys')
      .maybeSingle();
    if (error || !data) return {};
    const payload = extractConfigData(data);
    return payload && typeof payload === 'object' ? (payload as StoredToolKeysMap) : {};
  } catch {
    return {};
  }
}

function toPublicMaskedList(map: StoredToolKeysMap) {
  return API_REQUIRED_TOOL_IDS.map((toolId) => {
    const entry = map[toolId];
    const hasKey = Boolean(entry?.apiKey && entry.apiKey.trim());
    return {
      toolId,
      provider: entry?.provider || ALLOWED_PROVIDERS[toolId][0],
      endpointUrl: entry?.endpointUrl || '',
      configured: hasKey,
      maskedKey: hasKey ? maskSecretKey(entry!.apiKey) : '',
      updatedAt: entry?.updatedAt || null,
    };
  });
}

export async function handleToolsStatus(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, OPTIONS', true);
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed.' });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(200).json({
      success: true,
      visibility: {},
      apiKeyStatus: {
        'bg-remover': false,
        upscaler: false,
        vectorizer: false,
      },
    });
  }

  try {
    const [visRes, keysRes] = await Promise.all([
      client.from('site_settings').select('*').eq('id', 'tools_visibility').maybeSingle(),
      client.from('site_settings').select('*').eq('id', 'tool_api_keys').maybeSingle(),
    ]);

    const visRaw = extractConfigData(visRes.data);
    const keysRaw = (extractConfigData(keysRes.data) || {}) as StoredToolKeysMap;

    // Never expose raw keys or masked strings publicly — ONLY boolean flags
    return res.status(200).json({
      success: true,
      visibility: visRaw && typeof visRaw === 'object' ? visRaw : {},
      apiKeyStatus: {
        'bg-remover': Boolean(keysRaw?.['bg-remover']?.apiKey?.trim()),
        upscaler: Boolean(keysRaw?.upscaler?.apiKey?.trim()),
        vectorizer: Boolean(keysRaw?.vectorizer?.apiKey?.trim()),
      },
    });
  } catch {
    return res.status(200).json({
      success: true,
      visibility: {},
      apiKeyStatus: {
        'bg-remover': false,
        upscaler: false,
        vectorizer: false,
      },
    });
  }
}

export async function handleManageApiKeys(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, POST, DELETE, OPTIONS', false);
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const auth = await requireStrictAdminAuth(req);
  if (!auth.ok || !auth.token) {
    return res.status(auth.status || 401).json({ success: false, error: auth.error || 'Please sign in to the Admin Panel.' });
  }

  const db = getUserScopedSupabase(auth.token);
  if (!db) {
    return res.status(503).json({ success: false, error: 'Database connection is unavailable.' });
  }

  if (req.method === 'GET') {
    const stored = await readStoredKeys(db);
    return res.status(200).json({
      success: true,
      keys: toPublicMaskedList(stored),
    });
  }

  if (req.method === 'POST') {
    const body = parseJsonBody(req.body);
    const toolId = body?.toolId;
    if (!isApiRequiredToolId(toolId)) {
      return res.status(400).json({ success: false, error: 'Please choose a valid tool.' });
    }

    const provider = sanitizeText(body?.provider, 60).toLowerCase() || ALLOWED_PROVIDERS[toolId][0];
    if (!ALLOWED_PROVIDERS[toolId].includes(provider)) {
      return res.status(400).json({ success: false, error: 'Please select a supported provider.' });
    }

    const endpointUrlRaw = sanitizeText(body?.endpointUrl || '', 300);
    if (provider === 'custom' && !isSafeHttpsEndpoint(endpointUrlRaw)) {
      return res.status(400).json({
        success: false,
        error: 'Custom providers require a valid public https:// endpoint address.',
      });
    }

    const existing = await readStoredKeys(db);
    const newKey = typeof body?.apiKey === 'string' ? body.apiKey.trim() : '';
    const finalKey = newKey || existing[toolId]?.apiKey || '';

    if (!finalKey) {
      return res.status(400).json({
        success: false,
        error: 'Please paste an API key before saving.',
      });
    }

    if (finalKey.length > 500) {
      return res.status(400).json({
        success: false,
        error: 'That API key looks too long. Please check it and try again.',
      });
    }

    const nowIso = new Date().toISOString();
    const nextMap: StoredToolKeysMap = {
      ...existing,
      [toolId]: {
        provider,
        apiKey: finalKey,
        endpointUrl: provider === 'custom' ? endpointUrlRaw : '',
        updatedAt: nowIso,
      },
    };

    const { error } = await db.from('site_settings').upsert(
      {
        id: 'tool_api_keys',
        key: 'tool_api_keys',
        value: nextMap,
        data: nextMap,
        updated_at: nowIso,
      },
      { onConflict: 'id' }
    );

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Could not save the API key right now. Please try again.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'API key saved securely on the server.',
      keys: toPublicMaskedList(nextMap),
    });
  }

  if (req.method === 'DELETE') {
    const body = parseJsonBody(req.body);
    const rawToolId = body?.toolId || req?.query?.toolId;
    if (!isApiRequiredToolId(rawToolId)) {
      return res.status(400).json({ success: false, error: 'Please specify a valid tool.' });
    }

    const existing = await readStoredKeys(db);
    const nextMap: StoredToolKeysMap = { ...existing };
    delete nextMap[rawToolId];
    const nowIso = new Date().toISOString();

    const { error } = await db.from('site_settings').upsert(
      {
        id: 'tool_api_keys',
        key: 'tool_api_keys',
        value: nextMap,
        data: nextMap,
        updated_at: nowIso,
      },
      { onConflict: 'id' }
    );

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Could not remove the API key right now. Please try again.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'API key removed. This tool will stay in maintenance mode until a new key is saved.',
      keys: toPublicMaskedList(nextMap),
    });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed.' });
}

function decodeDataUrl(dataUrl: string): { buffer: Buffer; mimeType: string } | null {
  const match = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(mimeType)) return null;
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > 8 * 1024 * 1024) return null;
  return { buffer, mimeType: mimeType === 'image/jpg' ? 'image/jpeg' : mimeType };
}

export async function handleProcessImageTool(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS', true);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed.' });
  }

  const body = parseJsonBody(req.body);
  const toolId = body?.toolId;
  if (!isApiRequiredToolId(toolId)) {
    return res.status(400).json({ success: false, error: 'Invalid image tool requested.' });
  }

  const decoded = decodeDataUrl(body?.imageDataUrl);
  if (!decoded) {
    return res.status(400).json({
      success: false,
      error: 'Please upload a valid PNG, JPG, or WebP image under 8 MB.',
    });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(503).json({
      success: false,
      error: 'This tool is currently under maintenance because its processing service is not set up yet.',
    });
  }

  const [visRes, keysRes] = await Promise.all([
    client.from('site_settings').select('*').eq('id', 'tools_visibility').maybeSingle(),
    client.from('site_settings').select('*').eq('id', 'tool_api_keys').maybeSingle(),
  ]);

  const visMap = (extractConfigData(visRes.data) || {}) as Record<string, any>;
  if (visMap?.[toolId]?.enabled !== true) {
    return res.status(503).json({
      success: false,
      error: 'This tool is currently switched off for maintenance.',
    });
  }

  const keysMap = (extractConfigData(keysRes.data) || {}) as StoredToolKeysMap;
  const entry = keysMap?.[toolId];
  if (!entry?.apiKey?.trim()) {
    return res.status(503).json({
      success: false,
      error: 'This tool requires a processing API key before it can run. Please check back later.',
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const ext = decoded.mimeType === 'image/png' ? 'png' : decoded.mimeType === 'image/webp' ? 'webp' : 'jpg';
    const blob = new Blob([new Uint8Array(decoded.buffer)], { type: decoded.mimeType });
    const form = new FormData();

    let resp: Response;

    if (entry.provider === 'custom') {
      if (!isSafeHttpsEndpoint(entry.endpointUrl || '')) {
        clearTimeout(timer);
        return res.status(503).json({
          success: false,
          error: 'The configured service address is not valid. Please check Admin API Keys settings.',
        });
      }
      form.append('image', blob, `upload.${ext}`);
      form.append('toolId', toolId);
      resp = await fetch(entry.endpointUrl!, {
        method: 'POST',
        headers: { Authorization: `Bearer ${entry.apiKey}` },
        body: form,
        signal: controller.signal,
      });
    } else if (toolId === 'bg-remover' && entry.provider === 'remove.bg') {
      form.append('image_file', blob, `upload.${ext}`);
      form.append('size', 'auto');
      resp = await fetch('https://api.remove.bg/v1.0/removebg', {
        method: 'POST',
        headers: { 'X-Api-Key': entry.apiKey },
        body: form,
        signal: controller.signal,
      });
    } else if (toolId === 'bg-remover' && entry.provider === 'clipdrop') {
      form.append('image_file', blob, `upload.${ext}`);
      resp = await fetch('https://clipdrop-api.co/remove-background/v1', {
        method: 'POST',
        headers: { 'x-api-key': entry.apiKey },
        body: form,
        signal: controller.signal,
      });
    } else if (toolId === 'upscaler' && entry.provider === 'clipdrop') {
      const targetWidth = Math.min(4096, Math.max(512, Number(body?.options?.targetWidth) || 2048));
      const targetHeight = Math.min(4096, Math.max(512, Number(body?.options?.targetHeight) || 2048));
      form.append('image_file', blob, `upload.${ext}`);
      form.append('target_width', String(targetWidth));
      form.append('target_height', String(targetHeight));
      resp = await fetch('https://clipdrop-api.co/image-upscaling/v1/upscale', {
        method: 'POST',
        headers: { 'x-api-key': entry.apiKey },
        body: form,
        signal: controller.signal,
      });
    } else if (toolId === 'upscaler' && entry.provider === 'stability') {
      form.append('image', blob, `upload.${ext}`);
      form.append('output_format', 'png');
      resp = await fetch('https://api.stability.ai/v2beta/stable-image/upscale/fast', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${entry.apiKey}`,
          Accept: 'image/*',
        },
        body: form,
        signal: controller.signal,
      });
    } else if (toolId === 'vectorizer' && entry.provider === 'vectorizer.ai') {
      form.append('image', blob, `upload.${ext}`);
      const authHeader = entry.apiKey.includes(':')
        ? `Basic ${Buffer.from(entry.apiKey).toString('base64')}`
        : `Bearer ${entry.apiKey}`;
      resp = await fetch('https://vectorizer.ai/api/v1/vectorize', {
        method: 'POST',
        headers: { Authorization: authHeader },
        body: form,
        signal: controller.signal,
      });
    } else {
      clearTimeout(timer);
      return res.status(503).json({
        success: false,
        error: 'This provider is not configured for the selected tool.',
      });
    }

    clearTimeout(timer);

    if (!resp.ok) {
      return res.status(502).json({
        success: false,
        error: 'The image processing service could not finish this request right now. Please try another image or try again shortly.',
      });
    }

    const contentType = (resp.headers.get('content-type') || '').toLowerCase();
    if (toolId === 'vectorizer' || contentType.includes('svg')) {
      const svgText = await resp.text();
      return res.status(200).json({
        success: true,
        outputType: 'svg',
        svg: svgText,
      });
    }

    const outArrayBuffer = await resp.arrayBuffer();
    const outMime = contentType.startsWith('image/') ? contentType.split(';')[0] : 'image/png';
    const outDataUrl = `data:${outMime};base64,${Buffer.from(outArrayBuffer).toString('base64')}`;

    return res.status(200).json({
      success: true,
      outputType: 'image',
      mimeType: outMime,
      dataUrl: outDataUrl,
    });
  } catch (e: any) {
    clearTimeout(timer);
    return res.status(504).json({
      success: false,
      error:
        e?.name === 'AbortError'
          ? 'Processing took too long. Please try a smaller image and try again.'
          : 'Could not reach the image processing service right now. Please try again shortly.',
    });
  }
}
