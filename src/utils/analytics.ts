// SamaXon Real-Time Analytics Tracker
// Separates production traffic (samaxon.site) from preview/localhost/admin traffic
// and de-duplicates pageviews within a 30-minute (session_id, path) window.

export type TrafficEnvironment = 'production' | 'preview' | 'localhost';

export function getTrafficEnvironment(urlOrHost?: string): TrafficEnvironment {
  let host = '';
  if (urlOrHost) {
    try {
      host = urlOrHost.includes('://') ? new URL(urlOrHost).hostname : urlOrHost;
    } catch {
      host = urlOrHost;
    }
  } else if (typeof window !== 'undefined') {
    host = window.location.hostname || '';
  }
  const h = host.toLowerCase();
  if (
    !h ||
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '0.0.0.0' ||
    h.endsWith('.local')
  ) {
    return 'localhost';
  }
  if (
    h.endsWith('.run.app') ||
    h.startsWith('ais-dev-') ||
    h.startsWith('ais-pre-') ||
    h.includes('preview') ||
    h.includes('staging')
  ) {
    return 'preview';
  }
  if (h === 'samaxon.site' || h === 'www.samaxon.site' || h.endsWith('.samaxon.site')) {
    return 'production';
  }
  return 'preview';
}

export function isAdminPath(urlOrPath?: string): boolean {
  let path = '';
  if (urlOrPath) {
    try {
      path = urlOrPath.includes('://') ? new URL(urlOrPath).pathname : urlOrPath;
    } catch {
      path = urlOrPath;
    }
  } else if (typeof window !== 'undefined') {
    path = window.location.pathname || '';
  }
  return path.toLowerCase().startsWith('/admin');
}

export function isAdminBrowserFlagged(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem('samaxon_is_admin_browser') === 'true';
  } catch {
    return false;
  }
}

const SESSION_ID_KEY = 'samaxon_analytics_session_id';
const DEDUP_MAP_KEY = 'samaxon_analytics_dedup_v1';
const DEDUP_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    let existing = sessionStorage.getItem(SESSION_ID_KEY);
    if (!existing) {
      existing = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(SESSION_ID_KEY, existing);
    }
    return existing;
  } catch {
    return `sess-mem-${Date.now().toString(36)}`;
  }
}

export function shouldTrackPublicAnalytics(pagePath?: string): boolean {
  if (typeof window === 'undefined') return false;
  if (getTrafficEnvironment() !== 'production') return false;
  if (isAdminPath(pagePath)) return false;
  if (isAdminBrowserFlagged()) return false;
  return true;
}

function normalizePath(path: string): string {
  const cleaned = (path || '/').split('?')[0].split('#')[0].trim().toLowerCase();
  if (!cleaned) return '/';
  return cleaned.length > 1 && cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
}

function wasPageViewRecentlyTracked(sessionId: string, path: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(DEDUP_MAP_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    const now = Date.now();
    // Prune expired entries
    for (const k of Object.keys(map)) {
      if (now - map[k] > DEDUP_WINDOW_MS) {
        delete map[k];
      }
    }
    const key = `${sessionId}|${normalizePath(path)}`;
    if (map[key] && now - map[key] <= DEDUP_WINDOW_MS) {
      return true;
    }
    map[key] = now;
    sessionStorage.setItem(DEDUP_MAP_KEY, JSON.stringify(map));
    return false;
  } catch {
    return false;
  }
}

async function safeTrackEvent(eventType: string, payload?: Record<string, any>) {
  try {
    const { supabaseService } = await import('./supabaseService');
    await supabaseService.trackSiteEvent(eventType, payload);
  } catch {
    // Non-blocking telemetry — ignore network/preview errors cleanly
  }
}

export interface AnalyticsBreakdown {
  totalRawEvents: number;
  realProductionPageViews: number;
  uniqueSessions: number;
  previewOrLocalCount: number;
  adminEventCount: number;
  duplicatePageViewsRemoved: number;
}

export interface AnalyticsData {
  pageViews: number;
  formStarts: number;
  formSubmits: number;
  whatsappClickouts: number;
  callClicks: number;
  chartData: number[]; // Last 7 days human traffic (production, de-duped)
  chartBots: number[]; // Last 7 days bot traffic
  breakdown?: AnalyticsBreakdown;
}

