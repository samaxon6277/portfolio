// Ported from portfolio-anim/api/leads.ts, then hardened: server-generated
// lead ids (client-supplied id/ticket ignored, insert instead of upsert so
// a public submission can never overwrite an existing lead), allowlist
// CORS, generic error responses (detail logged server-side), honeypot drop.
// The /api/admin/audit-leads handler and the resource dispatcher are intentionally
// NOT ported here: admin is a separate project. Only the two public lead endpoints.
import {
  GENERIC_SERVER_ERROR,
  getServerSupabase,
  logApiError,
  sanitizeText,
  setCorsHeaders,
} from '../supabase';

function parseJsonBody(body: any) {
  if (typeof body !== 'string') return body || {};
  try {
    return JSON.parse(body || '{}');
  } catch {
    return {};
  }
}

/**
 * Honeypot: real site forms never send these fields. A filled value means a
 * bot filled every input, so pretend success and store nothing. (Captcha was
 * deliberately not added: it needs keys + client changes on every form.)
 */
function isHoneypotFilled(body: any): boolean {
  return ['honeypot', '_gotcha', 'hp_field', 'company_website_hp'].some(
    (field) => typeof body?.[field] === 'string' && body[field].trim() !== ''
  );
}

const ALLOWED_PRIORITIES = new Set(['low', 'medium', 'high', 'urgent', 'urgent_48h', 'standard']);

function safePriority(value: unknown, fallback: string): string {
  const cleaned = sanitizeText(value, 20).toLowerCase();
  return ALLOWED_PRIORITIES.has(cleaned) ? cleaned : fallback;
}

function serverGeneratedId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function handleInquire(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    logApiError('inquire: database not configured', null);
    return res.status(503).json({ success: false, error: GENERIC_SERVER_ERROR });
  }

  const body = parseJsonBody(req.body);
  if (isHoneypotFilled(body)) {
    return res.status(200).json({
      success: true,
      dbPersisted: false,
      message: 'Your inquiry has been received and saved.',
    });
  }
  const name = sanitizeText(body.name || body.full_name, 100);
  const business = sanitizeText(body.business || body.business_name, 120);
  const phone = sanitizeText(body.phone || body.whatsapp, 40);
  const email = sanitizeText(body.email, 120);
  const city = sanitizeText(body.city, 100);
  const serviceNeeded =
    sanitizeText(body.serviceNeeded || body.service_required, 120) || '48h Live Demo Inquiry';
  const message = sanitizeText(body.message || body.description, 2500);
  const budget = sanitizeText(body.budget, 60);
  const source = sanitizeText(body.source, 60) || 'Website Inquiry';

  if (!name || (!phone && !email)) {
    return res.status(400).json({
      success: false,
      error: 'Please provide your name and at least a phone/WhatsApp number or email address.',
    });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  // Client-supplied id is ignored: trusting it let anyone overwrite an
  // existing lead row via upsert-on-conflict.
  const leadId = serverGeneratedId('lead');

  const nowIso = new Date().toISOString();
  const { error } = await client.from('client_inquiries').insert({
      id: leadId,
      full_name: name,
      business_name: business || name,
      phone,
      whatsapp: phone,
      email,
      city: city || source,
      service_required: serviceNeeded,
      message: budget ? `${message}\nBudget: ${budget}`.trim() : message,
      status: 'new',
      priority: safePriority(body.priority, 'medium'),
      notes: `Source: ${source}`,
      created_at: nowIso,
  });

  if (error) {
    logApiError('inquire: insert into client_inquiries failed', error);
    return res.status(500).json({ success: false, error: GENERIC_SERVER_ERROR });
  }

  return res.status(200).json({
    success: true,
    leadId,
    dbPersisted: true,
    message: 'Your inquiry has been received and saved.',
  });
}

export async function handleSubmitAuditLead(req: any, res: any) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    logApiError('submit-audit-lead: database not configured', null);
    return res.status(503).json({ success: false, error: GENERIC_SERVER_ERROR });
  }

  const body = parseJsonBody(req.body);
  if (isHoneypotFilled(body)) {
    return res.status(200).json({
      success: true,
      dbPersisted: false,
      message: 'Your website audit fix request has been saved.',
    });
  }
  const cleanName = sanitizeText(body.clientName || body.name, 100);
  const cleanBusiness = sanitizeText(body.businessName || body.company, 120);
  const cleanPhone = sanitizeText(body.phone, 40);
  const cleanEmail = sanitizeText(body.email, 120);
  const cleanUrl = sanitizeText(body.websiteUrl || body.website, 255);
  const cleanAuditType =
    sanitizeText(body.auditType, 80) || 'Website Audit (SEO, Speed & Security)';
  const cleanNotes = sanitizeText(body.clientNotes || body.message, 2000);
  const cleanPriority = safePriority(body.priority, 'urgent_48h');

  if (!cleanName || !cleanEmail || !cleanPhone || !cleanUrl) {
    return res.status(400).json({
      success: false,
      error: 'Required fields missing: Name, Email, Phone, and Website URL are required.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  // Client-supplied id/ticketNumber are ignored (server-generated instead)
  // so a public submission cannot overwrite or impersonate an existing lead.
  // The client already adopts ticketNumber/leadId from this response.
  const safeTicketNumber = `AUDIT-${Math.floor(100000 + Math.random() * 900000)}`;
  const safeId = serverGeneratedId('audit');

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

  const { error } = await client.from('audit_leads').insert({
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
  });

  if (error) {
    logApiError('submit-audit-lead: insert into audit_leads failed', error);
    return res.status(500).json({
      success: false,
      dbPersisted: false,
      error: GENERIC_SERVER_ERROR,
    });
  }

  return res.status(200).json({
    success: true,
    ticketNumber: safeTicketNumber,
    leadId: safeId,
    dbPersisted: true,
    message: 'Your website audit fix request has been saved.',
  });
}

