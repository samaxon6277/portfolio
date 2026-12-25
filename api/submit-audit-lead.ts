// Vercel Serverless Function: /api/submit-audit-lead
import { getServerSupabase, sanitizeText, setCorsHeaders } from './_supabase';

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS', true);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    return res.status(503).json({
      success: false,
      error: 'Supabase is not configured on the server.',
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const cleanName = sanitizeText(body.clientName || body.name, 100);
  const cleanBusiness = sanitizeText(body.businessName || body.company, 120);
  const cleanPhone = sanitizeText(body.phone, 40);
  const cleanEmail = sanitizeText(body.email, 120);
  const cleanUrl = sanitizeText(body.websiteUrl || body.website, 255);
  const cleanAuditType =
    sanitizeText(body.auditType, 80) || 'Website Audit (SEO, Speed & Security)';
  const cleanNotes = sanitizeText(body.clientNotes || body.message, 2000);
  const cleanPriority = sanitizeText(body.priority, 30) || 'urgent_48h';

  if (!cleanName || !cleanEmail || !cleanPhone || !cleanUrl) {
    return res.status(400).json({
      success: false,
      error: 'Required fields missing: Name, Email, Phone, and Website URL are required.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  const safeTicketNumber =
    typeof body.ticketNumber === 'string' && /^AUDIT-[A-Za-z0-9-]+$/.test(body.ticketNumber)
      ? body.ticketNumber
      : `AUDIT-${Math.floor(100000 + Math.random() * 900000)}`;
  const safeId =
    typeof body.id === 'string' && /^audit-[a-zA-Z0-9_-]{4,60}$/.test(body.id)
      ? body.id
      : `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const nowIso = new Date().toISOString();
  const auditMeta = {
    ticketNumber: safeTicketNumber,
    clientName: cleanName,
    businessName: cleanBusiness,
    email: cleanEmail,
    phone: cleanPhone,
    websiteUrl: cleanUrl,
    auditType: cleanAuditType,
    overallScore: Number(body.overallScore) || 0,
    securityScore: Number(body.securityScore) || 0,
    seoScore: Number(body.seoScore) || 0,
    codeScore: Number(body.codeScore) || 0,
    performanceScore: Number(body.performanceScore) || 0,
    criticalIssuesCount: Number(body.criticalIssuesCount) || 0,
    warningIssuesCount: Number(body.warningIssuesCount) || 0,
    topIssues: Array.isArray(body.topIssues) ? body.topIssues.slice(0, 15) : [],
    missingKeywords: Array.isArray(body.missingKeywords) ? body.missingKeywords.slice(0, 10) : [],
    animationIssues: Array.isArray(body.animationIssues) ? body.animationIssues.slice(0, 10) : [],
    internalPages: Array.isArray(body.internalPages) ? body.internalPages.slice(0, 10) : [],
    clientNotes: cleanNotes,
    priority: cleanPriority,
    status: 'new',
    createdAt: nowIso,
  };

  const { error } = await client.from('audit_leads').upsert(
    {
      id: safeId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      website: cleanUrl,
      company: cleanBusiness || null,
      message: cleanNotes || `Audit fix request for ${cleanUrl}`,
      status: 'new',
      data: auditMeta,
      created_at: nowIso,
      updated_at: nowIso,
    },
    { onConflict: 'id' }
  );

  if (error) {
    return res.status(500).json({
      success: false,
      dbPersisted: false,
      error: error.message,
    });
  }

  return res.status(200).json({
    success: true,
    ticketNumber: safeTicketNumber,
    leadId: safeId,
    dbPersisted: true,
    message: 'Your website audit fix request has been saved to audit_leads.',
  });
}