const ANALYTICS_KEY = 'samaxon_realtime_analytics_v1';

export function filterAndDedupeProductionEvents(siteEvents: any[]): {
  realPageViews: any[];
  realAllEvents: any[];
  breakdown: AnalyticsBreakdown;
} {
  let previewOrLocalCount = 0;
  let adminEventCount = 0;
  let duplicatePageViewsRemoved = 0;

  const realAllEvents: any[] = [];
  const rawProdPageViews: any[] = [];

  for (const e of siteEvents || []) {
    if (!e) continue;
    const type = String(e.event_type || '').toLowerCase();
    const meta = e.metadata || {};
    const pageUrl = String(e.page_url || meta.page || '');

    const isAdminAction =
      meta.is_admin === true ||
      type.startsWith('admin_') ||
      type.startsWith('update_') ||
      type.startsWith('delete_') ||
      isAdminPath(pageUrl);

    if (isAdminAction) {
      adminEventCount += 1;
      continue;
    }

    const env: TrafficEnvironment = meta.env || getTrafficEnvironment(pageUrl);
    if (env !== 'production') {
      previewOrLocalCount += 1;
      continue;
    }

    realAllEvents.push(e);
    if (type === 'page_view') {
      rawProdPageViews.push(e);
    }
  }

  // Sort oldest-first so the first visit inside a 30-min window is kept
  rawProdPageViews.sort(
    (a, b) =>
      new Date(a.created_at || a.createdAt || 0).getTime() -
      new Date(b.created_at || b.createdAt || 0).getTime()
  );

  const lastSeenByKey = new Map<string, number>();
  const uniqueSessionIds = new Set<string>();
  const realPageViews: any[] = [];

  for (const e of rawProdPageViews) {
    const meta = e.metadata || {};
    const pageUrl = String(e.page_url || meta.page || '/');
    let path = '/';
    try {
      path = pageUrl.includes('://') ? new URL(pageUrl).pathname : pageUrl;
    } catch {
      path = pageUrl;
    }
    const normPath = normalizePath(path);
    const visitorKey = String(
      meta.session_id || `${e.device_type || 'd'}-${e.browser || 'b'}-${e.user_agent || 'ua'}`.slice(0, 80)
    );
    uniqueSessionIds.add(visitorKey);

    const windowKey = `${visitorKey}|${normPath}`;
    const ts = new Date(e.created_at || e.createdAt || 0).getTime();
    const prevTs = lastSeenByKey.get(windowKey);

    if (prevTs !== undefined && Math.abs(ts - prevTs) <= DEDUP_WINDOW_MS) {
      duplicatePageViewsRemoved += 1;
      continue;
    }

    lastSeenByKey.set(windowKey, ts);
    realPageViews.push(e);
  }

  return {
    realPageViews,
    realAllEvents,
    breakdown: {
      totalRawEvents: (siteEvents || []).length,
      realProductionPageViews: realPageViews.length,
      uniqueSessions: uniqueSessionIds.size,
      previewOrLocalCount,
      adminEventCount,
      duplicatePageViewsRemoved,
    },
  };
}

