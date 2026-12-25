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
  try {
    const res = await fetch('/api/lead-alerts/config');
    if (res.ok) {
      const json = await res.json();
      if (json && json.config) {
        try {
          localStorage.setItem(LEAD_ALERT_STORAGE_KEY, JSON.stringify(json.config));
        } catch {}
        return {
          config: { ...DEFAULT_LEAD_ALERT_CONFIG, ...json.config },
          channels: json.channels || {
            inAdminRealtime: true,
            whatsAppOneTap: true,
            emailResendConfigured: false,
            telegramConfigured: false,
            webhookConfigured: false,
          },
        };
      }
    }
  } catch {}
  return {
    config: getLocalLeadAlertConfig(),
    channels: {
      inAdminRealtime: true,
      whatsAppOneTap: true,
      emailResendConfigured: false,
      telegramConfigured: false,
      webhookConfigured: false,
    },
  };
}

export async function saveLeadAlertConfig(config: LeadAlertConfig): Promise<LeadAlertConfig> {
  const next: LeadAlertConfig = { ...config, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(LEAD_ALERT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(LEAD_ALERT_UPDATED_EVENT));
  } catch {}
  try {
    await fetch('/api/lead-alerts/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
  } catch {}
  return next;
}
