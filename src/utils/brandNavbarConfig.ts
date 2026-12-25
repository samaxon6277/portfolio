import {
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
  uploadBrandLogoToStorage,
} from './supabaseSiteConfig';

export interface BrandNavbarConfig {
  logoUrl: string;
  brandName: string;
  tagline: string;
  showTagline: boolean;
  containerSizePx: number;
  containerSize: number;
  logoScale: number;
  logoZoom: number;
  offsetX: number;
  offsetY: number;
  borderRadiusStyle: 'rounded' | 'circle' | 'squircle';
  shape: 'rounded' | 'circle' | 'squircle';
  showSoft3DBackground: boolean;
  useSoft3DOrb: boolean;
  updatedAt?: string;
}

export const DEFAULT_BRAND_LOGO_URL = '/assets/brand/samaxon-logo.webp?v=5';

export const DEFAULT_BRAND_NAVBAR_CONFIG: BrandNavbarConfig = {
  logoUrl: DEFAULT_BRAND_LOGO_URL,
  brandName: 'SamaXon',
  tagline: 'Digital Solutions',
  showTagline: true,
  containerSizePx: 40,
  containerSize: 40,
  logoScale: 1,
  logoZoom: 1,
  offsetX: 0,
  offsetY: 0,
  borderRadiusStyle: 'rounded',
  shape: 'rounded',
  showSoft3DBackground: false,
  useSoft3DOrb: false,
};

const STORAGE_KEY = 'samaxon_brand_navbar_config';
export const BRAND_NAVBAR_UPDATED_EVENT = 'samaxon_brand_navbar_updated';

function isLegacyOrEmptyLogo(url?: unknown): boolean {
  if (typeof url !== 'string') return true;
  const trimmed = url.trim();
  return (
    !trimmed ||
    trimmed === 'S' ||
    trimmed === '/logo.png' ||
    trimmed === '/assets/brand/samaxon-logo.webp' ||
    trimmed.length <= 4
  );
}

export function isBase64DataUrl(url?: unknown): boolean {
  return typeof url === 'string' && url.trim().startsWith('data:');
}

export function normalizeBrandNavbarConfig(raw?: Partial<BrandNavbarConfig> | null): BrandNavbarConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_BRAND_NAVBAR_CONFIG };
  }

  const rawSize =
    typeof raw.containerSize === 'number' && !Number.isNaN(raw.containerSize)
      ? raw.containerSize
      : typeof raw.containerSizePx === 'number' && !Number.isNaN(raw.containerSizePx)
      ? raw.containerSizePx
      : DEFAULT_BRAND_NAVBAR_CONFIG.containerSizePx;
  const clampedSize = Math.min(52, Math.max(28, rawSize));

  const rawZoom =
    typeof raw.logoZoom === 'number' && !Number.isNaN(raw.logoZoom)
      ? raw.logoZoom
      : typeof raw.logoScale === 'number' && !Number.isNaN(raw.logoScale)
      ? raw.logoScale
      : DEFAULT_BRAND_NAVBAR_CONFIG.logoScale;
  const clampedZoom = Math.min(2.4, Math.max(0.5, rawZoom));

  const rawShape = raw.shape || raw.borderRadiusStyle;
  const normalizedShape: 'rounded' | 'circle' | 'squircle' =
    rawShape === 'circle' || rawShape === 'squircle' || rawShape === 'rounded'
      ? rawShape
      : DEFAULT_BRAND_NAVBAR_CONFIG.borderRadiusStyle;

  const useDefaultLogo = isLegacyOrEmptyLogo(raw.logoUrl);
  const resolvedLogoUrl = useDefaultLogo ? DEFAULT_BRAND_LOGO_URL : String(raw.logoUrl).trim();

  const rawOrb = useDefaultLogo
    ? false
    : typeof raw.useSoft3DOrb === 'boolean'
    ? raw.useSoft3DOrb
    : typeof raw.showSoft3DBackground === 'boolean'
    ? raw.showSoft3DBackground
    : DEFAULT_BRAND_NAVBAR_CONFIG.showSoft3DBackground;

  return {
    logoUrl: resolvedLogoUrl,
    brandName:
      typeof raw.brandName === 'string' && raw.brandName.trim()
        ? raw.brandName.trim()
        : DEFAULT_BRAND_NAVBAR_CONFIG.brandName,
    tagline: typeof raw.tagline === 'string' ? raw.tagline.trim() : DEFAULT_BRAND_NAVBAR_CONFIG.tagline,
    showTagline:
      typeof raw.showTagline === 'boolean' ? raw.showTagline : DEFAULT_BRAND_NAVBAR_CONFIG.showTagline,
    containerSizePx: clampedSize,
    containerSize: clampedSize,
    logoScale: clampedZoom,
    logoZoom: clampedZoom,
    offsetX:
      typeof raw.offsetX === 'number' && !Number.isNaN(raw.offsetX)
        ? Math.min(24, Math.max(-24, raw.offsetX))
        : DEFAULT_BRAND_NAVBAR_CONFIG.offsetX,
    offsetY:
      typeof raw.offsetY === 'number' && !Number.isNaN(raw.offsetY)
        ? Math.min(24, Math.max(-24, raw.offsetY))
        : DEFAULT_BRAND_NAVBAR_CONFIG.offsetY,
    borderRadiusStyle: normalizedShape,
    shape: normalizedShape,
    showSoft3DBackground: rawOrb,
    useSoft3DOrb: rawOrb,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export function getBrandNavbarConfig(): BrandNavbarConfig {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_BRAND_NAVBAR_CONFIG };
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeBrandNavbarConfig(JSON.parse(saved));
    }
    const legacy = localStorage.getItem('samaxon_navbar_config');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      return normalizeBrandNavbarConfig({
        logoUrl: parsed.logoUrl || '',
        brandName: parsed.brandName || 'SamaXon',
        containerSizePx: parsed.containerHeight ? Math.min(52, Math.max(28, parsed.containerHeight)) : 38,
        logoScale: parsed.scale || 1,
        offsetX: parsed.xOffset || 0,
        offsetY: parsed.yOffset || 0,
      });
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_BRAND_NAVBAR_CONFIG };
}

