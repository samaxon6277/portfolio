import {
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
} from './supabaseSiteConfig';

export interface LeadAlertConfig {
  enabled: boolean;
  destinationEmail: string;
  destinationWhatsApp: string;
  soundEnabled: boolean;
  inAdminToastEnabled: boolean;
  notifyOnContact: boolean;
  notifyOnAudit: boolean;
  notifyOnService: boolean;
  notifyOnPartner: boolean;
  updatedAt: string;
}

export interface LeadAlertChannelStatus {
  inAdminRealtime: boolean;
  whatsAppOneTap: boolean;
  emailResendConfigured: boolean;
  telegramConfigured: boolean;
  webhookConfigured: boolean;
}

export const LEAD_ALERT_STORAGE_KEY = 'samaxon_lead_alert_config_v1';
export const LEAD_ALERT_UPDATED_EVENT = 'samaxon_lead_alert_config_updated';

export const DEFAULT_LEAD_ALERT_CONFIG: LeadAlertConfig = {
  enabled: true,
  destinationEmail: 'samaxonofficial@gmail.com',
  destinationWhatsApp: '+91 80768 74034',
  soundEnabled: true,
  inAdminToastEnabled: true,
  notifyOnContact: true,
  notifyOnAudit: true,
  notifyOnService: true,
  notifyOnPartner: true,
  updatedAt: new Date().toISOString(),
};

const DEFAULT_CHANNELS: LeadAlertChannelStatus = {
  inAdminRealtime: true,
  whatsAppOneTap: true,
  emailResendConfigured: false,
  telegramConfigured: false,
  webhookConfigured: false,
};

export function getLocalLeadAlertConfig(): LeadAlertConfig {
  if (typeof window === 'undefined') return DEFAULT_LEAD_ALERT_CONFIG;
  try {
    const raw = localStorage.getItem(LEAD_ALERT_STORAGE_KEY);
    if (!raw) return DEFAULT_LEAD_ALERT_CONFIG;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_LEAD_ALERT_CONFIG, ...parsed };
  } catch {
    return DEFAULT_LEAD_ALERT_CONFIG;
  }
}

export async function fetchLeadAlertConfig(): Promise<{
  config: LeadAlertConfig;
  channels: LeadAlertChannelStatus;
}> {
  let channels = { ...DEFAULT_CHANNELS };

  // Prefer server endpoint (exposes env channel availability without leaking secrets)
  try {
    const res = await fetch('/api/lead-alerts/config');
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const json = await res.json();
      if (json?.channels) {
        channels = { ...DEFAULT_CHANNELS, ...json.channels };
      }
      if (json?.config) {
        const merged = { ...DEFAULT_LEAD_ALERT_CONFIG, ...json.config };
        try {
          localStorage.setItem(LEAD_ALERT_STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        return { config: merged, channels };
      }
    }
  } catch {
    // Fall back to Supabase read below
  }

  const remote = await readSiteSettingFromSupabase<Partial<LeadAlertConfig>>('lead_alert_config', {
    dedicatedTable: 'lead_alert_config',
    dedicatedRowId: 'default',
    apiPath: '/api/lead-alerts/config',
  });
  if (remote.found && remote.data) {
    const merged = { ...DEFAULT_LEAD_ALERT_CONFIG, ...remote.data };
    try {
      localStorage.setItem(LEAD_ALERT_STORAGE_KEY, JSON.stringify(merged));
    } catch {}
    return { config: merged, channels };
  }

  return { config: getLocalLeadAlertConfig(), channels };
}

export async function saveLeadAlertConfig(config: LeadAlertConfig): Promise<{
  success: boolean;
  config: LeadAlertConfig;
  savedToServer: boolean;
  errorMessage?: string;
}> {
  const next: LeadAlertConfig = { ...config, updatedAt: new Date().toISOString() };
  const result = await writeSiteSettingToSupabase<LeadAlertConfig>('lead_alert_config', next, {
    dedicatedTable: 'lead_alert_config',
    dedicatedRowId: 'default',
    dedicatedTitle: 'Lead Alert Preferences',
    apiPath: '/api/lead-alerts/config',
    skipDirectClient: true,
  });

  if (result.savedToServer) {
    try {
      localStorage.setItem(LEAD_ALERT_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(LEAD_ALERT_UPDATED_EVENT));
    } catch {}
  }

  return {
    success: result.savedToServer,
    config: next,
    savedToServer: result.savedToServer,
    errorMessage: result.errorMessage,
  };
}
