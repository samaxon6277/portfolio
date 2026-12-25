import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Upload,
  RotateCcw,
  Save,
  Smartphone,
  Monitor,
  Move,
  Undo2,
  Layers,
  Crosshair,
  ShieldCheck,
  ArrowUpRight,
  Sliders,
  Copy,
  AlertTriangle,
  Globe,
  PanelLeft,
  KeyRound,
  LayoutTemplate,
  Navigation,
} from 'lucide-react';
import {
  BrandNavbarConfig,
  LogoPlacementKey,
  LogoPlacementConfig,
  FaviconPlacementConfig,
  DEFAULT_BRAND_LOGO_URL,
  DEFAULT_PLACEMENT_CONFIGS,
  getBrandNavbarConfig,
  getResolvedPlacement,
  getResolvedFaviconPlacement,
  getLogoFrameStyles,
  isPlacementPotentiallyClipped,
  fetchBrandNavbarConfigFromSupabase,
  saveBrandNavbarConfigToSupabase,
  uploadBrandLogoToStorage,
  isBase64DataUrl,
} from '../../utils/brandNavbarConfig';
import CustomDropzone from '../ui/CustomDropzone';
import CustomSlider from '../ui/CustomSlider';

interface NavbarStudioProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

type StandardPlacementKey = 'navbar' | 'footer' | 'adminSidebar' | 'signIn';

const PLACEMENT_META: Record<
  LogoPlacementKey,
  {
    label: string;
    shortLabel: string;
    description: string;
    sizeRange?: [number, number];
    defaultSizeLabel?: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  navbar: {
    label: 'Navbar (Desktop & Mobile)',
    shortLabel: 'Navbar',
    description: 'Controls the public floating header bar and mobile menu drawer logo.',
    sizeRange: [28, 56],
    defaultSizeLabel: '40px (Default)',
    icon: Navigation,
  },
  footer: {
    label: 'Public Footer',
    shortLabel: 'Footer',
    description: 'Adjusts the brand mark inside the bottom bento footer.',
    sizeRange: [32, 72],
    defaultSizeLabel: '44px (Default)',
    icon: LayoutTemplate,
  },
  adminSidebar: {
    label: 'Admin Sidebar & Drawer',
    shortLabel: 'Admin Sidebar',
    description: 'Updates the desktop left navigation rail and mobile admin drawer logo.',
    sizeRange: [28, 56],
    defaultSizeLabel: '40px (Default)',
    icon: PanelLeft,
  },
  signIn: {
    label: 'Admin Sign-In Screen',
    shortLabel: 'Sign-In',
    description: 'Sizes and frames the centered logo on the executive login card.',
    sizeRange: [48, 112],
    defaultSizeLabel: '76px (Default)',
    icon: KeyRound,
  },
  favicon: {
    label: 'Browser Tab Favicon',
    shortLabel: 'Favicon',
    description: 'Shapes padding, corner radius, zoom, and backdrop for the 64×64 tab icon.',
    icon: Globe,
  },
};

const BG_SWATCHES = [
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Mist', hex: '#F6F7FA' },
  { label: 'Deep Navy', hex: '#0B1A3B' },
  { label: 'Obsidian', hex: '#14171F' },
  { label: 'Indigo', hex: '#4F46E5' },
  { label: 'Royal Blue', hex: '#2563EB' },
];

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#E9ECF1',
  backgroundImage:
    'linear-gradient(45deg, rgba(15,23,42,0.06) 25%, transparent 25%), linear-gradient(-45deg, rgba(15,23,42,0.06) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(15,23,42,0.06) 75%), linear-gradient(-45deg, transparent 75%, rgba(15,23,42,0.06) 75%)',
  backgroundSize: '16px 16px',
  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
};

const LOUPE_SCALE = 2.4;

