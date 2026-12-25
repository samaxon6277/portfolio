// Consolidated Vercel Serverless Function: /api/lead-alerts
// Handles:
// - /api/lead-alerts/config  (GET, POST)
// - /api/lead-alerts/test    (POST)
import {
  extractConfigData,
  getServerSupabase,
  getUserScopedSupabase,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from './_supabase';
import { DEFAULT_LEAD_ALERT_CONFIG } from '../src/utils/leadAlertConfig';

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

function getChannelStatus() {
  return {
    inAdminRealtime: true,
    whatsAppOneTap: true,
    emailResendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.LEAD_ALERT_FROM_EMAIL),
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    webhookConfigured: Boolean(process.env.LEAD_ALERT_WEBHOOK_URL),
  };
}

async function handleConfig(req: any, res: any) {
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
      channels: getChannelStatus(),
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

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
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
      channels: getChannelStatus(),
    });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}

async function handleTest(req: any, res: any) {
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

export default async function handler(req: any, res: any) {
  const url = parseUrl(req);
  let action = getQueryParam(req, url, 'action').toLowerCase();

  if (!action) {
    if (url.pathname.includes('/test')) {
      action = 'test';
    } else {
      action = 'config';
    }
  }

  if (action === 'test') {
    return handleTest(req, res);
  }
  return handleConfig(req, res);
}