export const analytics = {
  getStats(): AnalyticsData {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    const emptyStats: AnalyticsData = {
      pageViews: 0,
      formStarts: 0,
      formSubmits: 0,
      whatsappClickouts: 0,
      callClicks: 0,
      chartData: [0, 0, 0, 0, 0, 0, 0],
      chartBots: [0, 0, 0, 0, 0, 0, 0],
      breakdown: {
        totalRawEvents: 0,
        realProductionPageViews: 0,
        uniqueSessions: 0,
        previewOrLocalCount: 0,
        adminEventCount: 0,
        duplicatePageViewsRemoved: 0,
      },
    };
    if (!raw) return emptyStats;
    try {
      return { ...emptyStats, ...JSON.parse(raw) };
    } catch {
      return emptyStats;
    }
  },

  saveStats(data: AnalyticsData) {
    try {
      localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
    } catch {}
  },

  // Record a de-duplicated production page view
  async trackPageView(pageName: string) {
    if (!shouldTrackPublicAnalytics(pageName)) {
      return;
    }
    const sessionId = getOrCreateSessionId();
    if (wasPageViewRecentlyTracked(sessionId, pageName)) {
      return;
    }
    await safeTrackEvent('page_view', {
      page: normalizePath(pageName),
      session_id: sessionId,
      env: getTrafficEnvironment(),
      is_admin: false,
    });
    const stats = this.getStats();
    stats.pageViews += 1;
    stats.chartData[6] = (stats.chartData[6] || 0) + 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackFormStart() {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('contact_form_start', { session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
    const stats = this.getStats();
    stats.formStarts += 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackCareerFormStart() {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('career_form_start', { session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
    const stats = this.getStats();
    stats.formStarts += 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackFormSubmit() {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('contact_form_submit', { session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
    const stats = this.getStats();
    stats.formSubmits += 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackCareerFormSubmit() {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('career_form_submit', { session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
    const stats = this.getStats();
    stats.formSubmits += 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackWhatsAppClick() {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('whatsapp_click', { session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
    const stats = this.getStats();
    stats.whatsappClickouts += 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackCallClick() {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('call_button_click', { session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
    const stats = this.getStats();
    stats.callClicks = (stats.callClicks || 0) + 1;
    this.saveStats(stats);
    window.dispatchEvent(new Event('samaxon_analytics_updated'));
  },

  async trackPortfolioClick(projectId: string) {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('portfolio_click', { projectId, session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
  },

  async trackServicePageView(serviceId: string) {
    if (!shouldTrackPublicAnalytics()) return;
    await safeTrackEvent('service_page_view', { serviceId, session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
  },

  async trackAdminLogin(email: string) {
    await safeTrackEvent('admin_login', { email, is_admin: true });
  },

  async trackAdminLogout() {
    await safeTrackEvent('admin_logout', { is_admin: true });
  },

  // Compute clean production-only de-duplicated analytics from DB rows
  computeStatsFromDatabase(
    siteEvents: any[],
    crawlerLogs: any[],
    leadsCount: number,
    careersCount: number
  ): AnalyticsData {
    const { realPageViews, realAllEvents, breakdown } = filterAndDedupeProductionEvents(siteEvents);

    const formStarts = realAllEvents.filter(
      (e) => e.event_type === 'contact_form_start' || e.event_type === 'career_form_start'
    ).length;
    const formSubmits = leadsCount + careersCount;
    const whatsappClickouts = realAllEvents.filter((e) => e.event_type === 'whatsapp_click').length;
    const callClicks = realAllEvents.filter((e) => e.event_type === 'call_button_click').length;

    const chartData = [0, 0, 0, 0, 0, 0, 0];
    const chartBots = [0, 0, 0, 0, 0, 0, 0];

    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;

    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(now.getTime() - (6 - i) * dayMs);
      const targetDateString = targetDate.toISOString().split('T')[0];

      chartData[i] = realPageViews.filter((e) => {
        const dStr = e.created_at || e.createdAt;
        if (!dStr) return false;
        const parsedDate = new Date(dStr);
        if (isNaN(parsedDate.getTime())) return false;
        return parsedDate.toISOString().split('T')[0] === targetDateString;
      }).length;

      chartBots[i] = (crawlerLogs || []).filter((b) => {
        const dStr = b.created_at || b.createdAt;
        if (!dStr) return false;
        const parsedDate = new Date(dStr);
        if (isNaN(parsedDate.getTime())) return false;
        return parsedDate.toISOString().split('T')[0] === targetDateString;
      }).length;
    }

    const calculated: AnalyticsData = {
      pageViews: realPageViews.length,
      formStarts,
      formSubmits,
      whatsappClickouts,
      callClicks,
      chartData,
      chartBots,
      breakdown,
    };

    this.saveStats(calculated);
    return calculated;
  },

  syncWithDatabase(_dbLeadsCount: number, _dbJobAppsCount: number) {
    // Signature retained for compatibility
  },
};

export function trackToolUsage(toolId: string) {
  if (!shouldTrackPublicAnalytics()) return;
  void safeTrackEvent('tool_usage', { toolId, session_id: getOrCreateSessionId(), env: getTrafficEnvironment() });
}