export default function NavbarStudio({ showToast }: NavbarStudioProps) {
  const [config, setConfig] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const [savedSnapshot, setSavedSnapshot] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const [activePlacement, setActivePlacement] = useState<LogoPlacementKey>('navbar');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingRemote, setIsLoadingRemote] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number; key: StandardPlacementKey }>({
    x: 0,
    y: 0,
    origX: 0,
    origY: 0,
    key: 'navbar',
  });

  useEffect(() => {
    let active = true;
    setIsLoadingRemote(true);
    fetchBrandNavbarConfigFromSupabase()
      .then((remote) => {
        if (!active) return;
        setConfig(remote);
        setSavedSnapshot(remote);
      })
      .finally(() => {
        if (active) setIsLoadingRemote(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasUnsavedChanges = useMemo(
    () =>
      JSON.stringify({ ...config, updatedAt: '' }) !==
      JSON.stringify({ ...savedSnapshot, updatedAt: '' }),
    [config, savedSnapshot]
  );

  const navbarP = getResolvedPlacement(config, 'navbar');
  const footerP = getResolvedPlacement(config, 'footer');
  const sidebarP = getResolvedPlacement(config, 'adminSidebar');
  const signInP = getResolvedPlacement(config, 'signIn');
  const faviconP = getResolvedFaviconPlacement(config);

  const currentStandardKey: StandardPlacementKey =
    activePlacement === 'favicon' ? 'navbar' : activePlacement;
  const currentPlacement: LogoPlacementConfig = getResolvedPlacement(config, currentStandardKey);
  const activeMeta = PLACEMENT_META[activePlacement];

  const isClipWarning =
    activePlacement !== 'favicon' && isPlacementPotentiallyClipped(currentPlacement);

  const updateStandardPlacement = useCallback(
    (key: StandardPlacementKey, patch: Partial<LogoPlacementConfig>) => {
      setConfig((prev) => {
        const prevNav = getResolvedPlacement(prev, 'navbar');
        const prevFooter = getResolvedPlacement(prev, 'footer');
        const prevSidebar = getResolvedPlacement(prev, 'adminSidebar');
        const prevSignIn = getResolvedPlacement(prev, 'signIn');
        const prevFavicon = getResolvedFaviconPlacement(prev);

        const nextPlacements = {
          navbar: key === 'navbar' ? { ...prevNav, ...patch } : prevNav,
          footer: key === 'footer' ? { ...prevFooter, ...patch } : prevFooter,
          adminSidebar: key === 'adminSidebar' ? { ...prevSidebar, ...patch } : prevSidebar,
          signIn: key === 'signIn' ? { ...prevSignIn, ...patch } : prevSignIn,
          favicon: prevFavicon,
        };

        const n = nextPlacements.navbar;
        const derivedShape: 'rounded' | 'circle' | 'squircle' =
          n.borderRadiusPx >= n.sizePx * 0.44
            ? 'circle'
            : n.borderRadiusPx >= n.sizePx * 0.31
            ? 'squircle'
            : 'rounded';

        return {
          ...prev,
          containerSize: n.sizePx,
          containerSizePx: n.sizePx,
          logoZoom: n.zoom,
          logoScale: n.zoom,
          offsetX: n.offsetX,
          offsetY: n.offsetY,
          shape: derivedShape,
          borderRadiusStyle: derivedShape,
          placements: nextPlacements,
        };
      });
    },
    []
  );

  const updateFaviconPlacement = useCallback((patch: Partial<FaviconPlacementConfig>) => {
    setConfig((prev) => ({
      ...prev,
      placements: {
        navbar: getResolvedPlacement(prev, 'navbar'),
        footer: getResolvedPlacement(prev, 'footer'),
        adminSidebar: getResolvedPlacement(prev, 'adminSidebar'),
        signIn: getResolvedPlacement(prev, 'signIn'),
        favicon: { ...getResolvedFaviconPlacement(prev), ...patch },
      },
    }));
  }, []);

  const handlePointerDown = (
    e: React.PointerEvent,
    key: StandardPlacementKey,
    sensitivity = 1
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const p = getResolvedPlacement(config, key);
    setActivePlacement(key);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: p.offsetX,
      origY: p.offsetY,
      key,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    (e.currentTarget as HTMLElement).dataset.sensitivity = String(sensitivity);
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const sensitivity = Number((e.currentTarget as HTMLElement).dataset.sensitivity || 1);
      const dx = Math.round((e.clientX - dragStartRef.current.x) / sensitivity);
      const dy = Math.round((e.clientY - dragStartRef.current.y) / sensitivity);
      const nextX = Math.max(-24, Math.min(24, dragStartRef.current.origX + dx));
      const nextY = Math.max(-24, Math.min(24, dragStartRef.current.origY + dy));
      updateStandardPlacement(dragStartRef.current.key, { offsetX: nextX, offsetY: nextY });
    },
    [isDragging, updateStandardPlacement]
  );

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleLogoFileSelect = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      showToast('Logo image must be under 2MB for instant navbar rendering.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      const upload = await uploadBrandLogoToStorage(file);
      if (!upload.success || !upload.publicUrl) {
        showToast(
          upload.errorMessage || 'Failed to upload logo to Supabase Storage (samaxon-media).',
          'error'
        );
        return;
      }
      setConfig((prev) => ({
        ...prev,
        logoUrl: upload.publicUrl!,
        offsetX: 0,
        offsetY: 0,
        logoZoom: 1,
        logoScale: 1,
        placements: {
          navbar: { ...getResolvedPlacement(prev, 'navbar'), offsetX: 0, offsetY: 0, zoom: 1 },
          footer: { ...getResolvedPlacement(prev, 'footer'), offsetX: 0, offsetY: 0, zoom: 1 },
          adminSidebar: {
            ...getResolvedPlacement(prev, 'adminSidebar'),
            offsetX: 0,
            offsetY: 0,
            zoom: 1,
          },
          signIn: { ...getResolvedPlacement(prev, 'signIn'), offsetX: 0, offsetY: 0, zoom: 1 },
          favicon: { ...getResolvedFaviconPlacement(prev), zoom: 1 },
        },
      }));
      showToast('Logo uploaded to Supabase Storage. Click "Save & Publish Live" to apply everywhere.');
    } catch (err: any) {
      showToast(err?.message || 'Logo upload failed.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetCurrentPlacement = () => {
    if (activePlacement === 'favicon') {
      updateFaviconPlacement({ ...DEFAULT_PLACEMENT_CONFIGS.favicon });
      showToast('Favicon settings reset to default.');
      return;
    }
    updateStandardPlacement(activePlacement, { ...DEFAULT_PLACEMENT_CONFIGS[activePlacement] });
    showToast(`${PLACEMENT_META[activePlacement].shortLabel} logo settings reset to default.`);
  };

  const handleCenterCurrentOffsets = () => {
    if (activePlacement === 'favicon') {
      updateFaviconPlacement({ zoom: 1, paddingPx: DEFAULT_PLACEMENT_CONFIGS.favicon.paddingPx });
      showToast('Favicon zoom and padding centered.');
      return;
    }
    updateStandardPlacement(activePlacement, { offsetX: 0, offsetY: 0, zoom: 1 });
    showToast(`${PLACEMENT_META[activePlacement].shortLabel} zoom and offsets centered.`);
  };

  const handleCopyStyleToAll = () => {
    if (activePlacement === 'favicon') {
      const { zoom, paddingPx, borderRadiusPx, bgEnabled, bgColor } = faviconP;
      setConfig((prev) => ({
        ...prev,
        placements: {
          navbar: { ...getResolvedPlacement(prev, 'navbar'), zoom, paddingPx, borderRadiusPx, bgEnabled, bgColor },
          footer: { ...getResolvedPlacement(prev, 'footer'), zoom, paddingPx, borderRadiusPx, bgEnabled, bgColor },
          adminSidebar: {
            ...getResolvedPlacement(prev, 'adminSidebar'),
            zoom,
            paddingPx,
            borderRadiusPx,
            bgEnabled,
            bgColor,
          },
          signIn: { ...getResolvedPlacement(prev, 'signIn'), zoom, paddingPx, borderRadiusPx, bgEnabled, bgColor },
          favicon: faviconP,
        },
      }));
      showToast('Favicon styling copied to all logo placements.');
      return;
    }

    const src = currentPlacement;
    setConfig((prev) => ({
      ...prev,
      logoZoom: src.zoom,
      logoScale: src.zoom,
      offsetX: src.offsetX,
      offsetY: src.offsetY,
      placements: {
        navbar: { ...getResolvedPlacement(prev, 'navbar'), zoom: src.zoom, offsetX: src.offsetX, offsetY: src.offsetY, paddingPx: src.paddingPx, borderRadiusPx: src.borderRadiusPx, bgEnabled: src.bgEnabled, bgColor: src.bgColor },
        footer: { ...getResolvedPlacement(prev, 'footer'), zoom: src.zoom, offsetX: src.offsetX, offsetY: src.offsetY, paddingPx: src.paddingPx, borderRadiusPx: src.borderRadiusPx, bgEnabled: src.bgEnabled, bgColor: src.bgColor },
        adminSidebar: { ...getResolvedPlacement(prev, 'adminSidebar'), zoom: src.zoom, offsetX: src.offsetX, offsetY: src.offsetY, paddingPx: src.paddingPx, borderRadiusPx: src.borderRadiusPx, bgEnabled: src.bgEnabled, bgColor: src.bgColor },
        signIn: { ...getResolvedPlacement(prev, 'signIn'), zoom: src.zoom, offsetX: src.offsetX, offsetY: src.offsetY, paddingPx: src.paddingPx, borderRadiusPx: src.borderRadiusPx, bgEnabled: src.bgEnabled, bgColor: src.bgColor },
        favicon: {
          ...getResolvedFaviconPlacement(prev),
          zoom: Math.min(2, Math.max(0.6, src.zoom)),
          paddingPx: Math.min(18, src.paddingPx),
          borderRadiusPx: Math.min(32, src.borderRadiusPx),
          bgEnabled: src.bgEnabled,
          bgColor: src.bgColor,
        },
      },
    }));
    showToast(`Copied ${PLACEMENT_META[activePlacement].shortLabel} frame, padding, radius & backdrop to all placements.`);
  };

  const handleRestoreOfficialLogo = () => {
    setConfig((prev) => ({
      ...prev,
      logoUrl: DEFAULT_BRAND_LOGO_URL,
      useSoft3DOrb: false,
      showSoft3DBackground: false,
      logoZoom: 1,
      logoScale: 1,
      offsetX: 0,
      offsetY: 0,
      placements: {
        navbar: { ...DEFAULT_PLACEMENT_CONFIGS.navbar },
        footer: { ...DEFAULT_PLACEMENT_CONFIGS.footer },
        adminSidebar: { ...DEFAULT_PLACEMENT_CONFIGS.adminSidebar },
        signIn: { ...DEFAULT_PLACEMENT_CONFIGS.signIn },
        favicon: { ...DEFAULT_PLACEMENT_CONFIGS.favicon },
      },
    }));
    showToast('Restored official SamaXon transparent logo.');
  };

  const handleDiscardChanges = () => {
    setConfig(savedSnapshot);
    showToast('Unsaved adjustments discarded.');
  };

  const handleSaveAndPublish = async () => {
    if (isBase64DataUrl(config.logoUrl)) {
      showToast(
        'Please upload the logo image again so it stores in Supabase Storage (samaxon-media) instead of browser base64.',
        'error'
      );
      return;
    }
    setIsSaving(true);
    try {
      const result = await saveBrandNavbarConfigToSupabase(config);
      if (result.persistedToSupabase) {
        setSavedSnapshot(result.config);
        setConfig(result.config);
        showToast('Brand & logo saved to Supabase and published live across all pages.');
      } else {
        showToast(
          result.errorMessage || 'Failed to save Brand & Logo configuration to Supabase.',
          'error'
        );
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to publish Brand & Navbar settings.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const logoSrc =
    config.logoUrl && config.logoUrl.trim().length > 4 ? config.logoUrl : DEFAULT_BRAND_LOGO_URL;

  const renderPlacedLogo = (
    key: StandardPlacementKey,
    options?: {
      sizeMultiplier?: number;
      interactiveSensitivity?: number;
      useSoft3DOrb?: boolean;
    }
  ) => {
    const placement = getResolvedPlacement(config, key);
    const { containerStyle, imageStyle } = getLogoFrameStyles(placement, {
      sizeMultiplier: options?.sizeMultiplier,
      useSoft3DOrb: options?.useSoft3DOrb,
    });
    const useOrb = Boolean(options?.useSoft3DOrb);

    return (
      <div
        onPointerDown={
          options?.interactiveSensitivity
            ? (e) => handlePointerDown(e, key, options.interactiveSensitivity)
            : undefined
        }
        onPointerMove={options?.interactiveSensitivity ? handlePointerMove : undefined}
        onPointerUp={options?.interactiveSensitivity ? handlePointerUp : undefined}
        style={containerStyle}
        className={`relative flex items-center justify-center select-none shrink-0 transition-[background-color,box-shadow,border-radius] duration-150 ${
          options?.interactiveSensitivity ? 'cursor-grab active:cursor-grabbing' : ''
        } ${
          useOrb
            ? 'bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#3B82F6] text-white shadow-[0_8px_18px_-4px_rgba(79,70,229,0.5),inset_0_1.5px_1px_rgba(255,255,255,0.45)] border border-indigo-400/30'
            : ''
        }`}
        title={options?.interactiveSensitivity ? 'Drag directly to adjust X / Y offset' : undefined}
      >
        <img
          src={logoSrc}
          alt={config.brandName || 'SamaXon'}
          style={imageStyle}
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
              e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
            }
          }}
          className="w-full h-full object-contain pointer-events-none select-none"
          draggable={false}
        />
      </div>
    );
  };

  const renderFaviconPreview = (sizePx = 28) => {
    const scaleRatio = sizePx / 32;
    return (
      <div
        style={{
          width: `${sizePx}px`,
          height: `${sizePx}px`,
          padding: `${Math.round(faviconP.paddingPx * scaleRatio)}px`,
          borderRadius: `${Math.round(faviconP.borderRadiusPx * scaleRatio)}px`,
          backgroundColor: faviconP.bgEnabled ? faviconP.bgColor : 'transparent',
          overflow: faviconP.bgEnabled ? 'hidden' : 'visible',
          boxSizing: 'border-box',
        }}
        className="flex items-center justify-center shrink-0"
      >
        <img
          src={logoSrc}
          alt="Favicon preview"
          style={{
            transform: `scale(${faviconP.zoom})`,
            transformOrigin: 'center center',
          }}
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
              e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
            }
          }}
          className="w-full h-full object-contain select-none"
          draggable={false}
        />
      </div>
    );
  };

  const isDefaultLogo =
    !config.logoUrl || config.logoUrl === DEFAULT_BRAND_LOGO_URL || config.logoUrl.endsWith('/samaxon-logo.webp?v=5');

  return (
    <div className="space-y-6 pb-8 text-left" id="brand-navbar-studio">
      {/* Top Action Header Bar (Single Primary Publish Button) */}
      <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_#FFFFFF] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5146D6]">
            <span>Brand &amp; Navbar Studio</span>
            {isLoadingRemote && <span className="text-[#8C96A8] font-medium">· Syncing</span>}
            {hasUnsavedChanges && !isLoadingRemote && (
              <span className="text-amber-700 font-semibold">· Unsaved changes</span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#171A24] tracking-tight">
            Multi-Placement Logo Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6475] max-w-2xl">
            Fine-tune size, zoom, offset, padding, corner radius, and backdrop separately for Navbar, Footer, Admin Sidebar, Sign-In Screen, and Favicon. Changes publish live via Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleDiscardChanges}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 hover:bg-amber-100/70 transition-colors cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Discard
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAndPublish}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-b from-[#6355E8] to-[#5146D6] shadow-[0_10px_22px_-6px_rgba(81,70,214,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Publishing...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {/* Placement Selector Tabs */}
      <div className="bg-white rounded-[24px] p-2 border border-slate-900/[0.06] shadow-[0_10px_24px_-8px_rgba(15,23,42,0.05)] overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {(Object.keys(PLACEMENT_META) as LogoPlacementKey[]).map((key) => {
            const meta = PLACEMENT_META[key];
            const Icon = meta.icon;
            const isActive = activePlacement === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActivePlacement(key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[18px] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#E9ECF1] text-[#171A24] shadow-[inset_0_2px_4px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.9)]'
                    : 'text-[#5B6475] hover:text-[#171A24] hover:bg-[#F6F7FA]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#5146D6]' : 'text-[#8C96A8]'}`} />
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Loupe + Upload */}
        <div className="xl:col-span-5 space-y-6">
          {/* Magnified Interactive Loupe Card */}
          <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-bold text-[#171A24] flex items-center gap-2">
                  <Move className="w-4 h-4 text-[#5146D6]" />
                  {activePlacement === 'favicon'
                    ? 'Favicon Loupe Preview'
                    : `Interactive Loupe (${LOUPE_SCALE}x Zoom)`}
                </h3>
                <p className="text-xs text-[#5B6475] mt-0.5">
                  {activePlacement === 'favicon'
                    ? 'Shows the actual 64×64 rounded icon mask with live transparency grid.'
                    : 'Drag directly to adjust X / Y offset with pixel precision.'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#E9ECF1] text-[11px] font-mono font-semibold text-[#171A24] tabular-nums shrink-0">
                {activePlacement === 'favicon'
                  ? `64px · ${Math.round(faviconP.zoom * 100)}%`
                  : `${currentPlacement.sizePx}px · ${Math.round(currentPlacement.zoom * 100)}%`}
              </span>
            </div>

            {/* Checkerboard Alignment Well (so transparent PNGs show true transparency, zero fake white box) */}
            <div
              className="relative h-64 rounded-2xl border border-slate-900/[0.06] shadow-[inset_0_2px_6px_rgba(15,23,42,0.08)] flex items-center justify-center overflow-hidden"
              style={CHECKERBOARD_STYLE}
            >
              {/* Subtle crosshair guides */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#5146D6]/20 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-[#5146D6]/20 pointer-events-none" />

              {activePlacement === 'favicon' ? (
                <div className="relative z-10 flex items-center justify-center">
                  {renderFaviconPreview(112)}
                </div>
              ) : (
                <div className="relative z-10">
                  {(() => {
                    const effectiveMult = Math.min(
                      LOUPE_SCALE,
                      Math.max(1, 108 / Math.max(28, currentPlacement.sizePx))
                    );
                    return renderPlacedLogo(currentStandardKey, {
                      sizeMultiplier: effectiveMult,
                      interactiveSensitivity: effectiveMult,
                      useSoft3DOrb: currentStandardKey === 'navbar' && config.useSoft3DOrb,
                    });
                  })()}
                </div>
              )}

              <div className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-lg bg-white/95 text-[11px] font-mono text-[#4A5264] shadow-sm border border-slate-900/[0.06] tabular-nums">
                {activePlacement === 'favicon'
                  ? `Pad ${faviconP.paddingPx}px · Radius ${faviconP.borderRadiusPx}px`
                  : `X: ${currentPlacement.offsetX > 0 ? `+${currentPlacement.offsetX}` : currentPlacement.offsetX}px · Y: ${currentPlacement.offsetY > 0 ? `+${currentPlacement.offsetY}` : currentPlacement.offsetY}px`}
              </div>

              <div className="absolute bottom-2.5 left-3 px-2 py-1 rounded-lg bg-white/90 text-[10.5px] font-medium text-[#5B6475] border border-slate-900/[0.06]">
                {(activePlacement === 'favicon' ? faviconP.bgEnabled : currentPlacement.bgEnabled) ||
                (activePlacement === 'navbar' && config.useSoft3DOrb)
                  ? 'Backdrop ON'
                  : 'Transparent PNG'}
              </div>
            </div>

            {isClipWarning && (
              <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  High zoom or offset may touch the solid backdrop frame. Turn Background off or reduce zoom/offset to keep all edges visible.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCenterCurrentOffsets}
                className="flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#F6F7FA] text-[#171A24] border border-slate-900/[0.07] hover:bg-[#E9ECF1] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5 text-[#5146D6]" />
                Center &amp; Reset Zoom
              </button>
              <button
                type="button"
                onClick={handleCopyStyleToAll}
                className="flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#F6F7FA] text-[#171A24] border border-slate-900/[0.07] hover:bg-[#E9ECF1] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#5146D6]" />
                Copy to All Placements
              </button>
              <button
                type="button"
                onClick={handleResetCurrentPlacement}
                className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-white text-[#5B6475] border border-slate-900/[0.08] hover:text-[#171A24] hover:bg-[#F6F7FA] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Upload Custom Logo Card */}
          <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-4">
            <div>
              <h3 className="text-sm font-display font-bold text-[#171A24] flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#5146D6]" />
                Upload Brand Logo File
              </h3>
              <p className="text-xs text-[#5B6475] mt-0.5">
                Transparent PNG, SVG, or WebP recommended (max 2MB). Uploads straight to Supabase Storage.
              </p>
            </div>

            <CustomDropzone
              onFilesSelected={(files) => {
                if (files && files[0]) handleLogoFileSelect(files[0]);
              }}
              accept="image/png,image/svg+xml,image/webp,image/jpeg"
              maxSizeMB={2}
              label="Drop custom brand logo here or click to browse"
              sublabel="Supports transparent PNG, SVG, WebP"
            />

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-[#5B6475] truncate">
                {isDefaultLogo ? 'Official SamaXon logo active' : 'Custom uploaded logo active'}
              </span>
              <button
                type="button"
                onClick={handleRestoreOfficialLogo}
                className="text-xs font-semibold text-[#5146D6] hover:underline shrink-0 cursor-pointer"
              >
                Restore Official Logo
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Precision CustomSliders & Brand Identity */}
        <div className="xl:col-span-7 space-y-6">
          <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-slate-900/[0.06]">
              <div>
                <h3 className="text-sm font-display font-bold text-[#171A24] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#5146D6]" />
                  {activeMeta.label} Controls
                </h3>
                <p className="text-xs text-[#5B6475] mt-0.5">{activeMeta.description}</p>
              </div>
              <span className="text-[11px] font-mono text-[#5B6475] bg-[#F6F7FA] px-2.5 py-1 rounded-lg border border-slate-900/[0.06]">
                {activeMeta.defaultSizeLabel || '64×64 PNG'}
              </span>
            </div>

            {activePlacement !== 'favicon' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-5">
                <CustomSlider
                  id={`logo-size-${activePlacement}`}
                  label="Container Size"
                  min={activeMeta.sizeRange?.[0] ?? 28}
                  max={activeMeta.sizeRange?.[1] ?? 64}
                  step={1}
                  value={currentPlacement.sizePx}
                  unit="px"
                  minLabel={`${activeMeta.sizeRange?.[0] ?? 28}px`}
                  maxLabel={`${activeMeta.sizeRange?.[1] ?? 64}px`}
                  onChange={(val) => updateStandardPlacement(currentStandardKey, { sizePx: val })}
                />

                <CustomSlider
                  id={`logo-zoom-${activePlacement}`}
                  label="Inner Logo Zoom"
                  min={0.5}
                  max={2.4}
                  step={0.05}
                  value={currentPlacement.zoom}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  minLabel="50%"
                  maxLabel="240%"
                  onChange={(val) => updateStandardPlacement(currentStandardKey, { zoom: val })}
                />

                <CustomSlider
                  id={`logo-offset-x-${activePlacement}`}
                  label="Horizontal Offset (X)"
                  min={-24}
                  max={24}
                  step={1}
                  value={currentPlacement.offsetX}
                  formatValue={(v) => `${v > 0 ? `+${v}` : v}px`}
                  minLabel="-24px"
                  maxLabel="+24px"
                  onChange={(val) => updateStandardPlacement(currentStandardKey, { offsetX: val })}
                />

                <CustomSlider
                  id={`logo-offset-y-${activePlacement}`}
                  label="Vertical Offset (Y)"
                  min={-24}
                  max={24}
                  step={1}
                  value={currentPlacement.offsetY}
                  formatValue={(v) => `${v > 0 ? `+${v}` : v}px`}
                  minLabel="-24px"
                  maxLabel="+24px"
                  onChange={(val) => updateStandardPlacement(currentStandardKey, { offsetY: val })}
                />

                <CustomSlider
                  id={`logo-padding-${activePlacement}`}
                  label="Container Padding"
                  min={0}
                  max={20}
                  step={1}
                  value={currentPlacement.paddingPx}
                  unit="px"
                  minLabel="0px"
                  maxLabel="20px"
                  onChange={(val) => updateStandardPlacement(currentStandardKey, { paddingPx: val })}
                />

                <CustomSlider
                  id={`logo-radius-${activePlacement}`}
                  label="Corner Radius"
                  min={0}
                  max={Math.round(currentPlacement.sizePx / 2)}
                  step={1}
                  value={Math.min(currentPlacement.borderRadiusPx, Math.round(currentPlacement.sizePx / 2))}
                  unit="px"
                  minLabel="Square"
                  maxLabel="Circle"
                  onChange={(val) => updateStandardPlacement(currentStandardKey, { borderRadiusPx: val })}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-5">
                <CustomSlider
                  id="logo-zoom-favicon"
                  label="Favicon Logo Zoom"
                  min={0.6}
                  max={2.0}
                  step={0.05}
                  value={faviconP.zoom}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  minLabel="60%"
                  maxLabel="200%"
                  onChange={(val) => updateFaviconPlacement({ zoom: val })}
                />

                <CustomSlider
                  id="logo-padding-favicon"
                  label="Favicon Padding"
                  min={0}
                  max={18}
                  step={1}
                  value={faviconP.paddingPx}
                  unit="px"
                  minLabel="0px"
                  maxLabel="18px"
                  onChange={(val) => updateFaviconPlacement({ paddingPx: val })}
                />

                <div className="sm:col-span-2">
                  <CustomSlider
                    id="logo-radius-favicon"
                    label="Favicon Corner Radius"
                    min={0}
                    max={32}
                    step={1}
                    value={faviconP.borderRadiusPx}
                    unit="px"
                    minLabel="0px (Square)"
                    maxLabel="32px (Circle)"
                    onChange={(val) => updateFaviconPlacement({ borderRadiusPx: val })}
                  />
                </div>
              </div>
            )}

            {/* Quick Radius Presets + Backdrop Controls */}
            <div className="pt-4 border-t border-slate-900/[0.06] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#171A24]">Quick Corner Profile</span>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E9ECF1]">
                  {(
                    [
                      { label: 'Square', r: 0 },
                      { label: 'Rounded', r: activePlacement === 'favicon' ? 10 : Math.round(currentPlacement.sizePx * 0.275) },
                      { label: 'Squircle', r: activePlacement === 'favicon' ? 16 : Math.round(currentPlacement.sizePx * 0.34) },
                      { label: 'Circle', r: activePlacement === 'favicon' ? 32 : Math.round(currentPlacement.sizePx / 2) },
                    ] as const
                  ).map((preset) => {
                    const currentR =
                      activePlacement === 'favicon' ? faviconP.borderRadiusPx : currentPlacement.borderRadiusPx;
                    const active = Math.abs(currentR - preset.r) <= 1;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          activePlacement === 'favicon'
                            ? updateFaviconPlacement({ borderRadiusPx: preset.r })
                            : updateStandardPlacement(currentStandardKey, { borderRadiusPx: preset.r })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          active ? 'bg-white text-[#171A24] shadow-sm' : 'text-[#5B6475] hover:text-[#171A24]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background On/Off Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#F6F7FA] border border-slate-900/[0.05]">
                <div>
                  <span className="text-xs font-semibold text-[#171A24] block">
                    Container Background Surface
                  </span>
                  <span className="text-[11.5px] text-[#5B6475]">
                    Keep OFF for clean transparent PNGs with no white box or border.
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={activePlacement === 'favicon' ? faviconP.bgEnabled : currentPlacement.bgEnabled}
                  aria-label="Toggle container background"
                  onClick={() => {
                    if (activePlacement === 'favicon') {
                      updateFaviconPlacement({ bgEnabled: !faviconP.bgEnabled });
                    } else {
                      updateStandardPlacement(currentStandardKey, { bgEnabled: !currentPlacement.bgEnabled });
                    }
                  }}
                  className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center cursor-pointer shrink-0 ${
                    (activePlacement === 'favicon' ? faviconP.bgEnabled : currentPlacement.bgEnabled)
                      ? 'bg-[#5146D6] justify-end'
                      : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                </button>
              </div>

              {/* Color Picker & Swatches when Background is ON */}
              {(activePlacement === 'favicon' ? faviconP.bgEnabled : currentPlacement.bgEnabled) && (
                <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-[#F6F7FA] border border-slate-900/[0.05]">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171A24] cursor-pointer">
                    <input
                      type="color"
                      value={activePlacement === 'favicon' ? faviconP.bgColor : currentPlacement.bgColor}
                      onChange={(e) =>
                        activePlacement === 'favicon'
                          ? updateFaviconPlacement({ bgColor: e.target.value })
                          : updateStandardPlacement(currentStandardKey, { bgColor: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg border border-slate-900/[0.1] cursor-pointer bg-transparent p-0"
                    />
                    <span className="font-mono uppercase text-xs text-[#4A5264]">
                      {activePlacement === 'favicon' ? faviconP.bgColor : currentPlacement.bgColor}
                    </span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2 ml-auto">
                    {BG_SWATCHES.map((swatch) => {
                      const activeColor =
                        (activePlacement === 'favicon' ? faviconP.bgColor : currentPlacement.bgColor).toLowerCase() ===
                        swatch.hex.toLowerCase();
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          title={swatch.label}
                          onClick={() =>
                            activePlacement === 'favicon'
                              ? updateFaviconPlacement({ bgColor: swatch.hex })
                              : updateStandardPlacement(currentStandardKey, { bgColor: swatch.hex })
                          }
                          style={{ backgroundColor: swatch.hex }}
                          className={`w-6 h-6 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                            activeColor
                              ? 'ring-2 ring-[#5146D6] ring-offset-2 border-slate-300'
                              : 'border-slate-300/90'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navbar-only Soft-3D Orb option */}
              {activePlacement === 'navbar' && (
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#F6F7FA] border border-slate-900/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-[#171A24] block">
                      Soft-3D Indigo Orb (Navbar Only)
                    </span>
                    <span className="text-[11.5px] text-[#5B6475]">
                      Optional glossy indigo badge behind the mark when scrolled over light pages.
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.useSoft3DOrb}
                    aria-label="Toggle soft-3D indigo orb"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        useSoft3DOrb: !prev.useSoft3DOrb,
                        showSoft3DBackground: !prev.useSoft3DOrb,
                      }))
                    }
                    className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center cursor-pointer shrink-0 ${
                      config.useSoft3DOrb ? 'bg-[#5146D6] justify-end' : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Brand Text & Tagline Controls Card */}
          <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-4">
            <h3 className="text-sm font-display font-bold text-[#171A24] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#5146D6]" />
              Brand Name &amp; Tagline
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="brand-name-input" className="text-xs font-semibold text-[#4A5264] block">
                  Primary Brand Name
                </label>
                <input
                  id="brand-name-input"
                  type="text"
                  value={config.brandName}
                  onChange={(e) => setConfig((prev) => ({ ...prev, brandName: e.target.value }))}
                  placeholder="SamaXon"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#E9ECF1] text-sm font-semibold text-[#171A24] shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] border border-transparent focus:border-[#5146D6] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="brand-tagline-input" className="text-xs font-semibold text-[#4A5264] block">
                    Subtitle / Tagline
                  </label>
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, showTagline: !prev.showTagline }))}
                    className="text-[11px] font-semibold text-[#5146D6] hover:underline cursor-pointer"
                  >
                    {config.showTagline ? 'Hide Tagline' : 'Show Tagline'}
                  </button>
                </div>
                <input
                  id="brand-tagline-input"
                  type="text"
                  value={config.tagline}
                  onChange={(e) => setConfig((prev) => ({ ...prev, tagline: e.target.value }))}
                  placeholder="Digital Solutions"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#E9ECF1] text-sm text-[#171A24] shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] border border-transparent focus:border-[#5146D6] focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#5B6475] pt-2 border-t border-slate-900/[0.06]">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Use &ldquo;Save &amp; Publish Live&rdquo; above to push changes to Navbar, Footer, Admin Sidebar, Sign-In, and Favicon.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Previews For Every Placement */}
      <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_#FFFFFF] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-display font-bold text-[#171A24]">
              Live Placement Previews
            </h3>
            <p className="text-xs text-[#5B6475]">
              Click any preview card to jump straight to that placement&rsquo;s controls.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-2xl bg-[#E9ECF1] shadow-[inset_0_2px_4px_rgba(15,23,42,0.07)]">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                previewDevice === 'desktop'
                  ? 'bg-white text-[#171A24] shadow-sm'
                  : 'text-[#5B6475] hover:text-[#171A24]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-[#5146D6]" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                previewDevice === 'mobile'
                  ? 'bg-white text-[#171A24] shadow-sm'
                  : 'text-[#5B6475] hover:text-[#171A24]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-[#5146D6]" />
              Mobile
            </button>
          </div>
        </div>

        {/* Full-Width Interactive Navbar Preview */}
        <div
          onClick={() => setActivePlacement('navbar')}
          className={`rounded-[22px] bg-[#E9ECF1] p-4 sm:p-6 shadow-[inset_0_2px_6px_rgba(15,23,42,0.07)] border-2 transition-colors flex items-center justify-center cursor-pointer ${
            activePlacement === 'navbar' ? 'border-[#5146D6]/40' : 'border-transparent hover:border-slate-300/80'
          }`}
        >
          {previewDevice === 'desktop' ? (
            <div className="w-full max-w-5xl rounded-full bg-[#F6F7FA] px-5 py-2.5 border border-white shadow-[0_14px_32px_-12px_rgba(15,23,42,0.1)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {renderPlacedLogo('navbar', {
                  sizeMultiplier: 1,
                  interactiveSensitivity: 1,
                  useSoft3DOrb: config.useSoft3DOrb && config.showSoft3DBackground,
                })}
                <div className="flex flex-col min-w-0">
                  <span className="font-display font-extrabold text-[17px] text-[#171A24] tracking-tight leading-none truncate">
                    {config.brandName || 'SamaXon'}
                  </span>
                  {config.showTagline && (
                    <span className="text-[11px] font-semibold text-[#5B6475] leading-none mt-1 truncate">
                      {config.tagline || 'Digital Solutions'}
                    </span>
                  )}
                </div>
              </div>

              <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#E9ECF1]">
                {['Home', 'Work', 'Services', 'Tools', 'Pricing'].map((item, idx) => (
                  <span
                    key={item}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      idx === 0 ? 'bg-white text-[#171A24] shadow-sm' : 'text-[#5B6475]'
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-b from-[#6355E8] to-[#5146D6] shrink-0">
                Start a Project
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          ) : (
            <div className="w-full max-w-sm rounded-full bg-[#F6F7FA] px-4 py-2.5 border border-white shadow-[0_14px_32px_-12px_rgba(15,23,42,0.12)] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                {renderPlacedLogo('navbar', {
                  sizeMultiplier: 0.9,
                  useSoft3DOrb: config.useSoft3DOrb,
                })}
                <div className="flex flex-col min-w-0">
                  <span className="font-display font-extrabold text-[15px] text-[#171A24] leading-none truncate">
                    {config.brandName || 'SamaXon'}
                  </span>
                  {config.showTagline && (
                    <span className="text-[10.5px] font-semibold text-[#5B6475] leading-none mt-1 truncate">
                      {config.tagline || 'Digital Solutions'}
                    </span>
                  )}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-white border border-slate-200/80 flex flex-col items-center justify-center gap-1 shrink-0">
                <span className="w-4 h-0.5 bg-[#171A24] rounded-full" />
                <span className="w-4 h-0.5 bg-[#171A24] rounded-full" />
              </div>
            </div>
          )}
        </div>

        {/* 4 Secondary Placement Preview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Footer Preview */}
          <button
            type="button"
            onClick={() => setActivePlacement('footer')}
            className={`text-left p-4 rounded-2xl bg-[#F6F7FA] border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[140px] ${
              activePlacement === 'footer'
                ? 'border-[#5146D6]/50 shadow-sm'
                : 'border-slate-900/[0.05] hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171A24]">Footer</span>
              <span className="font-mono text-[11px] text-[#5B6475] tabular-nums">
                {footerP.sizePx}px · {Math.round(footerP.zoom * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              {renderPlacedLogo('footer')}
              <div className="min-w-0">
                <span className="font-display font-bold text-sm text-[#171A24] block truncate">
                  {config.brandName || 'SamaXon'}
                </span>
                <span className="text-[11px] text-[#5B6475] block truncate">
                  {config.tagline || 'Digital Solutions'}
                </span>
              </div>
            </div>
          </button>

          {/* Admin Sidebar Preview */}
          <button
            type="button"
            onClick={() => setActivePlacement('adminSidebar')}
            className={`text-left p-4 rounded-2xl bg-[#F6F7FA] border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[140px] ${
              activePlacement === 'adminSidebar'
                ? 'border-[#5146D6]/50 shadow-sm'
                : 'border-slate-900/[0.05] hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171A24]">Admin Sidebar</span>
              <span className="font-mono text-[11px] text-[#5B6475] tabular-nums">
                {sidebarP.sizePx}px · {Math.round(sidebarP.zoom * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-2.5 bg-white rounded-xl p-2.5 border border-slate-900/[0.06]">
              {renderPlacedLogo('adminSidebar')}
              <div className="min-w-0">
                <span className="font-display font-bold text-xs text-[#171A24] block truncate">
                  {config.brandName || 'SamaXon'}
                </span>
                <span className="text-[10.5px] text-[#5B6475] block truncate">Executive Studio</span>
              </div>
            </div>
          </button>

          {/* Sign-In Screen Preview */}
          <button
            type="button"
            onClick={() => setActivePlacement('signIn')}
            className={`text-left p-4 rounded-2xl bg-[#F6F7FA] border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 min-h-[140px] ${
              activePlacement === 'signIn'
                ? 'border-[#5146D6]/50 shadow-sm'
                : 'border-slate-900/[0.05] hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171A24]">Sign-In Screen</span>
              <span className="font-mono text-[11px] text-[#5B6475] tabular-nums">
                {signInP.sizePx}px · {Math.round(signInP.zoom * 100)}%
              </span>
            </div>
            <div className="flex flex-col items-center justify-center py-1 bg-white rounded-xl border border-slate-900/[0.06]">
              {renderPlacedLogo('signIn', { sizeMultiplier: 0.72 })}
            </div>
          </button>

          {/* Browser Tab Favicon Preview */}
          <button
            type="button"
            onClick={() => setActivePlacement('favicon')}
            className={`text-left p-4 rounded-2xl bg-[#F6F7FA] border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[140px] ${
              activePlacement === 'favicon'
                ? 'border-[#5146D6]/50 shadow-sm'
                : 'border-slate-900/[0.05] hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171A24]">Browser Favicon</span>
              <span className="font-mono text-[11px] text-[#5B6475] tabular-nums">
                64px · {Math.round(faviconP.zoom * 100)}%
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 bg-white rounded-lg px-2.5 py-2 border border-slate-900/[0.08] shadow-xs">
                {renderFaviconPreview(18)}
                <span className="text-[11px] font-medium text-[#171A24] truncate">
                  {config.brandName || 'SamaXon'} — Studio
                </span>
              </div>
              <div className="flex items-center gap-2 bg-[#14171F] rounded-lg px-2.5 py-2">
                {renderFaviconPreview(18)}
                <span className="text-[11px] font-medium text-white/90 truncate">
                  {config.brandName || 'SamaXon'} — Dark Tab
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
