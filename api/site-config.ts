// Consolidated Vercel Serverless Function: /api/site-config
// Handles:
// - /api/site-config/:key  (GET, POST)
// - /api/chat-config       (GET, POST)
// - /api/site-updates      (GET)
import {
  extractConfigData,
  getServerSupabase,
  getUserScopedSupabase,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from './_supabase';
import { DEFAULT_CHAT_CONFIG } from '../src/utils/chatFaqData';
import { CODEBASE_RELEASES } from '../src/data/codebaseReleases';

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

function parseUrl(req: any): URL {
  try {
    return new URL(String(req?.url || '/'), 'http://localhost');
  } catch {
    return new URL('/', 'http://localhost');
  }
}

function getQueryParam(req: any, url: URL, name: string): string {
  const raw = req?.query?.[name];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
    return String(raw).trim();
  }
  return String(url.searchParams.get(name) || '').trim();
}

function parseJsonBody(body: any, fallback: any) {
  if (typeof body !== 'string') return body;
  try {
    return JSON.parse(body || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

async function handleSiteUpdates(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  return res.status(200).json({
    success: true,
    latestUpdate: CODEBASE_RELEASES[0] || null,
    releases: CODEBASE_RELEASES,
    serverTime: new Date().toISOString(),
  });
}

async function handleChatConfig(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS', req.method === 'GET');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(503).json({
      success: false,
      error: 'Supabase is not configured on the server.',
    });
  }

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const { data, error } = await client
      .from('site_settings')
      .select('*')
      .eq('id', 'chat_config')
      .maybeSingle();

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    const stored = extractConfigData(data);
    const merged = {
      ...DEFAULT_CHAT_CONFIG,
      ...(stored && typeof stored === 'object' ? stored : {}),
      faqs: Array.isArray(stored?.faqs) ? stored.faqs : DEFAULT_CHAT_CONFIG.faqs,
    };

    return res.status(200).json({ success: true, config: merged, data: merged });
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

    const body = parseJsonBody(req.body, {}) || {};
    if (typeof body.enabled !== 'boolean' || !Array.isArray(body.faqs)) {
      return res.status(400).json({ success: false, error: 'Invalid chat configuration payload.' });
    }

    const nowIso = new Date().toISOString();
    const sanitizedFaqs = body.faqs
      .slice(0, 100)
      .map((f: any, idx: number) => ({
        id: sanitizeText(f.id, 60) || `faq-${Date.now()}-${idx}`,
        category: sanitizeText(f.category, 40) || 'General',
        question: sanitizeText(f.question, 220),
        keywords: Array.isArray(f.keywords)
          ? f.keywords.map((k: any) => sanitizeText(String(k), 60)).filter(Boolean).slice(0, 30)
          : [],
        answerEn: sanitizeText(f.answerEn, 1200),
        answerHinglish: sanitizeText(f.answerHinglish, 1200),
        answerHi: sanitizeText(f.answerHi, 1200),
        enabled: typeof f.enabled === 'boolean' ? f.enabled : true,
        showAsQuickChip: Boolean(f.showAsQuickChip),
        quickChipLabel: sanitizeText(f.quickChipLabel, 40) || undefined,
        ctaLabel: sanitizeText(f.ctaLabel, 60) || undefined,
        ctaPath: sanitizeText(f.ctaPath, 120) || undefined,
        priority: typeof f.priority === 'number' ? f.priority : 5,
      }))
      .filter((f: any) => f.question && f.answerEn);

    const nextConfig = {
      enabled: body.enabled,
      widgetTitle: sanitizeText(body.widgetTitle, 60) || DEFAULT_CHAT_CONFIG.widgetTitle,
      widgetSubtitle: sanitizeText(body.widgetSubtitle, 100) || DEFAULT_CHAT_CONFIG.widgetSubtitle,
      welcomeEn: sanitizeText(body.welcomeEn, 500) || DEFAULT_CHAT_CONFIG.welcomeEn,
      welcomeHinglish:
        sanitizeText(body.welcomeHinglish, 500) || DEFAULT_CHAT_CONFIG.welcomeHinglish,
      welcomeHi: sanitizeText(body.welcomeHi, 500) || DEFAULT_CHAT_CONFIG.welcomeHi,
      fallbackEn: sanitizeText(body.fallbackEn, 500) || DEFAULT_CHAT_CONFIG.fallbackEn,
      fallbackHinglish:
        sanitizeText(body.fallbackHinglish, 500) || DEFAULT_CHAT_CONFIG.fallbackHinglish,
      fallbackHi: sanitizeText(body.fallbackHi, 500) || DEFAULT_CHAT_CONFIG.fallbackHi,
      faqs: sanitizedFaqs,
      updatedAt: nowIso,
    };

    const { error } = await db.from('site_settings').upsert(
      {
        id: 'chat_config',
        key: 'chat_config',
        value: nextConfig,
        data: nextConfig,
        updated_at: nowIso,
      },
      { onConflict: 'id' }
    );
    if (error) {
      return res.status(500).json({ success: false, savedToServer: false, error: error.message });
    }

    try {
      await db.from('chat_config').upsert(
        {
          id: 'default',
          key: 'chat_config',
          title: 'Prepared-Answer Chat Config',
          value: nextConfig,
          data: nextConfig,
          config: nextConfig,
          is_published: nextConfig.enabled,
          is_active: nextConfig.enabled,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      );
      await db.from('samaxon_chat_faqs').upsert(
        {
          id: 'all_faqs',
          key: 'faqs',
          title: 'Chat FAQ Entries',
          value: sanitizedFaqs,
          data: sanitizedFaqs,
          config: { enabled: nextConfig.enabled, count: sanitizedFaqs.length },
          is_published: nextConfig.enabled,
          is_active: nextConfig.enabled,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      );
    } catch {
      // Non-blocking mirror failure
    }

    return res.status(200).json({
      success: true,
      savedToServer: true,
      config: nextConfig,
      data: nextConfig,
    });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}

async function handleSiteConfigKey(req: any, res: any, key: string) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS', req.method === 'GET');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const meta = ALLOWED_KEYS.get(key);
  if (!meta) {
    return res.status(404).json({ success: false, error: `Unknown site config key: ${key}` });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(503).json({
      success: false,
      error:
        'Supabase is not configured on the server (set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY).',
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

    const body = parseJsonBody(req.body, null);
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
        error:
          'Logo must be uploaded to Supabase Storage (samaxon-media) instead of saving a base64 data URL.',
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

export default async function handler(req: any, res: any) {
  const url = parseUrl(req);
  const pathname = url.pathname;
  let resource = getQueryParam(req, url, 'resource').toLowerCase();

  if (!resource) {
    if (pathname.startsWith('/api/chat-config')) {
      resource = 'chat-config';
    } else if (pathname.startsWith('/api/site-updates')) {
      resource = 'site-updates';
    } else {
      resource = 'site-config';
    }
  }

  if (resource === 'chat-config') {
    return handleChatConfig(req, res);
  }
  if (resource === 'site-updates') {
    return handleSiteUpdates(req, res);
  }

  let key = getQueryParam(req, url, 'key');
  if (!key) {
    const match = pathname.match(/^\/api\/site-config\/([^/?#]+)/);
    if (match) key = decodeURIComponent(match[1]);
  }
  return handleSiteConfigKey(req, res, key);
}
