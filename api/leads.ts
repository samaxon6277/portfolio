// Consolidated Vercel Serverless Function: /api/leads
// Handles:
// - POST             /api/inquire
// - POST             /api/submit-audit-lead
// - GET              /api/admin/audit-leads
// - GET/PATCH/DELETE /api/admin/audit-leads/:id
import {
  getServerSupabase,
  getUserScopedSupabase,
  mapAuditLeadRow,
  sanitizeText,
  setCorsHeaders,
  verifyAdminRequest,
} from '../server-lib/supabase.js';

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

function parseJsonBody(body: any) {
  if (typeof body !== 'string') return body || {};
  try {
    return JSON.parse(body || '{}');
  } catch {
    return {};
  }
}

async function handleInquire(req: any, res: any) {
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

  const body = parseJsonBody(req.body);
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

  const leadId =
    typeof body.id === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(body.id)
      ? body.id
      : `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const nowIso = new Date().toISOString();
  const { error } = await client.from('client_inquiries').upsert(
    {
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
      priority: sanitizeText(body.priority, 20) || 'medium',
      notes: `Source: ${source}`,
      created_at: nowIso,
    },
    { onConflict: 'id' }
  );

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({
    success: true,
    leadId,
    dbPersisted: true,
    message: 'Your inquiry has been received and saved.',
  });
}

async function handleSubmitAuditLead(req: any, res: any) {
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

  const body = parseJsonBody(req.body);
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

async function handleAdminAuditLeads(req: any, res: any, url: URL) {
  setCorsHeaders(req, res, 'GET, PATCH, DELETE, OPTIONS', false);
  if (req.method === 'OPTIONS') return res.status(200).end();

  let id = sanitizeText(getQueryParam(req, url, 'id'), 80);
  if (!id) {
    const pathMatch = url.pathname.match(/^\/api\/admin\/audit-leads\/([^/?#]+)/);
    if (pathMatch) {
      id = sanitizeText(decodeURIComponent(pathMatch[1]), 80);
    }
  }

  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return res.status(401).json({ success: false, error: auth.error });
  }

  const db = getUserScopedSupabase(auth.token);
  if (!db) {
    return res.status(503).json({
      success: false,
      error: 'Supabase is not configured on the server.',
    });
  }

  if (req.method === 'GET') {
    if (id) {
      const { data, error } = await db
        .from('audit_leads')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) {
        return res.status(500).json({ success: false, error: error.message });
      }
      if (!data) {
        return res.status(404).json({ success: false, error: 'Audit lead not found.' });
      }
      return res.status(200).json({ success: true, lead: mapAuditLeadRow(data) });
    }

    const { data, error } = await db
      .from('audit_leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    const leads = (data || []).map(mapAuditLeadRow);
    return res.status(200).json({ success: true, leads });
  }

  if (req.method === 'PATCH') {
    if (!id) {
      return res.status(400).json({ success: false, error: 'Missing audit lead ID.' });
    }

    const body = parseJsonBody(req.body);
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body.status) updates.status = sanitizeText(body.status, 30);
    if (body.clientNotes !== undefined) updates.message = sanitizeText(body.clientNotes, 2000);

    if (body.priority) {
      const { data: existing } = await db
        .from('audit_leads')
        .select('data')
        .eq('id', id)
        .maybeSingle();
      const prevData = existing?.data && typeof existing.data === 'object' ? existing.data : {};
      updates.data = { ...prevData, priority: sanitizeText(body.priority, 30) };
    }

    const { error } = await db.from('audit_leads').update(updates).eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true });
  }

  if (req.method === 'DELETE') {
    if (!id) {
      return res.status(400).json({ success: false, error: 'Missing audit lead ID.' });
    }

    const { error } = await db.from('audit_leads').delete().eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}

export default async function handler(req: any, res: any) {
  try {
    const url = parseUrl(req);
    const pathname = url.pathname.toLowerCase();
    let resource = getQueryParam(req, url, 'resource').toLowerCase();

    if (!resource) {
      if (pathname.startsWith('/api/submit-audit-lead')) {
        resource = 'submit-audit-lead';
      } else if (pathname.startsWith('/api/admin/audit-leads')) {
        resource = 'admin-audit-leads';
      } else if (pathname.startsWith('/api/inquire')) {
        resource = 'inquire';
      }
    }

    switch (resource) {
      case 'inquire':
        return await handleInquire(req, res);
      case 'submit-audit-lead':
        return await handleSubmitAuditLead(req, res);
      case 'admin-audit-leads':
        return await handleAdminAuditLeads(req, res, url);
      default:
        setCorsHeaders(req, res, 'GET, POST, PATCH, DELETE, OPTIONS', true);
        if (req.method === 'OPTIONS') return res.status(200).end();
        return res.status(404).json({
          success: false,
          error: 'Requested action was not found.',
        });
    }
  } catch (err: any) {
    console.error('[api/leads] Unhandled error:', err);
    setCorsHeaders(req, res, 'GET, POST, PATCH, DELETE, OPTIONS', true);
    if (res.headersSent) return;
    return res.status(500).json({
      success: false,
      error: 'Something went wrong, please try again in a moment.',
    });
  }
}
