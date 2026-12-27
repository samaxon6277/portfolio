// Consolidated Vercel Serverless Function: /api/site-config
// Handles:
// - GET/POST /api/site-config/:key
// - POST     /api/upload-logo
// - GET/POST /api/chat-config
// - GET      /api/site-updates
// - GET/POST /api/lead-alerts/config
// - POST     /api/lead-alerts/test
import {
  extractConfigData,
  getServerSupabase,
  getUserScopedSupabase,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from '../server-lib/supabase.js';
import { DEFAULT_CHAT_CONFIG } from '../src/utils/chatFaqData.js';
import { CODEBASE_RELEASES } from '../src/data/codebaseReleases.js';

// Inlined so the serverless function never pulls in browser-side Supabase client helpers.
const DEFAULT_LEAD_ALERT_CONFIG = {
  enabled: true,
  destinationEmail: 'samaxonofficial@gmail.com',
  destinationWhatsApp: '+91 80768 74034',
  soundEnabled: true,
  inAdminToastEnabled: true,
  notifyOnContact: true,
  notifyOnAudit: true,
  notifyOnService: true,
  notifyOnPartner: true,
  updatedAt: '',
};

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
  ['services', {}],
  ['portfolio', {}],
  ['tools_visibility', {}],
  ['legal_pages', {}],
  ['tools_copy', {}],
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

function getLeadAlertChannelStatus() {
  return {
    inAdminRealtime: true,
    whatsAppOneTap: true,
    emailResendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.LEAD_ALERT_FROM_EMAIL),
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    webhookConfigured: Boolean(process.env.LEAD_ALERT_WEBHOOK_URL),
  };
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

async function handleLeadAlertsConfig(req: any, res: any) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS', false);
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
    const { data } = await client
      .from('lead_alert_config')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    let stored = extractConfigData(data);
    if (!stored) {
      const { data: ss } = await client
        .from('site_settings')
        .select('*')
        .eq('id', 'lead_alert_config')
        .maybeSingle();
      stored = extractConfigData(ss);
    }

    const merged = {
      ...DEFAULT_LEAD_ALERT_CONFIG,
      ...(stored && typeof stored === 'object' ? stored : {}),
    };
    return res.status(200).json({
      success: true,
      config: merged,
      channels: getLeadAlertChannelStatus(),
    });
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
    const nowIso = new Date().toISOString();
    const nextConfig = {
      enabled: typeof body.enabled === 'boolean' ? body.enabled : DEFAULT_LEAD_ALERT_CONFIG.enabled,
      destinationEmail:
        sanitizeText(body.destinationEmail, 120) || DEFAULT_LEAD_ALERT_CONFIG.destinationEmail,
      destinationWhatsApp:
        sanitizeText(body.destinationWhatsApp, 40) || DEFAULT_LEAD_ALERT_CONFIG.destinationWhatsApp,
      soundEnabled:
        typeof body.soundEnabled === 'boolean'
          ? body.soundEnabled
          : DEFAULT_LEAD_ALERT_CONFIG.soundEnabled,
      inAdminToastEnabled:
        typeof body.inAdminToastEnabled === 'boolean'
          ? body.inAdminToastEnabled
          : DEFAULT_LEAD_ALERT_CONFIG.inAdminToastEnabled,
      notifyOnContact:
        typeof body.notifyOnContact === 'boolean'
          ? body.notifyOnContact
          : DEFAULT_LEAD_ALERT_CONFIG.notifyOnContact,
      notifyOnAudit:
        typeof body.notifyOnAudit === 'boolean'
          ? body.notifyOnAudit
          : DEFAULT_LEAD_ALERT_CONFIG.notifyOnAudit,
      notifyOnService:
        typeof body.notifyOnService === 'boolean'
          ? body.notifyOnService
          : DEFAULT_LEAD_ALERT_CONFIG.notifyOnService,
      notifyOnPartner:
        typeof body.notifyOnPartner === 'boolean'
          ? body.notifyOnPartner
          : DEFAULT_LEAD_ALERT_CONFIG.notifyOnPartner,
      updatedAt: nowIso,
    };

    const { error: ssErr } = await db.from('site_settings').upsert(
      {
        id: 'lead_alert_config',
        key: 'lead_alert_config',
        value: nextConfig,
        data: nextConfig,
        updated_at: nowIso,
      },
      { onConflict: 'id' }
    );
    const { error: dedErr } = await db.from('lead_alert_config').upsert(
      {
        id: 'default',
        key: 'lead_alert_config',
        title: 'Lead Alert Preferences',
        value: nextConfig,
        data: nextConfig,
        config: nextConfig,
        is_published: false,
        is_active: nextConfig.enabled,
        updated_at: nowIso,
      },
      { onConflict: 'id' }
    );

    if (ssErr && dedErr) {
      return res.status(500).json({
        success: false,
        savedToServer: false,
        error: dedErr.message || ssErr.message,
      });
    }

    return res.status(200).json({
      success: true,
      savedToServer: true,
      config: nextConfig,
      channels: getLeadAlertChannelStatus(),
    });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}

