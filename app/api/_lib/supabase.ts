// Ported verbatim from portfolio-anim/server-lib/supabase.ts (only req/res types narrowed).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { LegacyRequest, LegacyResponse } from './adapter';

function cleanEnv(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getServerSupabaseConfig() {
  const url =
    cleanEnv(process.env.SUPABASE_URL) ||
    cleanEnv(process.env.VITE_SUPABASE_URL) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const anonKey =
    cleanEnv(process.env.SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.VITE_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.VITE_SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const activeKey = serviceRoleKey || anonKey;
  return {
    url,
    key: activeKey,
    usingServiceRole: Boolean(serviceRoleKey),
    configured: Boolean(url && activeKey),
  };
}

export function getServerSupabase(): {
  client: SupabaseClient | null;
  usingServiceRole: boolean;
  configured: boolean;
} {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured) {
    return { client: null, usingServiceRole: false, configured: false };
  }
  return {
    client: createClient(cfg.url, cfg.key, {
      auth: { autoRefreshToken: false, persistSession: false },
    }),
    usingServiceRole: cfg.usingServiceRole,
    configured: true,
  };
}

export function getUserScopedSupabase(bearerToken?: string): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured) return null;
  if (cfg.usingServiceRole) {
    return createClient(cfg.url, cfg.key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  const headers: Record<string, string> = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  return createClient(cfg.url, cfg.key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers },
  });
}

export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

export function extractBearerToken(req: LegacyRequest): string {
  const raw = String(req?.headers?.authorization || '');
  if (raw.toLowerCase().startsWith('bearer ')) {
    return raw.slice(7).trim();
  }
  return '';
}

export async function verifyAdminRequest(req: LegacyRequest): Promise<{
  ok: boolean;
  token: string;
  userId?: string;
  error?: string;
}> {
  const token = extractBearerToken(req);
  const { client, configured, usingServiceRole } = getServerSupabase();
  if (!configured || !client) {
    return {
      ok: false,
      token,
      error: 'Supabase environment variables are not configured on the server.',
    };
  }

  // If service-role key is set on the server, require a valid signed-in Supabase user JWT
  // before granting elevated admin writes.
  if (usingServiceRole) {
    if (!token) {
      return {
        ok: false,
        token: '',
        error: 'Authentication required. Please sign in to the Admin Panel with your Supabase admin account.',
      };
    }
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user) {
      return {
        ok: false,
        token: '',
        error: 'Invalid or expired admin session. Please sign in again.',
      };
    }
    return { ok: true, token, userId: data.user.id };
  }

  // When only the anon key is available on the server, forward the signed-in admin's JWT
  // to Supabase so Supabase RLS & Storage policies act as the single authority.
  if (token) {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user) {
      return {
        ok: false,
        token: '',
        error: 'Invalid or expired admin session. Please sign in again.',
      };
    }
    return { ok: true, token, userId: data.user.id };
  }

  return { ok: true, token: '' };
}

export function setCorsHeaders(req: LegacyRequest, res: LegacyResponse, methods: string, allowAnyOrigin = false) {
  const origin = String(req?.headers?.origin || '');
  if (allowAnyOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  } else if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function extractConfigData(row: any): any {
  if (!row || typeof row !== 'object') return null;
  return (
    row.value ??
    row.brand ??
    row.settings ??
    row.config ??
    row.data ??
    row.content ??
    null
  );
}

export function mapAuditLeadRow(row: any) {
  const meta = row?.data && typeof row.data === 'object' ? row.data : {};
  return {
    id: row.id,
    ticket_number: meta.ticketNumber || `AUDIT-${String(row.id).slice(-6).toUpperCase()}`,
    client_name: row.name || meta.clientName || 'Prospect',
    business_name: row.company || meta.businessName || '',
    email: row.email || meta.email || '',
    phone: row.phone || meta.phone || '',
    website_url: row.website || meta.websiteUrl || '',
    audit_type: meta.auditType || 'Website Audit (SEO, Speed & Security)',
    overall_score: Number(meta.overallScore) || 0,
    security_score: Number(meta.securityScore) || 0,
    seo_score: Number(meta.seoScore) || 0,
    code_score: Number(meta.codeScore) || 0,
    performance_score: Number(meta.performanceScore) || 0,
    critical_issues_count: Number(meta.criticalIssuesCount) || 0,
    warning_issues_count: Number(meta.warningIssuesCount) || 0,
    top_issues: Array.isArray(meta.topIssues) ? meta.topIssues : [],
    missing_keywords: Array.isArray(meta.missingKeywords) ? meta.missingKeywords : [],
    animation_issues: Array.isArray(meta.animationIssues) ? meta.animationIssues : [],
    internal_pages: Array.isArray(meta.internalPages) ? meta.internalPages : [],
    client_notes: row.message || meta.clientNotes || '',
    priority: meta.priority || 'standard',
    status: row.status || meta.status || 'new',
    created_at: row.created_at || meta.createdAt || new Date().toISOString(),
  };
}
