// Vercel Serverless Function: /api/chat-config
import {
  extractConfigData,
  getServerSupabase,
  getUserScopedSupabase,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from './_supabase';
import { DEFAULT_CHAT_CONFIG } from '../src/utils/chatFaqData';

export default async function handler(req: any, res: any) {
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

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    if (typeof body.enabled !== 'boolean' || !Array.isArray(body.faqs)) {
      return res.status(400).json({ success: false, error: 'Invalid chat configuration payload.' });
    }

    const nowIso = new Date().toISOString();
    const sanitizedFaqs = body.faqs.slice(0, 100).map((f: any, idx: number) => ({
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
    })).filter((f: any) => f.question && f.answerEn);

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
