import { createClient, SupabaseClient } from '@supabase/supabase-js';

const getEnvVal = (key: string): string => {
  try {
    const metaEnv = (import.meta as any).env;
    if (metaEnv && typeof metaEnv[key] === 'string' && metaEnv[key].trim()) {
      return metaEnv[key].trim();
    }
  } catch {
    // ignore outside Vite
  }
  try {
    if (typeof process !== 'undefined' && process.env && typeof process.env[key] === 'string' && process.env[key]!.trim()) {
      return process.env[key]!.trim();
    }
  } catch {
    // ignore outside Node
  }
  return '';
};

export const SUPABASE_URL =
  getEnvVal('VITE_SUPABASE_URL') || getEnvVal('NEXT_PUBLIC_SUPABASE_URL');

export const SUPABASE_ANON_KEY =
  getEnvVal('VITE_SUPABASE_ANON_KEY') ||
  getEnvVal('VITE_SUPABASE_PUBLISHABLE_KEY') ||
  getEnvVal('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Safe placeholder URL avoids throwing at module import time when env vars are missing;
// all callers check `isSupabaseConfigured` before issuing requests.
export const supabase: SupabaseClient = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'missing-anon-key-configure-env-vars'
);

export function getMissingSupabaseEnvMessage(): string {
  return 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.';
}
