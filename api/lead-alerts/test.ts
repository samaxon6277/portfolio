// Vercel Serverless Function: /api/lead-alerts/test
import { setCorsHeaders, verifyAdminRequest } from '../_supabase';

export default async function handler(req: any, res: any) {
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
