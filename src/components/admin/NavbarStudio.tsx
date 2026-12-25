import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Upload,
  RotateCcw,
  Save,
  Eye,
  Smartphone,
  Monitor,
  Maximize2,
  Move,
  ZoomIn,
  ZoomOut,
  Check,
  Undo2,
  Layers,
  Crosshair,
  ShieldCheck,
  ArrowUpRight,
  Sliders,
} from 'lucide-react';
import {
  BrandNavbarConfig,
  DEFAULT_BRAND_NAVBAR_CONFIG,
  getBrandNavbarConfig,
  fetchBrandNavbarConfigFromSupabase,
  saveBrandNavbarConfigToSupabase,
  uploadBrandLogoToStorage,
  isBase64DataUrl,
} from '../../utils/brandNavbarConfig';
import CustomDropzone from '../ui/CustomDropzone';

interface NavbarStudioProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export default function NavbarStudio({ showToast }: NavbarStudioProps) {
  const [config, setConfig] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const [savedSnapshot, setSavedSnapshot] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingRemote, setIsLoadingRemote] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number }>({
    x: 0,
    y: 0,
    origX: 0,
    origY: 0,
  });

  // Load latest from Supabase on mount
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

  const hasUnsavedChanges =
    JSON.stringify({ ...config, updatedAt: '' }) !==
    JSON.stringify({ ...savedSnapshot, updatedAt: '' });

  // Pointer drag inside the Logo Loupe or live navbar icon
  const handlePointerDown = (e: React.PointerEvent, sensitivity = 1) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: config.offsetX,
      origY: config.offsetY,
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
      setConfig((prev) => ({
        ...prev,
        offsetX: nextX,
        offsetY: nextY,
      }));
    },
    [isDragging]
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
      }));
      showToast('Logo uploaded to Supabase Storage! Click "Save & Publish Live" to save across all pages.');
    } catch (err: any) {
      showToast(err?.message || 'Logo upload failed.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAutoCenterReset = () => {
    setConfig((prev) => ({
      ...prev,
      containerSize: DEFAULT_BRAND_NAVBAR_CONFIG.containerSize,
      logoZoom: DEFAULT_BRAND_NAVBAR_CONFIG.logoZoom,
      offsetX: 0,
      offsetY: 0,
    }));
    showToast('Logo scale and X/Y offsets centered.');
  };

  const handleUseDefaultIndigoMonogram = () => {
    setConfig((prev) => ({
      ...prev,
      logoUrl: '/assets/brand/samaxon-logo.webp?v=5',
      useSoft3DOrb: false,
      logoZoom: 1,
      offsetX: 0,
      offsetY: 0,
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
        showToast('Brand & logo saved to Supabase and published live across all pages!');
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

  const shapeRadiusClass =
    config.shape === 'circle'
      ? 'rounded-full'
      : config.shape === 'squircle'
      ? 'rounded-[14px]'
      : 'rounded-xl';

  const renderBrandMark = (sizeMultiplier = 1, interactiveSensitivity?: number) => {
    const boxSize = Math.round(config.containerSize * sizeMultiplier);
    const hasCustomLogo = Boolean(config.logoUrl && config.logoUrl.trim().length > 0);

    return (
      <div
        onPointerDown={
          interactiveSensitivity ? (e) => handlePointerDown(e, interactiveSensitivity) : undefined
        }
        onPointerMove={interactiveSensitivity ? handlePointerMove : undefined}
        onPointerUp={interactiveSensitivity ? handlePointerUp : undefined}
        style={{
          width: `${boxSize}px`,
          height: `${boxSize}px`,
        }}
        className={`relative flex items-center justify-center overflow-hidden select-none shrink-0 transition-shadow duration-200 ${shapeRadiusClass} ${
          interactiveSensitivity ? 'cursor-grab active:cursor-grabbing' : ''
        } ${
          config.useSoft3DOrb
            ? 'bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#3B82F6] text-white shadow-[0_8px_18px_-4px_rgba(79,70,229,0.5),inset_0_1.5px_1px_rgba(255,255,255,0.45)] border border-indigo-400/30'
            : 'bg-white text-slate-900 shadow-[0_6px_14px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] border border-slate-200/80'
        }`}
        title={interactiveSensitivity ? 'Drag directly to adjust X / Y offset' : undefined}
      >
        <div
          style={{
            transform: `translate3d(${config.offsetX * sizeMultiplier}px, ${
              config.offsetY * sizeMultiplier
            }px, 0) scale(${config.logoZoom})`,
            transformOrigin: 'center center',
          }}
          className="w-full h-full flex items-center justify-center pointer-events-none"
        >
          {hasCustomLogo ? (
            <img
              src={config.logoUrl}
              alt={config.brandName || 'SamaXon'}
              className="w-full h-full object-contain p-1 select-none"
              draggable={false}
            />
          ) : (
            <span
              style={{ fontSize: `${Math.round(boxSize * 0.5)}px` }}
              className={`font-display font-extrabold tracking-tight leading-none ${
                config.useSoft3DOrb ? 'text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.25)]' : 'text-indigo-600'
              }`}
            >
              {(config.brandName || 'S').charAt(0).toUpperCase()}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header Bar */}
      <div className="bg-[#F6F7FA] rounded-[28px] p-5 sm:p-6 border border-white/90 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_#FFFFFF] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9ECF1] text-indigo-600 text-xs font-semibold shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Unified Brand &amp; Live Navbar Studio</span>
            {isLoadingRemote && <span className="text-slate-400">· Syncing Supabase...</span>}
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 tracking-tight">
            Navbar Logo, Proportions &amp; Live Header Studio
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Drag your logo directly or fine-tune container size, zoom, and X/Y offsets. Publishing updates the public Navbar, Mobile Drawer, Footer, and Admin Sidebar immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleAutoCenterReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 bg-white border border-slate-200/80 shadow-[0_4px_10px_rgba(15,23,42,0.04),inset_0_1px_0_#FFFFFF] hover:bg-slate-50 active:scale-[0.99] transition-all"
          >
            <Crosshair className="w-3.5 h-3.5 text-indigo-600" />
            Auto-Center
          </button>

          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleDiscardChanges}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 hover:bg-amber-100/70 transition-all"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Discard Changes
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAndPublish}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-b from-[#6366F1] to-[#4F46E5] shadow-[0_10px_22px_-6px_rgba(79,70,229,0.5),inset_0_1px_1px_rgba(255,255,255,0.4)] hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Publishing Live...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {/* 1. LIVE INTERACTIVE NAVBAR STAGE */}
      <div className="bg-[#F6F7FA] rounded-[28px] p-5 sm:p-6 border border-white/90 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_#FFFFFF] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]" />
            <h3 className="text-sm font-display font-bold text-slate-900">
              100% Live Navbar Stage (Drag Logo Directly in Header)
            </h3>
          </div>

          <div className="inline-flex items-center p-1 rounded-2xl bg-[#E9ECF1] shadow-[inset_0_2px_4px_rgba(15,23,42,0.08)]">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                previewDevice === 'desktop'
                  ? 'bg-white text-slate-900 shadow-[0_4px_10px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-indigo-600" />
              Desktop Floating Pill Bar
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                previewDevice === 'mobile'
                  ? 'bg-white text-slate-900 shadow-[0_4px_10px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
              Mobile Compact Header
            </button>
          </div>
        </div>

        {/* Recessed Stage Canvas */}
        <div className="rounded-[24px] bg-[#E9ECF1] p-4 sm:p-7 shadow-[inset_0_2px_6px_rgba(15,23,42,0.08)] border border-white/60 flex items-center justify-center">
          {previewDevice === 'desktop' ? (
            <div className="w-full max-w-5xl rounded-[24px] bg-[#F6F7FA] px-5 py-3.5 border border-white shadow-[0_14px_32px_-12px_rgba(15,23,42,0.1),inset_0_1px_0_#FFFFFF] flex items-center justify-between gap-4">
              {/* Brand Mark + Typography */}
              <div className="flex items-center gap-3">
                {renderBrandMark(1, 1)}
                <div className="flex flex-col">
                  <span className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight leading-tight">
                    {config.brandName || 'SamaXon'}
                  </span>
                  {config.showTagline && (
                    <span className="text-[11px] font-medium text-slate-500 leading-tight">
                      {config.tagline || 'Digital Engineering Studio'}
                    </span>
                  )}
                </div>
              </div>

              {/* Center Recessed Pill Track Preview */}
              <div className="hidden md:flex items-center gap-1 p-1.5 rounded-2xl bg-[#E9ECF1] shadow-[inset_0_2px_4px_rgba(15,23,42,0.07)]">
                {['Home', 'Work', 'Services', 'Tools', 'Pricing'].map((item, idx) => (
                  <span
                    key={item}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      idx === 0
                        ? 'bg-white text-slate-900 shadow-[0_3px_8px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF]'
                        : 'text-slate-600'
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>

              {/* Right CTA Preview */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-b from-[#6366F1] to-[#4F46E5] shadow-[0_8px_16px_-4px_rgba(79,70,229,0.45),inset_0_1px_0_rgba(255,255,255,0.4)]">
                  Start a Project
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-sm rounded-[24px] bg-[#F6F7FA] px-4 py-3 border border-white shadow-[0_14px_32px_-12px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {renderBrandMark(0.92, 1)}
                <div className="flex flex-col">
                  <span className="font-display font-bold text-base text-slate-900 tracking-tight leading-tight">
                    {config.brandName || 'SamaXon'}
                  </span>
                  {config.showTagline && (
                    <span className="text-[10px] font-medium text-slate-500 leading-tight">
                      {config.tagline || 'Digital Engineering Studio'}
                    </span>
                  )}
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 shadow-sm flex flex-col items-center justify-center gap-1">
                <span className="w-4 h-0.5 bg-slate-700 rounded-full" />
                <span className="w-4 h-0.5 bg-slate-700 rounded-full" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. MAIN WORKSPACE: LEFT = INTERACTIVE LOGO LOUPE & UPLOADER | RIGHT = PRECISION SLIDERS & BRAND IDENTITY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): 3x Zoomed Interactive Logo Loupe + CustomDropzone Uploader */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive 3x Logo Loupe Card */}
          <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                  <Move className="w-4 h-4 text-indigo-600" />
                  Interactive Logo Loupe (3x Zoom)
                </h3>
                <p className="text-xs text-slate-500">
                  Click &amp; drag the icon below to nudge X / Y offset with pixel accuracy.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-[#E9ECF1] text-[11px] font-mono font-semibold text-slate-700">
                {config.containerSize}px · {config.logoZoom.toFixed(2)}x
              </span>
            </div>

            {/* Alignment Grid Well */}
            <div
              className="relative h-56 rounded-2xl bg-[#E9ECF1] shadow-[inset_0_2px_6px_rgba(15,23,42,0.08)] border border-white/80 flex items-center justify-center overflow-hidden"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(99, 102, 241, 0.22) 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            >
              {/* Crosshair alignment guides */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-indigo-500/20 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-indigo-500/20 pointer-events-none" />

              {/* 2.8x Magnified Interactive Brand Mark */}
              {renderBrandMark(2.6, 2.6)}

              <div className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-lg bg-white/90 text-[11px] font-mono text-slate-600 shadow-sm border border-slate-200/60">
                X: {config.offsetX > 0 ? `+${config.offsetX}` : config.offsetX}px · Y:{' '}
                {config.offsetY > 0 ? `+${config.offsetY}` : config.offsetY}px
              </div>
            </div>

            {/* Quick Mode Switch: Custom Image vs Crisp Soft-3D Indigo Monogram */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleUseDefaultIndigoMonogram}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                  !config.logoUrl
                    ? 'bg-indigo-50/90 text-indigo-700 border-indigo-200 shadow-sm'
                    : 'bg-[#F6F7FA] text-slate-700 border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Use Crisp Soft-3D "S" Monogram
              </button>
              <button
                type="button"
                onClick={handleAutoCenterReset}
                className="py-2.5 px-3.5 rounded-xl text-xs font-semibold bg-[#F6F7FA] text-slate-700 border border-slate-200/80 hover:bg-slate-100 transition-all flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                Reset Offsets
              </button>
            </div>
          </div>

          {/* Upload Custom Logo Card */}
          <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-4">
            <div>
              <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-600" />
                Upload Custom Logo Mark
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Transparent PNG, SVG, or WebP recommended (max 2MB).
              </p>
            </div>

            <CustomDropzone
              onFilesSelected={(files) => {
                if (files && files[0]) handleLogoFileSelect(files[0]);
              }}
              accept="image/png,image/svg+xml,image/webp,image/jpeg"
              label="Drop custom brand logo here or click to browse"
              sublabel="Supports transparent PNG, SVG, WebP (up to 2MB)"
            />

            {config.logoUrl && (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#E9ECF1] text-xs text-slate-700">
                <span className="font-medium truncate">Custom logo image active in preview</span>
                <button
                  type="button"
                  onClick={handleUseDefaultIndigoMonogram}
                  className="text-indigo-600 font-semibold hover:underline ml-2 shrink-0"
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (7 cols): Precision Soft-3D Geometry Sliders & Brand Copy */}
        <div className="lg:col-span-7 space-y-6">
          {/* Precision Geometry Sliders Card */}
          <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  Precision Proportions &amp; Geometry Controls
                </h3>
                <p className="text-xs text-slate-500">
                  Every slider syncs live with the interactive drag stage on the left.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* 1. Container Size (28px - 52px) */}
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-indigo-600" />
                    Container Size
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#E9ECF1] font-mono font-bold text-indigo-600">
                    {config.containerSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={28}
                  max={52}
                  step={1}
                  value={config.containerSize}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, containerSize: Number(e.target.value) }))
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>28px (Compact)</span>
                  <span>38px (Default)</span>
                  <span>52px (Bold)</span>
                </div>
              </div>

              {/* 2. Inner Logo Zoom / Scale (0.5x - 2.4x) */}
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5 text-indigo-600" />
                    Inner Logo Zoom
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#E9ECF1] font-mono font-bold text-indigo-600">
                    {Math.round(config.logoZoom * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.4}
                  step={0.05}
                  value={config.logoZoom}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, logoZoom: Number(e.target.value) }))
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>50%</span>
                  <span>100% (1.0x)</span>
                  <span>240%</span>
                </div>
              </div>

              {/* 3. Horizontal Offset X (-24px to +24px) */}
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Horizontal Offset (X)</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#E9ECF1] font-mono font-bold text-indigo-600">
                    {config.offsetX > 0 ? `+${config.offsetX}` : config.offsetX}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-24}
                  max={24}
                  step={1}
                  value={config.offsetX}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, offsetX: Number(e.target.value) }))
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>-24px Left</span>
                  <span>0px Center</span>
                  <span>+24px Right</span>
                </div>
              </div>

              {/* 4. Vertical Offset Y (-24px to +24px) */}
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Vertical Offset (Y)</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#E9ECF1] font-mono font-bold text-indigo-600">
                    {config.offsetY > 0 ? `+${config.offsetY}` : config.offsetY}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-24}
                  max={24}
                  step={1}
                  value={config.offsetY}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, offsetY: Number(e.target.value) }))
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>-24px Up</span>
                  <span>0px Center</span>
                  <span>+24px Down</span>
                </div>
              </div>
            </div>

            {/* Badge Shape & Soft-3D Orb Surface Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 space-y-2.5">
                <span className="text-xs font-semibold text-slate-700 block">
                  Logo Badge Corner Profile
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#E9ECF1]">
                  {(['rounded', 'squircle', 'circle'] as const).map((shapeOpt) => (
                    <button
                      key={shapeOpt}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, shape: shapeOpt }))}
                      className={`py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                        config.shape === shapeOpt
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {shapeOpt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">
                    Soft-3D Indigo Orb Surface
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Glossy 3D indigo badge behind monogram/logo
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({ ...prev, useSoft3DOrb: !prev.useSoft3DOrb }))
                  }
                  className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center ${
                    config.useSoft3DOrb ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-md" />
                </button>
              </div>
            </div>
          </div>

          {/* Brand Text & Tagline Controls Card */}
          <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.06),inset_0_1px_0_#FFFFFF] space-y-4">
            <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Navbar Brand Name &amp; Subtitle
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Primary Brand Name
                </label>
                <input
                  type="text"
                  value={config.brandName}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, brandName: e.target.value }))
                  }
                  placeholder="SamaXon"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#E9ECF1] text-sm font-semibold text-slate-900 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] border border-transparent focus:border-indigo-400 focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Subtitle / Tagline
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, showTagline: !prev.showTagline }))
                    }
                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    {config.showTagline ? 'Hide Tagline' : 'Show Tagline'}
                  </button>
                </div>
                <input
                  type="text"
                  value={config.tagline}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, tagline: e.target.value }))
                  }
                  placeholder="Digital Engineering Studio"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#E9ECF1] text-sm text-slate-800 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] border border-transparent focus:border-indigo-400 focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Synced live with Public Navbar, Mobile Drawer, Footer, Admin Sidebar &amp; Favicon
                </span>
              </div>

              <button
                type="button"
                onClick={handleSaveAndPublish}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-semibold text-white bg-gradient-to-b from-[#6366F1] to-[#4F46E5] shadow-[0_8px_18px_-4px_rgba(79,70,229,0.5),inset_0_1px_1px_rgba(255,255,255,0.4)] hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                {isSaving ? 'Publishing...' : 'Apply & Publish to Live Site'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
