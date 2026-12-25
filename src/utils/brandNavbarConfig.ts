import type { CSSProperties } from 'react';
import {
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
  uploadBrandLogoToStorage,
} from './supabaseSiteConfig';

export type LogoPlacementKey = 'navbar' | 'footer' | 'adminSidebar' | 'signIn' | 'favicon';

export interface LogoPlacementConfig {
  sizePx: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
  paddingPx: number;
  borderRadiusPx: number;
  bgEnabled: boolean;
  bgColor: string;
}

export interface FaviconPlacementConfig {
  zoom: number;
  paddingPx: number;
  borderRadiusPx: number;
  bgEnabled: boolean;
  bgColor: string;
}

export interface BrandLogoPlacements {
  navbar: LogoPlacementConfig;
  footer: LogoPlacementConfig;
  adminSidebar: LogoPlacementConfig;
  signIn: LogoPlacementConfig;
  favicon: FaviconPlacementConfig;
}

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
  placements?: BrandLogoPlacements;
  updatedAt?: string;
}

export const DEFAULT_BRAND_LOGO_URL = '/assets/brand/samaxon-logo.webp?v=5';

export const DEFAULT_PLACEMENT_CONFIGS: BrandLogoPlacements = {
  navbar: {
    sizePx: 40,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    paddingPx: 0,
    borderRadiusPx: 11,
    bgEnabled: false,
    bgColor: '#FFFFFF',
  },
  footer: {
    sizePx: 44,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    paddingPx: 0,
    borderRadiusPx: 12,
    bgEnabled: false,
    bgColor: '#FFFFFF',
  },
  adminSidebar: {
    sizePx: 40,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    paddingPx: 0,
    borderRadiusPx: 12,
    bgEnabled: false,
    bgColor: '#FFFFFF',
  },
  signIn: {
    sizePx: 76,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    paddingPx: 0,
    borderRadiusPx: 18,
    bgEnabled: false,
    bgColor: '#FFFFFF',
  },
  favicon: {
    zoom: 1,
    paddingPx: 2,
    borderRadiusPx: 12,
    bgEnabled: false,
    bgColor: '#0B1A3B',
  },
};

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
  placements: {
    navbar: { ...DEFAULT_PLACEMENT_CONFIGS.navbar },
    footer: { ...DEFAULT_PLACEMENT_CONFIGS.footer },
    adminSidebar: { ...DEFAULT_PLACEMENT_CONFIGS.adminSidebar },
    signIn: { ...DEFAULT_PLACEMENT_CONFIGS.signIn },
    favicon: { ...DEFAULT_PLACEMENT_CONFIGS.favicon },
  },
};

