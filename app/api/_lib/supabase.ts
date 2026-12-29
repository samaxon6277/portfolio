// Ported from portfolio-anim/server-lib/supabase.ts, then hardened:
// admin auth is fail-closed (see verifyAdminRequest) and CORS is an
// allowlist (see setCorsHeaders). Do not reintroduce reflect-any-origin
// CORS or "signed-in == admin" shortcuts here.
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

/**
 * Client for admin writes. MUST only be called after verifyAdminRequest()
 * has returned ok:true for this request: when a service-role key is
 * configured this returns a service-role client (RLS bypassed), so the
 * allowlist check in verifyAdminRequest is the only gate. As defence in
 * depth, a missing bearer token returns null instead of a privileged
 * client, so a forgotten auth check fails closed rather than writing
 * with service-role rights.
 */
export function getUserScopedSupabase(bearerToken?: string): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured) return null;
  if (!bearerToken) return null;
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

/**
 * Admin allowlist from the ADMIN_EMAILS env var (comma-separated emails,
 * case-insensitive). This MUST be set in the deployment environment
 * (Vercel) with the admin account email(s); while it is unset/empty every
 * admin write is denied (fail closed) and only public reads keep working.
 */
function getAdminEmailAllowlist(): string[] {
  return cleanEnv(process.env.ADMIN_EMAILS)
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Admin role from app_metadata only. app_metadata can only be set with the
 * service-role key / Supabase dashboard, unlike user_metadata which the
 * signed-in user can edit themselves, so user_metadata is never trusted.
 * Accepted shapes: { role: 'admin' }, { roles: ['admin', ...] },
 * { is_admin: true }.
 */
function hasAdminRoleClaim(user: { app_metadata?: Record<string, unknown> }): boolean {
  const meta = user.app_metadata || {};
  if (meta.is_admin === true) return true;
  if (typeof meta.role === 'string' && meta.role.toLowerCase() === 'admin') return true;
  if (
    Array.isArray(meta.roles) &&
    meta.roles.some((role) => typeof role === 'string' && role.toLowerCase() === 'admin')
  ) {
    return true;
  }
  return false;
}

/**
 * Fail-closed admin gate for every admin read/write endpoint.
 *
 * - No bearer token            -> 401, always (anon-key and service-role
 *                                 server configs behave identically; the
 *                                 service-role key never bypasses this).
 * - Invalid/expired token      -> 401.
 * - Valid login but the account is not an admin (email not in
 *   ADMIN_EMAILS and no admin app_metadata claim) -> 403. A valid login
 *   alone is NOT admin.
 * - ADMIN_EMAILS unset/empty   -> 403 for everyone (fail closed) until it
 *   is configured; public GET endpoints do not call this and keep working.
 *
 * Callers should return `auth.status ?? 401` with `auth.error`.
 */
export async function verifyAdminRequest(req: LegacyRequest): Promise<{
  ok: boolean;
  status?: number;
  token: string;
  userId?: string;
  email?: string;
  error?: string;
}> {
  const token = extractBearerToken(req);
  if (!token) {
    return {
      ok: false,
      status: 401,
      token: '',
      error: 'Authentication required. Please sign in to the Admin Panel with your admin account.',
    };
  }

  const { client, configured } = getServerSupabase();
  if (!configured || !client) {
    console.error('[api] Admin auth check failed: Supabase env vars are not configured.');
    return {
      ok: false,
      status: 503,
      token: '',
      error: 'Admin access is temporarily unavailable. Please try again in a moment.',
    };
  }

  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) {
    return {
      ok: false,
      status: 401,
      token: '',
      error: 'Invalid or expired admin session. Please sign in again.',
    };
  }

  const user = data.user;
  const email = (user.email || '').trim().toLowerCase();
  const allowlist = getAdminEmailAllowlist();
  if (allowlist.length === 0) {
    console.error(
      '[api] Admin write denied: ADMIN_EMAILS env var is not set, so admin access is fail-closed.'
    );
    return {
      ok: false,
      status: 403,
      token: '',
      error:
        'Admin access is not configured on the server yet (ADMIN_EMAILS). Please contact the site owner.',
    };
  }

  const isAdmin = (email !== '' && allowlist.includes(email)) || hasAdminRoleClaim(user);
  if (!isAdmin) {
    console.warn(`[api] Admin write denied for non-admin account: ${email || user.id}`);
    return {
      ok: false,
      status: 403,
      token: '',
      error: 'This account does not have admin access.',
    };
  }

  return { ok: true, token, userId: user.id, email };
}

/** Generic client-facing message; internal detail goes to server logs only. */
export const GENERIC_SERVER_ERROR =
  'Something went wrong on our side. Please try again in a moment.';

export function logApiError(context: string, error: unknown): void {
  const detail =
    error && typeof error === 'object'
      ? {
          message: (error as { message?: unknown }).message,
          code: (error as { code?: unknown }).code,
          details: (error as { details?: unknown }).details,
          hint: (error as { hint?: unknown }).hint,
        }
      : error;
  console.error(`[api] ${context}:`, detail);
}

const CORS_ALLOWED_ORIGINS = new Set([
  'https://samaxon.site',
  'https://www.samaxon.site',
]);

/**
 * Extra origins (e.g. the separate SamaXon Admin deployment) can be allowed
 * without a code change via CORS_ALLOWED_ORIGINS (comma-separated exact
 * origins, e.g. "https://admin.example.com"). Localhost / 127.0.0.1 on any
 * port is allowed for local development only.
 */
function isAllowedCorsOrigin(origin: string): boolean {
  if (!origin) return false;
  if (CORS_ALLOWED_ORIGINS.has(origin)) return true;
  const extra = cleanEnv(process.env.CORS_ALLOWED_ORIGINS)
    .split(',')
    .map((value) => value.trim().replace(/\/$/, ''))
    .filter(Boolean);
  if (extra.includes(origin)) return true;
  try {
    const url = new URL(origin);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

/**
 * Allowlist CORS: the request Origin is reflected only when it is
 * samaxon.site / www.samaxon.site, a CORS_ALLOWED_ORIGINS entry, or
 * localhost dev. Any other origin gets no Access-Control-Allow-Origin
 * header, so browsers block cross-origin reads/writes from it. Same-origin
 * requests (the public site itself) need no CORS header and keep working.
 *
 * The legacy `allowAnyOrigin` parameter is accepted for call-site
 * compatibility but deliberately ignored: reflect-all CORS is gone.
 */
export function setCorsHeaders(
  req: LegacyRequest,
  res: LegacyResponse,
  methods: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  allowAnyOrigin = false
) {
  const origin = String(req?.headers?.origin || '').trim().replace(/\/$/, '');
  if (origin && isAllowedCorsOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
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
