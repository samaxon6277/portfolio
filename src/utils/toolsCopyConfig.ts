import { getAdminAuthHeaders } from './supabaseSiteConfig';

export interface ToolsCopyConfig {
  roiContextLine: string;
  roiDisclaimerNote: string;
  roiConservativeLabel: string;
  roiModerateLabel: string;
  roiOptimisticLabel: string;
  launchReadinessIntro: string;
  updatedAt?: string;
}

export const DEFAULT_TOOLS_COPY: ToolsCopyConfig = {
  roiContextLine:
    'Enter your own traffic, conversion rate, and project cost to explore possible scenarios. Estimates only.',
  roiDisclaimerNote:
    'These numbers are simple estimates assuming steady monthly traffic and the conversion uplift you select. They are not predictions or promises of sales results.',
  roiConservativeLabel: 'Conservative',
  roiModerateLabel: 'Moderate',
  roiOptimisticLabel: 'Optimistic',
  launchReadinessIntro:
    'Work through practical pre-launch checks in plain English and optionally inspect a public page URL.',
};

const STORAGE_KEY = 'samaxon_tools_copy_overrides_v1';
const UPDATE_EVENT = 'samaxon_tools_copy_updated';

export function getLocalToolsCopy(): ToolsCopyConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TOOLS_COPY;
    const parsed = JSON.parse(raw);
    return {
      roiContextLine: String(parsed?.roiContextLine || '').trim() || DEFAULT_TOOLS_COPY.roiContextLine,
      roiDisclaimerNote: String(parsed?.roiDisclaimerNote || '').trim() || DEFAULT_TOOLS_COPY.roiDisclaimerNote,
      roiConservativeLabel: String(parsed?.roiConservativeLabel || '').trim() || DEFAULT_TOOLS_COPY.roiConservativeLabel,
      roiModerateLabel: String(parsed?.roiModerateLabel || '').trim() || DEFAULT_TOOLS_COPY.roiModerateLabel,
      roiOptimisticLabel: String(parsed?.roiOptimisticLabel || '').trim() || DEFAULT_TOOLS_COPY.roiOptimisticLabel,
      launchReadinessIntro: String(parsed?.launchReadinessIntro || '').trim() || DEFAULT_TOOLS_COPY.launchReadinessIntro,
      updatedAt: parsed?.updatedAt || undefined,
    };
  } catch {
    return DEFAULT_TOOLS_COPY;
  }
}

export async function fetchToolsCopyFromServer(): Promise<ToolsCopyConfig> {
  try {
    const resp = await fetch('/api/site-config/tools_copy', { cache: 'no-store' });
    if (!resp.ok) return getLocalToolsCopy();
    const json = await resp.json().catch(() => null);
    const data = json?.data;
    if (data && typeof data === 'object') {
      const merged: ToolsCopyConfig = {
        roiContextLine: String(data.roiContextLine || '').trim() || DEFAULT_TOOLS_COPY.roiContextLine,
        roiDisclaimerNote: String(data.roiDisclaimerNote || '').trim() || DEFAULT_TOOLS_COPY.roiDisclaimerNote,
        roiConservativeLabel: String(data.roiConservativeLabel || '').trim() || DEFAULT_TOOLS_COPY.roiConservativeLabel,
        roiModerateLabel: String(data.roiModerateLabel || '').trim() || DEFAULT_TOOLS_COPY.roiModerateLabel,
        roiOptimisticLabel: String(data.roiOptimisticLabel || '').trim() || DEFAULT_TOOLS_COPY.roiOptimisticLabel,
        launchReadinessIntro: String(data.launchReadinessIntro || '').trim() || DEFAULT_TOOLS_COPY.launchReadinessIntro,
        updatedAt: data.updatedAt || undefined,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
      } catch {}
      return merged;
    }
  } catch {}
  return getLocalToolsCopy();
}

export async function saveToolsCopyToServer(
  next: ToolsCopyConfig
): Promise<{ savedToServer: boolean; error?: string; config: ToolsCopyConfig }> {
  const payload: ToolsCopyConfig = {
    roiContextLine: next.roiContextLine.trim() || DEFAULT_TOOLS_COPY.roiContextLine,
    roiDisclaimerNote: next.roiDisclaimerNote.trim() || DEFAULT_TOOLS_COPY.roiDisclaimerNote,
    roiConservativeLabel: next.roiConservativeLabel.trim() || DEFAULT_TOOLS_COPY.roiConservativeLabel,
    roiModerateLabel: next.roiModerateLabel.trim() || DEFAULT_TOOLS_COPY.roiModerateLabel,
    roiOptimisticLabel: next.roiOptimisticLabel.trim() || DEFAULT_TOOLS_COPY.roiOptimisticLabel,
    launchReadinessIntro: next.launchReadinessIntro.trim() || DEFAULT_TOOLS_COPY.launchReadinessIntro,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
  } catch {}

  try {
    const headers = await getAdminAuthHeaders();
    const resp = await fetch('/api/site-config/tools_copy', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json?.success) {
      return {
        savedToServer: false,
        error: json?.error || 'Could not save tool copy to the server.',
        config: payload,
      };
    }
    return { savedToServer: true, config: payload };
  } catch {
    return {
      savedToServer: false,
      error: 'Could not reach the server to save tool copy.',
      config: payload,
    };
  }
}

export { UPDATE_EVENT as TOOLS_COPY_UPDATED_EVENT };