export function syncFaviconWithLogo(logoUrl?: string): void {
  if (typeof document === 'undefined') return;
  const href = !isLegacyOrEmptyLogo(logoUrl) ? String(logoUrl).trim() : '/favicon.png?v=5';
  const iconLinks = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
  if (iconLinks.length === 0) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = href;
    document.head.appendChild(link);
    return;
  }
  iconLinks.forEach((link) => {
    if (!isLegacyOrEmptyLogo(logoUrl) && !href.endsWith('/samaxon-logo.webp?v=5')) {
      link.href = href;
    } else if (link.getAttribute('type') === 'image/png') {
      link.href = '/favicon.png?v=5';
    }
  });
}

export function setLocalBrandNavbarConfig(config: BrandNavbarConfig): BrandNavbarConfig {
  const normalized = normalizeBrandNavbarConfig({
    ...config,
    updatedAt: config.updatedAt || new Date().toISOString(),
  });
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      // Mirror logoUrl into samaxon_website_settings cache so legacy consumers stay aligned
      try {
        const wsRaw = localStorage.getItem('samaxon_website_settings');
        if (wsRaw) {
          const wsParsed = JSON.parse(wsRaw);
          wsParsed.logoUrl = normalized.logoUrl;
          wsParsed.faviconUrl = normalized.logoUrl;
          localStorage.setItem('samaxon_website_settings', JSON.stringify(wsParsed));
          window.dispatchEvent(new Event('samaxon_website_settings_updated'));
        }
      } catch {
        // Ignore mirror error
      }
      syncFaviconWithLogo(normalized.logoUrl);
      window.dispatchEvent(new CustomEvent(BRAND_NAVBAR_UPDATED_EVENT, { detail: normalized }));
    } catch {
      // Ignore quota errors
    }
  }
  return normalized;
}

export async function fetchBrandNavbarConfigFromSupabase(): Promise<BrandNavbarConfig> {
  const remote = await readSiteSettingFromSupabase<Partial<BrandNavbarConfig>>('brand', {
    apiPath: '/api/site-config/brand',
  });
  if (remote.found && remote.data) {
    const normalized = normalizeBrandNavbarConfig(remote.data);
    setLocalBrandNavbarConfig(normalized);
    return normalized;
  }
  const local = getBrandNavbarConfig();
  syncFaviconWithLogo(local.logoUrl);
  return local;
}

export { uploadBrandLogoToStorage };

export async function saveBrandNavbarConfigToSupabase(
  config: BrandNavbarConfig
): Promise<{
  success: boolean;
  config: BrandNavbarConfig;
  syncedToCloud: boolean;
  persistedToSupabase: boolean;
  errorMessage?: string;
}> {
  const normalized = normalizeBrandNavbarConfig({
    ...config,
    updatedAt: new Date().toISOString(),
  });

  if (isBase64DataUrl(normalized.logoUrl)) {
    return {
      success: false,
      config: normalized,
      syncedToCloud: false,
      persistedToSupabase: false,
      errorMessage:
        'Logo must be uploaded to Supabase Storage (samaxon-media bucket) first so its public URL is saved instead of base64.',
    };
  }

  const result = await writeSiteSettingToSupabase<BrandNavbarConfig>('brand', normalized, {
    extraField: 'brand',
    logoUrl: normalized.logoUrl,
    siteName: normalized.brandName,
    apiPath: '/api/site-config/brand',
  });

  if (result.savedToServer) {
    setLocalBrandNavbarConfig(normalized);
    return {
      success: true,
      config: normalized,
      syncedToCloud: true,
      persistedToSupabase: true,
    };
  }

  return {
    success: false,
    config: normalized,
    syncedToCloud: false,
    persistedToSupabase: false,
    errorMessage: result.errorMessage || 'Could not save Brand & Logo configuration to Supabase.',
  };
}
