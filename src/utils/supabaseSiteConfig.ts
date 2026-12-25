import { supabase, isSupabaseConfigured, getMissingSupabaseEnvMessage } from './supabase';

export type AllowedSiteConfigKey =
  | 'brand'
  | 'announcement'
  | 'pricing'
  | 'chat_config'
  | 'lead_alert_config'
  | 'website_settings';

export interface ConfigSaveResult<T> {
  success: boolean;
  data: T;
  savedToServer: boolean;
  source: 'supabase' | 'api' | 'local';
  errorMessage?: string;
}

export interface ConfigFetchResult<T> {
  found: boolean;
  data: T | null;
  source: 'supabase' | 'api' | 'none';
  errorMessage?: string;
}

/**
 * Returns Authorization bearer header for the signed-in Supabase admin session, if any.
 */
export async function getAdminAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (!isSupabaseConfigured) return headers;
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // No active session
  }
  return headers;
}

/**
 * Extracts a JSON payload from any of the columns used by our Supabase config tables.
 */
function extractConfigPayload<T>(row: any): T | null {
  if (!row || typeof row !== 'object') return null;
  const candidate =
    row.value ??
    row.brand ??
    row.settings ??
    row.config ??
    row.data ??
    row.content ??
    null;
  if (candidate === null || candidate === undefined) return null;
  return candidate as T;
}

/**
 * Formats an honest error message distinguishing missing env, network failure, and RLS/DB errors.
 */
export function formatSupabaseError(err: any, fallbackContext: string): string {
  if (!isSupabaseConfigured) return getMissingSupabaseEnvMessage();
  const msg = String(err?.message || err?.error_description || err || '').trim();
  const code = String(err?.code || '').trim();
  if (/failed to fetch|networkerror|load failed|enotfound|econnrefused|fetch failed/i.test(msg)) {
    return `Cannot reach Supabase server (${fallbackContext}). Check your internet connection or project status.`;
  }
  if (code === '42501' || /row-level security|permission denied|violates row-level/i.test(msg)) {
    return `Supabase permission denied (RLS policy blocked ${fallbackContext}). Sign in as an authenticated admin or check RLS policies.`;
  }
  if (code === 'PGRST205' || /could not find the table/i.test(msg)) {
    return `Supabase table missing for ${fallbackContext}: ${msg}`;
  }
  return msg ? `${fallbackContext}: ${msg}` : `${fallbackContext} failed.`;
}

/**
 * Reads a config object from Supabase `site_settings` (source of truth).
 * Falls back to `/api/site-config/:key` if direct Supabase read fails.
 */
export async function readSiteSettingFromSupabase<T>(
  key: AllowedSiteConfigKey,
  options?: { dedicatedTable?: string; dedicatedRowId?: string; apiPath?: string }
): Promise<ConfigFetchResult<T>> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', key)
        .maybeSingle();

      if (!error && data) {
        const extracted = extractConfigPayload<T>(data);
        if (extracted !== null) {
          return { found: true, data: extracted, source: 'supabase' };
        }
      }

      if (options?.dedicatedTable) {
        const rowId = options.dedicatedRowId || key;
        const { data: dedRow, error: dedErr } = await supabase
          .from(options.dedicatedTable)
          .select('*')
          .eq('id', rowId)
          .maybeSingle();
        if (!dedErr && dedRow) {
          const extracted = extractConfigPayload<T>(dedRow);
          if (extracted !== null) {
            return { found: true, data: extracted, source: 'supabase' };
          }
        }
      }
    } catch (err) {
      // Fall through to API check below
      console.warn(`Supabase read site_settings[${key}] failed:`, err);
    }
  }

  // Secondary check via server API (works when server uses SUPABASE_SERVICE_ROLE_KEY)
  const apiPath = options?.apiPath || `/api/site-config/${encodeURIComponent(key)}`;
  try {
    const res = await fetch(apiPath);
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const json = await res.json();
      const payload = json?.data ?? json?.config ?? null;
      if (payload !== null && payload !== undefined) {
        return { found: true, data: payload as T, source: 'api' };
      }
    }
  } catch {
    // Server endpoint unreachable
  }

  return {
    found: false,
    data: null,
    source: 'none',
    errorMessage: !isSupabaseConfigured ? getMissingSupabaseEnvMessage() : undefined,
  };
}

/**
 * Upserts a config object to Supabase `site_settings` (and optional dedicated mirror table),
 * or falls back to the authenticated server `/api/*` endpoint if direct write is blocked by RLS.
 */
