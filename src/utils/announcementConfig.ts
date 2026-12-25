import {
  ConfigSaveResult,
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
} from './supabaseSiteConfig';

export interface AnnouncementBarConfig {
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkUrl: string;
  bgColor: string;
  textColor: string;
  dismissible: boolean;
  updatedAt?: string;
}

export const ANNOUNCEMENT_STORAGE_KEY = 'samaxon_announcement_bar_v1';
export const ANNOUNCEMENT_UPDATED_EVENT = 'samaxon_announcement_updated';

export const DEFAULT_ANNOUNCEMENT_CONFIG: AnnouncementBarConfig = {
  enabled: false,
  text: 'Book a free 48-hour live demo for your website, app, or AI automation.',
  linkLabel: 'Request Demo',
  linkUrl: '/contact',
  bgColor: '#0C2560',
  textColor: '#FFFFFF',
  dismissible: true,
};

export function normalizeAnnouncementConfig(
  raw?: Partial<AnnouncementBarConfig> | null
): AnnouncementBarConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_ANNOUNCEMENT_CONFIG };
  }
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_ANNOUNCEMENT_CONFIG.enabled,
    text: typeof raw.text === 'string' ? raw.text : DEFAULT_ANNOUNCEMENT_CONFIG.text,
    linkLabel: typeof raw.linkLabel === 'string' ? raw.linkLabel : DEFAULT_ANNOUNCEMENT_CONFIG.linkLabel,
    linkUrl: typeof raw.linkUrl === 'string' ? raw.linkUrl : DEFAULT_ANNOUNCEMENT_CONFIG.linkUrl,
    bgColor:
      typeof raw.bgColor === 'string' && raw.bgColor.trim()
        ? raw.bgColor.trim()
        : DEFAULT_ANNOUNCEMENT_CONFIG.bgColor,
    textColor:
      typeof raw.textColor === 'string' && raw.textColor.trim()
        ? raw.textColor.trim()
        : DEFAULT_ANNOUNCEMENT_CONFIG.textColor,
    dismissible:
      typeof raw.dismissible === 'boolean'
        ? raw.dismissible
        : DEFAULT_ANNOUNCEMENT_CONFIG.dismissible,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export function getAnnouncementConfig(): AnnouncementBarConfig {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_ANNOUNCEMENT_CONFIG };
  }
  try {
    const raw = localStorage.getItem(ANNOUNCEMENT_STORAGE_KEY);
    if (raw) {
      return normalizeAnnouncementConfig(JSON.parse(raw));
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_ANNOUNCEMENT_CONFIG };
}

export function saveAnnouncementConfigLocal(config: AnnouncementBarConfig): AnnouncementBarConfig {
  const next = normalizeAnnouncementConfig({
    ...config,
    updatedAt: config.updatedAt || new Date().toISOString(),
  });
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(ANNOUNCEMENT_UPDATED_EVENT, { detail: next }));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export async function fetchAnnouncementConfig(): Promise<AnnouncementBarConfig> {
  const remote = await readSiteSettingFromSupabase<Partial<AnnouncementBarConfig>>('announcement', {
    dedicatedTable: 'samaxon_announcements',
    dedicatedRowId: 'primary',
    apiPath: '/api/site-config/announcement',
  });
  if (remote.found && remote.data) {
    const normalized = normalizeAnnouncementConfig(remote.data);
    saveAnnouncementConfigLocal(normalized);
    return normalized;
  }
  return getAnnouncementConfig();
}

export async function saveAnnouncementConfig(
  config: AnnouncementBarConfig
): Promise<ConfigSaveResult<AnnouncementBarConfig>> {
  const normalized = normalizeAnnouncementConfig({
    ...config,
    updatedAt: new Date().toISOString(),
  });
  const result = await writeSiteSettingToSupabase<AnnouncementBarConfig>('announcement', normalized, {
    dedicatedTable: 'samaxon_announcements',
    dedicatedRowId: 'primary',
    dedicatedTitle: 'Primary Announcement Bar',
    apiPath: '/api/site-config/announcement',
  });
  if (result.savedToServer) {
    saveAnnouncementConfigLocal(normalized);
  }
  return result;
}
