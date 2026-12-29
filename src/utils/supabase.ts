import { createClient, SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getNodeEnv(key: string): string {
  try {
    if (typeof process !== 'undefined' && process.env) {
      return cleanEnvValue(process.env[key]);
    }
  } catch {
    // ignore outside Node
  }
  return '';
}

// IMPORTANT: Always use literal `process.env.NEXT_PUBLIC_*` dot-property accesses
// so Next.js statically inlines them in the client bundle.
function normalizeSupabaseUrl(value: string): string {
  const v = value.trim().replace(/\/$/, '');
  if (!v) return '';
  const withProtocol = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withProtocol);
    return u.hostname.includes('.') ? withProtocol : '';
  } catch {
    return '';
  }
}

export const SUPABASE_URL = normalizeSupabaseUrl(
  cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL) ||
  getNodeEnv('NEXT_PUBLIC_SUPABASE_URL') ||
  getNodeEnv('VITE_SUPABASE_URL')
);

export const SUPABASE_ANON_KEY =
  cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
  cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
  getNodeEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') ||
  getNodeEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') ||
  getNodeEnv('VITE_SUPABASE_ANON_KEY') ||
  getNodeEnv('VITE_SUPABASE_PUBLISHABLE_KEY');

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Safe placeholder URL avoids throwing at module import time when env vars are missing;
// all callers check `isSupabaseConfigured` before issuing requests.
export const supabase: SupabaseClient = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'missing-anon-key-configure-env-vars'
);

export function getMissingSupabaseEnvMessage(): string {
  return 'Supabase is not configured in this build. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel → Settings → Environment Variables (Production), then redeploy so Next.js bakes them into the frontend bundle.';
}

export function formatSupabaseAuthError(err: any): string {
  if (!isSupabaseConfigured) {
    return getMissingSupabaseEnvMessage();
  }
  const msg = String(err?.message || err?.error_description || err || '').trim();
  const lower = msg.toLowerCase();

  if (lower.includes('invalid login credentials') || lower.includes('invalid grant')) {
    return 'Invalid email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address in Supabase Auth before signing in.';
  }
  if (/failed to fetch|networkerror|load failed|fetch failed|enotfound|econnrefused/i.test(msg)) {
    let host = SUPABASE_URL;
    try {
      host = new URL(SUPABASE_URL).host;
    } catch {
      // keep raw value
    }
    return `Unable to reach Supabase Auth (${host}). Verify NEXT_PUBLIC_SUPABASE_URL is correct, your Supabase project is active, and no network blocker/CORS rule is blocking the request.`;
  }
  if (lower.includes('invalid api key') || lower.includes('apikey')) {
    return 'Supabase rejected the public API key. Verify NEXT_PUBLIC_SUPABASE_ANON_KEY matches your project’s anon/publishable key in Vercel Production env vars, then redeploy.';
  }
  return msg || 'Authentication failed. Please try again.';
}