export async function writeSiteSettingToSupabase<T>(
  key: AllowedSiteConfigKey,
  payload: T,
  options?: {
    dedicatedTable?: string;
    dedicatedRowId?: string;
    dedicatedTitle?: string;
    apiPath?: string;
    logoUrl?: string;
    siteName?: string;
    extraField?: 'brand' | 'settings';
    skipDirectClient?: boolean;
  }
): Promise<ConfigSaveResult<T>> {
  const nowIso = new Date().toISOString();
  let lastError: string | undefined;

  // 1) Try authenticated server endpoint first if requested (e.g. private lead_alert_config)
  if (options?.skipDirectClient && options.apiPath) {
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(options.apiPath, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = await res.json();
        if (json?.success && json?.savedToServer !== false) {
          return { success: true, data: payload, savedToServer: true, source: 'api' };
        }
        lastError = json?.error || 'Server did not confirm database save.';
      } else {
        const errJson = contentType.includes('application/json') ? await res.json().catch(() => null) : null;
        lastError = errJson?.error || `Server endpoint returned HTTP ${res.status}.`;
      }
    } catch (err: any) {
      lastError = formatSupabaseError(err, `saving ${key} via server`);
    }
  }

  // 2) Direct Supabase upsert into `site_settings`
  if (isSupabaseConfigured) {
    try {
      const row: Record<string, any> = {
        id: key,
        key,
        value: payload,
        data: payload,
        updated_at: nowIso,
      };
      if (options?.extraField === 'brand') row.brand = payload;
      if (options?.extraField === 'settings') row.settings = payload;
      if (options?.logoUrl !== undefined) row.logo_url = options.logoUrl;
      if (options?.siteName !== undefined) row.site_name = options.siteName;

      const { error } = await supabase
        .from('site_settings')
        .upsert(row, { onConflict: 'id' });

      if (error) {
        lastError = formatSupabaseError(error, `saving ${key} to site_settings`);
      } else {
        // Mirror cleanly into the matching dedicated table if specified (best-effort)
        if (options?.dedicatedTable) {
          const dedRow: Record<string, any> = {
            id: options.dedicatedRowId || key,
            key,
            title: options.dedicatedTitle || key,
            value: payload,
            data: payload,
            config: payload,
            is_published: true,
            is_active: true,
            updated_at: nowIso,
          };
          if (options.extraField === 'brand') dedRow.brand = payload;
          if (options.extraField === 'settings') dedRow.settings = payload;
          if (options.logoUrl !== undefined) dedRow.logo_url = options.logoUrl;
          try {
            await supabase.from(options.dedicatedTable).upsert(dedRow, { onConflict: 'id' });
          } catch {
            // Non-blocking mirror failure
          }
        }

        return {
          success: true,
          data: payload,
          savedToServer: true,
          source: 'supabase',
        };
      }
    } catch (err) {
      lastError = formatSupabaseError(err, `saving ${key} to Supabase`);
    }
  } else {
    lastError = getMissingSupabaseEnvMessage();
  }

  // 3) If direct client write failed (e.g. RLS requires service role), try `/api/*` server endpoint
  if (!options?.skipDirectClient) {
    const apiPath = options?.apiPath || `/api/site-config/${encodeURIComponent(key)}`;
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(apiPath, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = await res.json();
        if (json?.success && json?.savedToServer !== false) {
          return {
            success: true,
            data: payload,
            savedToServer: true,
            source: 'api',
          };
        }
        if (json?.error) {
          lastError = json.error;
        }
      }
    } catch {
      // Keep original Supabase error message
    }
  }

  return {
    success: false,
    data: payload,
    savedToServer: false,
    source: 'local',
    errorMessage: lastError || `Failed to save ${key} to Supabase.`,
  };
}

/**
 * Uploads an image/file to Supabase Storage (`samaxon-media` bucket) and returns its public URL.
 */
export async function uploadBrandLogoToStorage(file: File): Promise<{
  success: boolean;
  publicUrl?: string;
  path?: string;
  errorMessage?: string;
}> {
  if (!isSupabaseConfigured) {
    return { success: false, errorMessage: getMissingSupabaseEnvMessage() };
  }

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return {
      success: false,
      errorMessage: 'Unsupported image format. Please upload PNG, WebP, JPG, SVG, or GIF.',
    };
  }
  if (file.size > 2 * 1024 * 1024) {
    return {
      success: false,
      errorMessage: 'Logo image must be under 2MB.',
    };
  }

  const rawExt = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeExt = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(rawExt) ? rawExt : 'png';
  const filePath = `brand/samaxon-logo-${Date.now()}.${safeExt}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('samaxon-media')
      .upload(filePath, file, {
        cacheControl: '31536000',
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      const msg = uploadError.message || 'Unknown storage upload error';
      if (/bucket not found|nosuchbucket/i.test(msg)) {
        return {
          success: false,
          errorMessage:
            'Supabase Storage bucket "samaxon-media" does not exist yet. Create a public bucket named "samaxon-media" in Supabase → Storage and allow uploads.',
        };
      }
      return {
        success: false,
        errorMessage: formatSupabaseError(uploadError, 'uploading logo to samaxon-media'),
      };
    }

    const { data: pubData } = supabase.storage.from('samaxon-media').getPublicUrl(filePath);
    if (!pubData?.publicUrl) {
      return {
        success: false,
        errorMessage: 'Logo uploaded, but Supabase did not return a public URL.',
      };
    }

    return {
      success: true,
      publicUrl: pubData.publicUrl,
      path: filePath,
    };
  } catch (err) {
    return {
      success: false,
      errorMessage: formatSupabaseError(err, 'uploading logo to samaxon-media'),
    };
  }
}