const STORAGE_KEY = 'samaxon_brand_navbar_config';
export const BRAND_NAVBAR_UPDATED_EVENT = 'samaxon_brand_navbar_updated';

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function normalizeHexColor(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function shapeToRadiusPx(shape: 'rounded' | 'circle' | 'squircle', sizePx: number): number {
  if (shape === 'circle') return Math.round(sizePx / 2);
  if (shape === 'squircle') return Math.round(sizePx * 0.34);
  return Math.round(sizePx * 0.275);
}

function radiusPxToShape(radiusPx: number, sizePx: number): 'rounded' | 'circle' | 'squircle' {
  if (radiusPx >= sizePx * 0.44) return 'circle';
  if (radiusPx >= sizePx * 0.31) return 'squircle';
  return 'rounded';
}

function normalizePlacement(
  raw: Partial<LogoPlacementConfig> | undefined,
  fallback: LogoPlacementConfig,
  sizeBounds: [number, number]
): LogoPlacementConfig {
  const sizePx = Math.round(clampNumber(raw?.sizePx, sizeBounds[0], sizeBounds[1], fallback.sizePx));
  return {
    sizePx,
    zoom: Number(clampNumber(raw?.zoom, 0.5, 2.4, fallback.zoom).toFixed(2)),
    offsetX: Math.round(clampNumber(raw?.offsetX, -24, 24, fallback.offsetX)),
    offsetY: Math.round(clampNumber(raw?.offsetY, -24, 24, fallback.offsetY)),
    paddingPx: Math.round(clampNumber(raw?.paddingPx, 0, 20, fallback.paddingPx)),
    borderRadiusPx: Math.round(clampNumber(raw?.borderRadiusPx, 0, 56, fallback.borderRadiusPx)),
    bgEnabled: typeof raw?.bgEnabled === 'boolean' ? raw.bgEnabled : fallback.bgEnabled,
    bgColor: normalizeHexColor(raw?.bgColor, fallback.bgColor),
  };
}

function normalizeFaviconPlacement(
  raw: Partial<FaviconPlacementConfig> | undefined,
  fallback: FaviconPlacementConfig
): FaviconPlacementConfig {
  return {
    zoom: Number(clampNumber(raw?.zoom, 0.6, 2.0, fallback.zoom).toFixed(2)),
    paddingPx: Math.round(clampNumber(raw?.paddingPx, 0, 18, fallback.paddingPx)),
    borderRadiusPx: Math.round(clampNumber(raw?.borderRadiusPx, 0, 32, fallback.borderRadiusPx)),
    bgEnabled: typeof raw?.bgEnabled === 'boolean' ? raw.bgEnabled : fallback.bgEnabled,
    bgColor: normalizeHexColor(raw?.bgColor, fallback.bgColor),
  };
}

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
    return {
      ...DEFAULT_BRAND_NAVBAR_CONFIG,
      placements: {
        navbar: { ...DEFAULT_PLACEMENT_CONFIGS.navbar },
        footer: { ...DEFAULT_PLACEMENT_CONFIGS.footer },
        adminSidebar: { ...DEFAULT_PLACEMENT_CONFIGS.adminSidebar },
        signIn: { ...DEFAULT_PLACEMENT_CONFIGS.signIn },
        favicon: { ...DEFAULT_PLACEMENT_CONFIGS.favicon },
      },
    };
  }

  const rawSize =
    typeof raw.containerSize === 'number' && !Number.isNaN(raw.containerSize)
      ? raw.containerSize
      : typeof raw.containerSizePx === 'number' && !Number.isNaN(raw.containerSizePx)
      ? raw.containerSizePx
      : DEFAULT_BRAND_NAVBAR_CONFIG.containerSizePx;
  const clampedSize = Math.round(Math.min(56, Math.max(28, rawSize)));

  const rawZoom =
    typeof raw.logoZoom === 'number' && !Number.isNaN(raw.logoZoom)
      ? raw.logoZoom
      : typeof raw.logoScale === 'number' && !Number.isNaN(raw.logoScale)
      ? raw.logoScale
      : DEFAULT_BRAND_NAVBAR_CONFIG.logoScale;
  const clampedZoom = Number(Math.min(2.4, Math.max(0.5, rawZoom)).toFixed(2));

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

  const legacyOffsetX = Math.round(clampNumber(raw.offsetX, -24, 24, DEFAULT_BRAND_NAVBAR_CONFIG.offsetX));
  const legacyOffsetY = Math.round(clampNumber(raw.offsetY, -24, 24, DEFAULT_BRAND_NAVBAR_CONFIG.offsetY));

  const legacyNavbarFallback: LogoPlacementConfig = {
    sizePx: clampedSize,
    zoom: clampedZoom,
    offsetX: legacyOffsetX,
    offsetY: legacyOffsetY,
    paddingPx: 0,
    borderRadiusPx: shapeToRadiusPx(normalizedShape, clampedSize),
    bgEnabled: false,
    bgColor: '#FFFFFF',
  };

  const rawPlacements = raw.placements;
  const navbar = normalizePlacement(rawPlacements?.navbar, legacyNavbarFallback, [28, 56]);
  const footer = normalizePlacement(
    rawPlacements?.footer,
    {
      ...DEFAULT_PLACEMENT_CONFIGS.footer,
      zoom: clampedZoom,
      offsetX: legacyOffsetX,
      offsetY: legacyOffsetY,
    },
    [32, 72]
  );
  const adminSidebar = normalizePlacement(
    rawPlacements?.adminSidebar,
    {
      ...DEFAULT_PLACEMENT_CONFIGS.adminSidebar,
      zoom: clampedZoom,
      offsetX: legacyOffsetX,
      offsetY: legacyOffsetY,
    },
    [28, 56]
  );
  const signIn = normalizePlacement(
    rawPlacements?.signIn,
    {
      ...DEFAULT_PLACEMENT_CONFIGS.signIn,
      zoom: clampedZoom,
      offsetX: legacyOffsetX,
      offsetY: legacyOffsetY,
    },
    [48, 112]
  );
  const favicon = normalizeFaviconPlacement(rawPlacements?.favicon, DEFAULT_PLACEMENT_CONFIGS.favicon);

  const syncedShape = radiusPxToShape(navbar.borderRadiusPx, navbar.sizePx);

  return {
    logoUrl: resolvedLogoUrl,
    brandName:
      typeof raw.brandName === 'string' && raw.brandName.trim()
        ? raw.brandName.trim()
        : DEFAULT_BRAND_NAVBAR_CONFIG.brandName,
    tagline: typeof raw.tagline === 'string' ? raw.tagline.trim() : DEFAULT_BRAND_NAVBAR_CONFIG.tagline,
    showTagline:
      typeof raw.showTagline === 'boolean' ? raw.showTagline : DEFAULT_BRAND_NAVBAR_CONFIG.showTagline,
    // Keep top-level legacy fields mirrored to navbar placement for backwards compatibility
    containerSizePx: navbar.sizePx,
    containerSize: navbar.sizePx,
    logoScale: navbar.zoom,
    logoZoom: navbar.zoom,
    offsetX: navbar.offsetX,
    offsetY: navbar.offsetY,
    borderRadiusStyle: syncedShape,
    shape: syncedShape,
    showSoft3DBackground: rawOrb,
    useSoft3DOrb: rawOrb,
    placements: {
      navbar,
      footer,
      adminSidebar,
      signIn,
      favicon,
    },
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export function getResolvedPlacement(
  config: BrandNavbarConfig,
  key: 'navbar' | 'footer' | 'adminSidebar' | 'signIn'
): LogoPlacementConfig {
  const existing = config.placements?.[key];
  if (existing) return existing;
  const fallback = DEFAULT_PLACEMENT_CONFIGS[key];
  if (key === 'navbar') {
    return {
      sizePx: config.containerSizePx || fallback.sizePx,
      zoom: config.logoScale || fallback.zoom,
      offsetX: config.offsetX || 0,
      offsetY: config.offsetY || 0,
      paddingPx: 0,
      borderRadiusPx: shapeToRadiusPx(config.borderRadiusStyle || 'rounded', config.containerSizePx || fallback.sizePx),
      bgEnabled: false,
      bgColor: '#FFFFFF',
    };
  }
  return {
    ...fallback,
    zoom: config.logoScale || fallback.zoom,
    offsetX: config.offsetX || 0,
    offsetY: config.offsetY || 0,
  };
}

export function getResolvedFaviconPlacement(config: BrandNavbarConfig): FaviconPlacementConfig {
  return config.placements?.favicon ?? { ...DEFAULT_PLACEMENT_CONFIGS.favicon };
}

/**
 * Shared style calculator for every logo placement (Navbar, Footer, Admin Sidebar, Sign-In, Previews).
 * Guarantees transparent PNGs never render with a forced white box, and prevents edge clipping
 * when background surface is off (overflow: 'visible').
 */
export function getLogoFrameStyles(
  placement: LogoPlacementConfig,
  options?: {
    sizeMultiplier?: number;
    forceTransparent?: boolean;
    useSoft3DOrb?: boolean;
  }
): {
  containerStyle: CSSProperties;
  imageStyle: CSSProperties;
  boxSizePx: number;
  hasSurface: boolean;
} {
  const mult = options?.sizeMultiplier ?? 1;
  const boxSizePx = Math.round(placement.sizePx * mult);
  const padPx = Math.round(placement.paddingPx * mult);
  const radiusPx = Math.round(placement.borderRadiusPx * mult);
  const forceTransparent = Boolean(options?.forceTransparent);
  const useOrb = !forceTransparent && Boolean(options?.useSoft3DOrb);
  const useBg = !forceTransparent && !useOrb && placement.bgEnabled;
  const hasSurface = useOrb || useBg;

  const containerStyle: CSSProperties = {
    width: `${boxSizePx}px`,
    height: `${boxSizePx}px`,
    padding: `${padPx}px`,
    borderRadius: hasSurface ? `${radiusPx}px` : undefined,
    backgroundColor: useBg ? placement.bgColor : 'transparent',
    overflow: hasSurface ? 'hidden' : 'visible',
    boxSizing: 'border-box',
  };

  if (useBg) {
    containerStyle.border = '1px solid rgba(15, 23, 42, 0.08)';
    containerStyle.boxShadow = '0 6px 14px -4px rgba(15, 23, 42, 0.10)';
  } else if (!useOrb) {
    containerStyle.border = '0';
    containerStyle.boxShadow = 'none';
  }

  const imageStyle: CSSProperties = {
    transform: `translate3d(${placement.offsetX * mult}px, ${placement.offsetY * mult}px, 0) scale(${placement.zoom})`,
    transformOrigin: 'center center',
    borderRadius: !hasSurface && radiusPx > 0 ? `${Math.min(radiusPx, Math.round(boxSizePx / 2))}px` : undefined,
  };

  return { containerStyle, imageStyle, boxSizePx, hasSurface };
}

export function isPlacementPotentiallyClipped(placement: LogoPlacementConfig): boolean {
  if (!placement.bgEnabled) return false;
  const innerSize = Math.max(8, placement.sizePx - placement.paddingPx * 2);
  const scaledOverflow = (innerSize * placement.zoom - placement.sizePx) / 2;
  const maxOffset = Math.max(Math.abs(placement.offsetX), Math.abs(placement.offsetY));
  return scaledOverflow + maxOffset > 2;
}

export function getBrandNavbarConfig(): BrandNavbarConfig {
  if (typeof window === 'undefined') {
    return normalizeBrandNavbarConfig(DEFAULT_BRAND_NAVBAR_CONFIG);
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
        containerSizePx: parsed.containerHeight ? Math.min(52, Math.max(28, parsed.containerHeight)) : 40,
        logoScale: parsed.scale || 1,
        offsetX: parsed.xOffset || 0,
        offsetY: parsed.yOffset || 0,
      });
    }
  } catch {
    // Ignore storage read errors
  }
  return normalizeBrandNavbarConfig(DEFAULT_BRAND_NAVBAR_CONFIG);
}

