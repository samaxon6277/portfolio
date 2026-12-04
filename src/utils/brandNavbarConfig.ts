import { supabase } from './supabase';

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

export const DEFAULT_BRAND_NAVBAR_CONFIG: BrandNavbarConfig = {
  logoUrl: '',
  brandName: 'SamaXon',
  tagline: 'Digital Solutions',
  showTagline: true,
  containerSizePx: 38,
  containerSize: 38,
  logoScale: 1,
  logoZoom: 1,
  offsetX: 0,
  offsetY: 0,
  borderRadiusStyle: 'rounded',
  shape: 'rounded',
  showSoft3DBackground: true,
  useSoft3DOrb: true,
};

const STORAGE_KEY = 'samaxon_brand_navbar_config';
export const BRAND_NAVBAR_UPDATED_EVENT = 'samaxon_brand_navbar_updated';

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

  const rawOrb =
    typeof raw.useSoft3DOrb === 'boolean'
      ? raw.useSoft3DOrb
      : typeof raw.showSoft3DBackground === 'boolean'
      ? raw.showSoft3DBackground
      : DEFAULT_BRAND_NAVBAR_CONFIG.showSoft3DBackground;

  return {
    logoUrl: typeof raw.logoUrl === 'string' ? raw.logoUrl : DEFAULT_BRAND_NAVBAR_CONFIG.logoUrl,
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

export function setLocalBrandNavbarConfig(config: BrandNavbarConfig): BrandNavbarConfig {
  const normalized = normalizeBrandNavbarConfig({
    ...config,
    updatedAt: new Date().toISOString(),
  });
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent(BRAND_NAVBAR_UPDATED_EVENT, { detail: normalized }));
    } catch {
      // Ignore quota errors
    }
  }
  return normalized;
}

export async function fetchBrandNavbarConfigFromSupabase(): Promise<BrandNavbarConfig> {
  const local = getBrandNavbarConfig();
  if (!supabase) return local;
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'brand_navbar_config')
      .maybeSingle();

    if (!error && data?.value) {
      const parsed = typeof data.value === 'string' ? JSON.parse(data.value) : data.value;
      const normalized = normalizeBrandNavbarConfig(parsed);
      setLocalBrandNavbarConfig(normalized);
      return normalized;
    }
  } catch {
    // Fallback to local
  }
  return local;
}

export async function saveBrandNavbarConfigToSupabase(
  config: BrandNavbarConfig
): Promise<{
  success: boolean;
  config: BrandNavbarConfig;
  syncedToCloud: boolean;
  persistedToSupabase: boolean;
  errorMessage?: string;
}> {
  const normalized = setLocalBrandNavbarConfig(config);

  if (!supabase) {
    return {
      success: true,
      config: normalized,
      syncedToCloud: false,
      persistedToSupabase: false,
      errorMessage: 'Saved locally (Supabase client is not configured in this environment).',
    };
  }

  try {
    const { error } = await supabase
      .from('site_settings')
      .upsert(
        {
          key: 'brand_navbar_config',
          value: normalized,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'key' }
      );

    if (error) {
      return {
        success: false,
        config: normalized,
        syncedToCloud: false,
        persistedToSupabase: false,
        errorMessage: error.message || 'Supabase rejected the update (check RLS policies on site_settings).',
      };
    }

    return {
      success: true,
      config: normalized,
      syncedToCloud: true,
      persistedToSupabase: true,
    };
  } catch (err: any) {
    return {
      success: false,
      config: normalized,
      syncedToCloud: false,
      persistedToSupabase: false,
      errorMessage: err?.message || 'Network error while saving to Supabase.',
    };
  }
}