async function handleLeadAlertsTest(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS', false);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return res.status(401).json({ success: false, error: auth.error });
  }

  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.LEAD_ALERT_FROM_EMAIL);
  const telegramConfigured = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
  const webhookConfigured = Boolean(process.env.LEAD_ALERT_WEBHOOK_URL);

  const channels: any = {
    inAdminRealtime: { sent: true, detail: 'Local admin chime & toast tested' },
    emailResend: {
      sent: false,
      detail: emailConfigured
        ? 'Configured on server (test dispatch runs via full Node server)'
        : 'Not configured (set RESEND_API_KEY and LEAD_ALERT_FROM_EMAIL in Vercel env vars)',
    },
    telegram: {
      sent: false,
      detail: telegramConfigured
        ? 'Configured on server'
        : 'Not configured (set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel env vars)',
    },
    webhook: {
      sent: false,
      detail: webhookConfigured
        ? 'Configured on server'
        : 'Not configured (set LEAD_ALERT_WEBHOOK_URL in Vercel env vars)',
    },
  };

  if (telegramConfigured) {
    try {
      const resp = await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: process.env.TELEGRAM_CHAT_ID,
            text: 'SamaXon Lead Alert Test — serverless alert channel is active.',
          }),
        }
      );
      channels.telegram.sent = resp.ok;
      channels.telegram.detail = resp.ok ? 'Delivered to Telegram' : `HTTP ${resp.status}`;
    } catch {
      channels.telegram.detail = 'Telegram dispatch failed';
    }
  }

  if (emailConfigured && process.env.LEAD_ALERT_TO_EMAIL) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.LEAD_ALERT_FROM_EMAIL,
          to: [process.env.LEAD_ALERT_TO_EMAIL],
          subject: 'SamaXon Lead Alert Test',
          text: 'Your SamaXon lead alert channel is configured and working.',
        }),
      });
      channels.emailResend.sent = resp.ok;
      channels.emailResend.detail = resp.ok ? 'Delivered via Resend' : `HTTP ${resp.status}`;
    } catch {
      channels.emailResend.detail = 'Resend dispatch failed';
    }
  }

  return res.status(200).json({ success: true, channels });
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

const ALLOWED_LOGO_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/gif': 'gif',
};

async function handleUploadLogo(req: any, res: any) {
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

  const body = parseJsonBody(req.body, {}) || {};
  const contentType = String(body.contentType || '').toLowerCase().trim();
  const ext = ALLOWED_LOGO_TYPES[contentType];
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

export default async function handler(req: any, res: any) {
  try {
    const url = parseUrl(req);
    const pathname = url.pathname;
    let resource = getQueryParam(req, url, 'resource').toLowerCase();

    if (!resource) {
      if (pathname.startsWith('/api/upload-logo')) {
        resource = 'upload-logo';
      } else if (pathname.startsWith('/api/chat-config')) {
        resource = 'chat-config';
      } else if (pathname.startsWith('/api/site-updates')) {
        resource = 'site-updates';
      } else if (pathname.startsWith('/api/lead-alerts')) {
        resource = 'lead-alerts';
      } else {
        resource = 'site-config';
      }
    }

    if (resource === 'upload-logo') {
      return await handleUploadLogo(req, res);
    }
    if (resource === 'chat-config') {
      return await handleChatConfig(req, res);
    }
    if (resource === 'site-updates') {
      return await handleSiteUpdates(req, res);
    }
    if (resource === 'lead-alerts') {
      let action = getQueryParam(req, url, 'action').toLowerCase();
      if (!action) {
        action = pathname.includes('/test') ? 'test' : 'config';
      }
      if (action === 'test') {
        return await handleLeadAlertsTest(req, res);
      }
      return await handleLeadAlertsConfig(req, res);
    }

    let key = getQueryParam(req, url, 'key');
    if (!key) {
      const match = pathname.match(/^\/api\/site-config\/([^/?#]+)/);
      if (match) key = decodeURIComponent(match[1]);
    }
    return await handleSiteConfigKey(req, res, key);
  } catch {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: 'Something went wrong, please try again in a moment.',
      });
    }
  }
}