function applyFaviconHref(href: string): void {
  if (typeof document === 'undefined') return;
  const iconLinks = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
  if (iconLinks.length === 0) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = href;
    document.head.appendChild(link);
    return;
  }
  iconLinks.forEach((link) => {
    link.href = href;
  });
}

function hasCustomFaviconStyling(favicon?: FaviconPlacementConfig): boolean {
  if (!favicon) return false;
  return (
    favicon.bgEnabled ||
    favicon.paddingPx !== DEFAULT_PLACEMENT_CONFIGS.favicon.paddingPx ||
    favicon.borderRadiusPx !== DEFAULT_PLACEMENT_CONFIGS.favicon.borderRadiusPx ||
    Math.abs(favicon.zoom - 1) > 0.01
  );
}

export function syncFaviconWithLogo(logoUrl?: string, favicon?: FaviconPlacementConfig): void {
  if (typeof document === 'undefined') return;
  const isDefault = isLegacyOrEmptyLogo(logoUrl) || String(logoUrl).endsWith('/samaxon-logo.webp?v=5');
  const rawHref = !isLegacyOrEmptyLogo(logoUrl) ? String(logoUrl).trim() : '/favicon.png?v=5';

  if (isDefault && !hasCustomFaviconStyling(favicon)) {
    const iconLinks = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
    iconLinks.forEach((link) => {
      if (link.getAttribute('type') === 'image/png') {
        link.href = '/favicon.png?v=5';
      }
    });
    return;
  }

  // Render rounded/padded/background-tinted 64x64 favicon when customization is configured
  if (hasCustomFaviconStyling(favicon) && favicon) {
    try {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.clearRect(0, 0, size, size);
          const radius = Math.min(size / 2, Math.max(0, favicon.borderRadiusPx * 2));
          ctx.beginPath();
          ctx.moveTo(radius, 0);
          ctx.lineTo(size - radius, 0);
          ctx.quadraticCurveTo(size, 0, size, radius);
          ctx.lineTo(size, size - radius);
          ctx.quadraticCurveTo(size, size, size - radius, size);
          ctx.lineTo(radius, size);
          ctx.quadraticCurveTo(0, size, 0, size - radius);
          ctx.lineTo(0, radius);
          ctx.quadraticCurveTo(0, 0, radius, 0);
          ctx.closePath();
          ctx.save();
          ctx.clip();

          if (favicon.bgEnabled) {
            ctx.fillStyle = favicon.bgColor;
            ctx.fillRect(0, 0, size, size);
          }

          const pad = favicon.paddingPx * 2;
          const avail = Math.max(12, size - pad * 2);
          const scale = Math.min(avail / img.width, avail / img.height) * favicon.zoom;
          const dw = img.width * scale;
          const dh = img.height * scale;
          const dx = (size - dw) / 2;
          const dy = (size - dh) / 2;
          ctx.drawImage(img, dx, dy, dw, dh);
          ctx.restore();

          try {
            applyFaviconHref(canvas.toDataURL('image/png'));
          } catch {
            applyFaviconHref(rawHref);
          }
        };
        img.onerror = () => applyFaviconHref(rawHref);
        img.src = rawHref;
        return;
      }
    } catch {
      // Fallback below
    }
  }

  applyFaviconHref(rawHref);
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
      syncFaviconWithLogo(normalized.logoUrl, getResolvedFaviconPlacement(normalized));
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
  syncFaviconWithLogo(local.logoUrl, getResolvedFaviconPlacement(local));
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
