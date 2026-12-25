import {
  ConfigSaveResult,
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
} from './supabaseSiteConfig';

export const WEBSITE_SETTINGS_STORAGE_KEY = 'samaxon_website_settings';
export const WEBSITE_SETTINGS_UPDATED_EVENT = 'samaxon_website_settings_updated';

export function getCachedWebsiteSettings<T = Record<string, any>>(): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(WEBSITE_SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function setCachedWebsiteSettings(settings: Record<string, any>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WEBSITE_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event(WEBSITE_SETTINGS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchWebsiteSettingsFromSupabase(): Promise<Record<string, any> | null> {
  const remote = await readSiteSettingFromSupabase<Record<string, any>>('website_settings', {
    dedicatedTable: 'website_settings',
    dedicatedRowId: 'default',
    apiPath: '/api/site-config/website_settings',
  });
  if (remote.found && remote.data && typeof remote.data === 'object') {
    setCachedWebsiteSettings(remote.data);
    return remote.data;
  }
  return getCachedWebsiteSettings();
}

export async function saveWebsiteSettingsToSupabase(
  settings: Record<string, any>
): Promise<ConfigSaveResult<Record<string, any>>> {
  const next: Record<string, any> = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  const result = await writeSiteSettingToSupabase<Record<string, any>>('website_settings', next, {
    dedicatedTable: 'website_settings',
    dedicatedRowId: 'default',
    dedicatedTitle: 'Website Global Settings',
    apiPath: '/api/site-config/website_settings',
    extraField: 'settings',
    logoUrl: typeof next.logoUrl === 'string' && !next.logoUrl.startsWith('data:') ? next.logoUrl : undefined,
    siteName: typeof next.brandName === 'string' ? next.brandName : undefined,
  });
  if (result.savedToServer) {
    setCachedWebsiteSettings(next);
  }
  return result;
}
