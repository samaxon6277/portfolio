import React, { useState, useRef, useEffect } from 'react';
import {
  RotateCcw,
  Maximize2,
  Move,
  Sliders,
  Sparkles,
  Sun,
  Moon,
  Grid,
  Check,
  Wand2,
  Eye,
  Monitor,
  Smartphone,
  Layers,
  Palette,
  Box,
  Compass,
  RefreshCw,
} from 'lucide-react';
import { CustomSlider } from '../ui/CustomSlider';
import CustomColorPicker from '../ui/CustomColorPicker';
import { CustomTooltip } from '../ui/CustomTooltip';

export interface LogoTransformConfig {
  logoScale?: number;
  logoHeight?: number;
  logoMaxWidth?: number;
  logoOffsetX?: number;
  logoOffsetY?: number;
  logoRotation?: number;
  logoTiltX?: number;
  logoTiltY?: number;
  logoOpacity?: number;
  logoBrightness?: number;
  logoContrast?: number;
  logoSaturation?: number;
  logoHueRotate?: number;
  logoDropShadow?: boolean;
  logoShadowBlur?: number;
  logoShadowIntensity?: number;
  logoShadowColor?: string;
  logoGlow?: boolean;
  logoGlowColor?: string;
  logoPadding?: number;
  logoBorderRadius?: number;
  logoBgColor?: string;
  logoFit?: 'contain' | 'cover' | 'fill';
  logoInvertOnDark?: boolean;
  logoMobileHeight?: number;
  logoUrl?: string;
  brandName?: string;
  [key: string]: any;
}

export interface InteractiveLogoEditorProps {
  logoUrl?: string;
  brandName?: string;
  config?: LogoTransformConfig;
  settings?: any;
  onChange: (updates: any) => void;
  onSave?: (updated: any) => void;
}

export const DEFAULT_LOGO_TRANSFORM: Required<Omit<LogoTransformConfig, 'logoUrl' | 'brandName'>> = {
  logoScale: 100,
  logoHeight: 40,
  logoMaxWidth: 200,
  logoOffsetX: 0,
  logoOffsetY: 0,
  logoRotation: 0,
  logoTiltX: 0,
  logoTiltY: 0,
  logoOpacity: 100,
  logoBrightness: 100,
  logoContrast: 100,
  logoSaturation: 100,
  logoHueRotate: 0,
  logoDropShadow: false,
  logoShadowBlur: 12,
  logoShadowIntensity: 35,
  logoShadowColor: '#4F46E5',
  logoGlow: false,
  logoGlowColor: '#4F46E5',
  logoPadding: 0,
  logoBorderRadius: 0,
  logoBgColor: 'transparent',
  logoFit: 'contain',
  logoInvertOnDark: false,
  logoMobileHeight: 32,
};

export function buildLogoInlineStyle(
  cfg: LogoTransformConfig,
  isMobile = false
): React.CSSProperties {
  const c = { ...DEFAULT_LOGO_TRANSFORM, ...cfg };
  // Support both percentage (100) and multiplier (1.0) scales gracefully
  const rawScale = c.logoScale ?? 100;
  const scale = rawScale <= 5 ? rawScale : rawScale / 100;
  const height = isMobile ? c.logoMobileHeight || 32 : c.logoHeight || 40;
  const maxWidth = c.logoMaxWidth || 200;
  const x = c.logoOffsetX || 0;
  const y = c.logoOffsetY || 0;
  const rot = c.logoRotation || 0;
  const tiltX = c.logoTiltX || 0;
  const tiltY = c.logoTiltY || 0;

  const filters: string[] = [];
  if (c.logoBrightness !== 100) filters.push(`brightness(${c.logoBrightness}%)`);
  if (c.logoContrast !== 100) filters.push(`contrast(${c.logoContrast}%)`);
  if (c.logoSaturation !== 100) filters.push(`saturate(${c.logoSaturation}%)`);
  if (c.logoHueRotate !== 0) filters.push(`hue-rotate(${c.logoHueRotate}deg)`);

  if (c.logoDropShadow) {
    const alpha = Math.round(((c.logoShadowIntensity ?? 35) / 100) * 255)
      .toString(16)
      .padStart(2, '0');
    const col = (c.logoShadowColor || '#4F46E5') + alpha;
    filters.push(`drop-shadow(0px 6px ${c.logoShadowBlur ?? 12}px ${col})`);
  }

  if (c.logoGlow) {
    filters.push(`drop-shadow(0px 0px 14px ${c.logoGlowColor || '#4F46E5'})`);
  }

  const has3D = tiltX !== 0 || tiltY !== 0;
  const transformParts = [
    has3D ? 'perspective(600px)' : '',
    `translate3d(${x}px, ${y}px, 0)`,
    `scale(${scale})`,
    `rotate(${rot}deg)`,
    tiltX !== 0 ? `rotateX(${tiltX}deg)` : '',
    tiltY !== 0 ? `rotateY(${tiltY}deg)` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    height: `${height}px`,
    maxWidth: `${maxWidth}px`,
    width: 'auto',
    objectFit: c.logoFit || 'contain',
    transform: transformParts,
    transformOrigin: 'center center',
    opacity: (c.logoOpacity ?? 100) / 100,
    filter: filters.length > 0 ? filters.join(' ') : undefined,
    padding: c.logoPadding ? `${c.logoPadding}px` : undefined,
    borderRadius: c.logoBorderRadius ? `${c.logoBorderRadius}px` : undefined,
    backgroundColor:
      c.logoBgColor && c.logoBgColor !== 'transparent' ? c.logoBgColor : undefined,
    transition: 'transform 0.18s cubic-bezier(0.16,1,0.3,1), filter 0.2s ease',
  };
}

export const InteractiveLogoEditor: React.FC<InteractiveLogoEditorProps> = ({
  logoUrl: propLogoUrl,
  brandName: propBrandName,
  config,
  settings,
  onChange,
  onSave,
}) => {
  const sourceConfig = settings || config || {};
  const normalizedScale =
    sourceConfig.logoScale !== undefined && sourceConfig.logoScale <= 5
      ? Math.round(sourceConfig.logoScale * 100)
      : sourceConfig.logoScale ?? 100;

  const c = {
    ...DEFAULT_LOGO_TRANSFORM,
    ...sourceConfig,
    logoScale: normalizedScale,
  };

  const resolvedLogoUrl =
    propLogoUrl ??
    (sourceConfig.logoType === 'image' && sourceConfig.logoUrl && sourceConfig.logoUrl.length > 4
      ? sourceConfig.logoUrl
      : '');
  const resolvedBrandName = propBrandName || sourceConfig.brandName || 'SamaXon';

  const emitChange = (updates: Partial<LogoTransformConfig>) => {
    if (settings) {
      const next = { ...settings, ...updates };
      if (updates.logoScale !== undefined) {
        // If consumer uses multiplier (0.5 - 2.5) when <= 5, keep compatibility
        next.logoScale = settings.logoScale !== undefined && settings.logoScale <= 5
          ? Number((updates.logoScale / 100).toFixed(2))
          : updates.logoScale;
      }
      onChange(next);
    } else {
      onChange(updates);
    }
  };

  const [previewBg, setPreviewBg] = useState<'cream' | 'white' | 'dark' | 'grid'>('cream');
  const [deviceView, setDeviceView] = useState<'desktop' | 'mobile'>('desktop');
  const [activeControlTab, setActiveControlTab] = useState<'transform' | '3d' | 'color' | 'frame'>('transform');
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [showGuides, setShowGuides] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    mouseX: number;
    mouseY: number;
    startX: number;
    startY: number;
    startScale: number;
    startHeight: number;
    startRotation: number;
  }>({
    mouseX: 0,
    mouseY: 0,
    startX: 0,
    startY: 0,
    startScale: 100,
    startHeight: 40,
    startRotation: 0,
  });

  const handleMouseDownDrag = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      startX: c.logoOffsetX,
      startY: c.logoOffsetY,
      startScale: c.logoScale,
      startHeight: c.logoHeight,
      startRotation: c.logoRotation,
    };
  };

  const handleMouseDownResize = (corner: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(corner);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      startX: c.logoOffsetX,
      startY: c.logoOffsetY,
      startScale: c.logoScale,
      startHeight: c.logoHeight,
      startRotation: c.logoRotation,
    };
  };

  const handleMouseDownRotate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRotating(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      startX: c.logoOffsetX,
      startY: c.logoOffsetY,
      startScale: c.logoScale,
      startHeight: c.logoHeight,
      startRotation: c.logoRotation,
    };
  };

  useEffect(() => {
    if (!isDragging && !isResizing && !isRotating) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStartRef.current.mouseX;
      const dy = e.clientY - dragStartRef.current.mouseY;

      if (isDragging) {
        const nextX = Math.max(-120, Math.min(120, Math.round(dragStartRef.current.startX + dx)));
        const nextY = Math.max(-60, Math.min(60, Math.round(dragStartRef.current.startY + dy)));
        emitChange({ logoOffsetX: nextX, logoOffsetY: nextY });
      } else if (isResizing) {
        const sign = isResizing.includes('r') || isResizing.includes('b') ? 1 : -1;
        const delta = Math.round((dx * sign + dy * sign) * 0.45);
        const nextScale = Math.max(40, Math.min(240, dragStartRef.current.startScale + delta));
        emitChange({ logoScale: nextScale });
      } else if (isRotating) {
        const nextRot = Math.max(-180, Math.min(180, Math.round(dragStartRef.current.startRotation + dx * 0.6)));
        emitChange({ logoRotation: nextRot });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(null);
      setIsRotating(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, isRotating]);

  const handleWheelStage = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 4 : -4;
    const nextScale = Math.max(40, Math.min(240, (c.logoScale || 100) + delta));
    emitChange({ logoScale: nextScale });
  };

  const applySmartPreset = (preset: 'minimal' | 'bold' | 'floating3d' | 'badge' | 'reset') => {
    if (preset === 'reset') {
      emitChange({ ...DEFAULT_LOGO_TRANSFORM });
      return;
    }
    if (preset === 'minimal') {
      emitChange({
        logoScale: 100,
        logoHeight: 38,
        logoOffsetX: 0,
        logoOffsetY: 0,
        logoRotation: 0,
        logoTiltX: 0,
        logoTiltY: 0,
        logoDropShadow: false,
        logoGlow: false,
        logoPadding: 0,
        logoBorderRadius: 0,
        logoBgColor: 'transparent',
      });
    } else if (preset === 'bold') {
      emitChange({
        logoScale: 122,
        logoHeight: 48,
        logoOffsetX: 0,
        logoOffsetY: 0,
        logoRotation: 0,
        logoTiltX: 0,
        logoTiltY: 0,
        logoContrast: 108,
        logoSaturation: 112,
        logoDropShadow: true,
        logoShadowBlur: 14,
        logoShadowIntensity: 28,
        logoShadowColor: '#14171F',
      });
    } else if (preset === 'floating3d') {
      emitChange({
        logoScale: 115,
        logoHeight: 44,
        logoRotation: -2,
        logoTiltX: 8,
        logoTiltY: -12,
        logoDropShadow: true,
        logoShadowBlur: 18,
        logoShadowIntensity: 45,
        logoShadowColor: '#4F46E5',
        logoGlow: true,
        logoGlowColor: '#4F46E5',
      });
    } else if (preset === 'badge') {
      emitChange({
        logoScale: 105,
        logoHeight: 42,
        logoPadding: 8,
        logoBorderRadius: 12,
        logoBgColor: '#14171F',
        logoDropShadow: true,
        logoShadowBlur: 12,
        logoShadowIntensity: 25,
        logoShadowColor: '#14171F',
      });
    }
  };

  const bgClasses = {
    cream: 'bg-[#EEF0F4] text-[#14171F]',
    white: 'bg-white text-[#14171F]',
    dark: 'bg-[#14171F] text-white',
    grid: 'bg-[#E9ECF1] text-[#14171F] bg-[radial-gradient(#7C8598_1px,transparent_1px)] [background-size:14px_14px]',
  };

  return (
    <div className="s3d-card overflow-hidden">
      {/* Top Studio Header Bar */}
      <div className="px-5 py-4 bg-[#14171F] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#4F46E5]/20 border border-[#4F46E5]/40 flex items-center justify-center text-[#818CF8]">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-white">
                Interactive Logo Studio
              </h4>
              <span className="px-2 py-0.5 rounded-full bg-[#4F46E5]/25 text-[#A5B4FC] text-[9px] font-mono uppercase tracking-widest">
                Direct Drag & Resize
              </span>
            </div>
            <p className="text-[11px] text-white/60">
              Drag logo to position • Pull corners to scale • Drag top handle to rotate
            </p>
          </div>
        </div>

        {/* Viewport & Backdrop Switchers */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/10 rounded-xl p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setDeviceView('desktop')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                deviceView === 'desktop' ? 'bg-[#4F46E5] text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              <Monitor className="w-3 h-3" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setDeviceView('mobile')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                deviceView === 'mobile' ? 'bg-[#4F46E5] text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              <Smartphone className="w-3 h-3" /> Mobile
            </button>
          </div>

          <div className="flex items-center bg-white/10 rounded-xl p-1 border border-white/10">
            <CustomTooltip content="Soft Mist Canvas">
              <button
                type="button"
                onClick={() => setPreviewBg('cream')}
                className={`p-1.5 rounded-lg transition-all ${
                  previewBg === 'cream' ? 'bg-white text-[#14171F]' : 'text-white/60 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
            </CustomTooltip>
            <CustomTooltip content="Alignment Grid">
              <button
                type="button"
                onClick={() => setPreviewBg('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  previewBg === 'grid' ? 'bg-white text-[#14171F]' : 'text-white/60 hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
            </CustomTooltip>
            <CustomTooltip content="Dark Header Preview">
              <button
                type="button"
                onClick={() => setPreviewBg('dark')}
                className={`p-1.5 rounded-lg transition-all ${
                  previewBg === 'dark' ? 'bg-white text-[#14171F]' : 'text-white/60 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </CustomTooltip>
          </div>

          <CustomTooltip content="Toggle Alignment Guides">
            <button
              type="button"
              onClick={() => setShowGuides(!showGuides)}
              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all ${
                showGuides
                  ? 'bg-[#4F46E5]/20 border-[#4F46E5] text-[#A5B4FC]'
                  : 'bg-white/5 border-white/10 text-white/60'
              }`}
            >
              Guides
            </button>
          </CustomTooltip>
        </div>
      </div>

      {/* Live Interactive Navbar Stage */}
      <div
        ref={stageRef}
        onWheel={handleWheelStage}
        className={`relative min-h-[210px] flex items-center justify-center p-6 select-none overflow-hidden transition-colors border-b border-[#E2E6EE] ${bgClasses[previewBg]}`}
      >
        {/* Crosshair Center Guides */}
        {showGuides && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-full h-px border-t border-dashed border-[#4F46E5]/35" />
            <div className="h-full w-px border-l border-dashed border-[#4F46E5]/35 absolute" />
          </div>
        )}

        {/* Simulated Navbar Strip */}
        <div
          className={`relative z-10 w-full ${
            deviceView === 'mobile' ? 'max-w-[360px]' : 'max-w-3xl'
          } rounded-2xl px-6 py-3.5 flex items-center justify-between shadow-lg border transition-all ${
            previewBg === 'dark'
              ? 'bg-[#1E222D]/90 border-white/10'
              : 'bg-white/95 border-white shadow-[var(--shadow-elevated)]'
          }`}
        >
          {/* Interactive Logo Transform Box */}
          <div className="relative flex items-center gap-3">
            <div
              onMouseDown={handleMouseDownDrag}
              className={`relative group cursor-move inline-flex items-center justify-center ${
                showGuides
                  ? 'ring-2 ring-[#4F46E5] ring-offset-4 ring-offset-transparent rounded-lg'
                  : ''
              }`}
            >
              {/* Top Rotation Handle */}
              {showGuides && (
                <CustomTooltip content="Drag left/right to rotate">
                  <div
                    onMouseDown={handleMouseDownRotate}
                    className="absolute -top-7 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#4F46E5] text-white shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110 transition-transform z-20"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                  </div>
                </CustomTooltip>
              )}

              {/* Corner Resize Handles */}
              {showGuides &&
                (['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
                  <div
                    key={corner}
                    onMouseDown={handleMouseDownResize(corner)}
                    className={`absolute w-3 h-3 rounded-full bg-white border-2 border-[#4F46E5] shadow z-20 hover:scale-125 transition-transform ${
                      corner === 'tl'
                        ? '-top-1.5 -left-1.5 cursor-nwse-resize'
                        : corner === 'tr'
                        ? '-top-1.5 -right-1.5 cursor-nesw-resize'
                        : corner === 'bl'
                        ? '-bottom-1.5 -left-1.5 cursor-nesw-resize'
                        : '-bottom-1.5 -right-1.5 cursor-nwse-resize'
                    }`}
                  />
                ))}

              {resolvedLogoUrl ? (
                <img
                  src={resolvedLogoUrl}
                  alt={resolvedBrandName}
                  draggable={false}
                  style={buildLogoInlineStyle(c, deviceView === 'mobile')}
                  className="select-none pointer-events-none"
                />
              ) : (
                <div
                  style={buildLogoInlineStyle(c, deviceView === 'mobile')}
                  className="px-4 py-2 rounded-xl bg-[#14171F] text-white font-display font-bold text-sm flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#818CF8]" />
                  <span>{resolvedBrandName}</span>
                </div>
              )}
            </div>
          </div>

          {/* Simulated Navbar Links for Proportion Reference */}
          {deviceView === 'desktop' ? (
            <div className="flex items-center gap-5 opacity-50 pointer-events-none text-xs font-semibold">
              <span>Home</span>
              <span>Services</span>
              <span>Work</span>
              <span>Tools</span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#4F46E5] text-white text-[10px] uppercase tracking-wider">
                Start Project
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 opacity-50 pointer-events-none">
              <div className="w-7 h-7 rounded-lg border border-current flex flex-col items-center justify-center gap-1">
                <span className="w-3.5 h-0.5 bg-current" />
                <span className="w-3.5 h-0.5 bg-current" />
              </div>
            </div>
          )}
        </div>

        {/* Live Telemetry Readout Pill */}
        <div className="absolute bottom-2.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="px-3 py-1 rounded-full bg-[#14171F]/85 text-white text-[10px] font-mono flex items-center gap-3 backdrop-blur-sm">
            <span>Scale: {c.logoScale}%</span>
            <span>•</span>
            <span>H: {deviceView === 'mobile' ? c.logoMobileHeight : c.logoHeight}px</span>
            <span>•</span>
            <span>
              XY: ({c.logoOffsetX}, {c.logoOffsetY})
            </span>
            <span>•</span>
            <span>Rot: {c.logoRotation}°</span>
          </div>

          <button
            type="button"
            onClick={() => applySmartPreset('reset')}
            className="pointer-events-auto px-3 py-1 rounded-full bg-white/95 hover:bg-white text-[#14171F] border border-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm transition-all"
          >
            <RotateCcw className="w-3 h-3" /> Reset All
          </button>
        </div>
      </div>

      {/* Quick One-Click Smart Presets Strip */}
      <div className="px-5 py-3 bg-[#F6F7FA] border-b border-[#E2E6EE] flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598] flex items-center gap-1.5">
          <Wand2 className="w-3.5 h-3.5 text-[#4F46E5]" /> Smart Presets:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'minimal', label: 'Clean Editorial' },
            { id: 'bold', label: 'Bold Signature' },
            { id: 'floating3d', label: '3D Floating Glow' },
            { id: 'badge', label: 'Dark Monogram Badge' },
            { id: 'reset', label: 'Default (100%)' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applySmartPreset(p.id as any)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF2FF] text-[#14171F] hover:text-[#4F46E5] border border-[#E2E6EE] text-[11px] font-bold transition-all shadow-2xs"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Precision Controls Tabs */}
      <div className="p-5 space-y-5">
        <div className="flex flex-wrap gap-1.5 bg-[#E9ECF1] p-1.5 rounded-2xl shadow-[var(--shadow-recessed)]">
          {[
            { id: 'transform', label: 'Size & Position', icon: Move },
            { id: '3d', label: 'Rotation & 3D Tilt', icon: Box },
            { id: 'color', label: 'Color, Glow & Shadow', icon: Palette },
            { id: 'frame', label: 'Badge Frame & Fit', icon: Layers },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeControlTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveControlTab(t.id as any)}
                className={`flex-1 min-w-[130px] py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-white text-[#14171F] shadow-sm border border-white'
                    : 'text-[#4A5264] hover:text-[#14171F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#4F46E5]" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SIZE & POSITION */}
        {activeControlTab === 'transform' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SliderControl
              label="Master Zoom Scale"
              value={c.logoScale}
              min={40}
              max={240}
              unit="%"
              onChange={(v) => emitChange({ logoScale: v })}
              onReset={() => emitChange({ logoScale: 100 })}
            />
            <SliderControl
              label="Desktop Height"
              value={c.logoHeight}
              min={20}
              max={96}
              unit="px"
              onChange={(v) => emitChange({ logoHeight: v })}
              onReset={() => emitChange({ logoHeight: 40 })}
            />
            <SliderControl
              label="Mobile Height"
              value={c.logoMobileHeight}
              min={18}
              max={64}
              unit="px"
              onChange={(v) => emitChange({ logoMobileHeight: v })}
              onReset={() => emitChange({ logoMobileHeight: 32 })}
            />
            <SliderControl
              label="Max Width Limit"
              value={c.logoMaxWidth}
              min={80}
              max={360}
              unit="px"
              onChange={(v) => emitChange({ logoMaxWidth: v })}
              onReset={() => emitChange({ logoMaxWidth: 200 })}
            />
            <SliderControl
              label="Horizontal Offset (X)"
              value={c.logoOffsetX}
              min={-100}
              max={100}
              unit="px"
              onChange={(v) => emitChange({ logoOffsetX: v })}
              onReset={() => emitChange({ logoOffsetX: 0 })}
            />
            <SliderControl
              label="Vertical Offset (Y)"
              value={c.logoOffsetY}
              min={-50}
              max={50}
              unit="px"
              onChange={(v) => emitChange({ logoOffsetY: v })}
              onReset={() => emitChange({ logoOffsetY: 0 })}
            />
          </div>
        )}

        {/* TAB 2: ROTATION & 3D TILT */}
        {activeControlTab === '3d' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SliderControl
              label="2D Rotation Angle"
              value={c.logoRotation}
              min={-180}
              max={180}
              unit="°"
              onChange={(v) => emitChange({ logoRotation: v })}
              onReset={() => emitChange({ logoRotation: 0 })}
            />
            <SliderControl
              label="3D Perspective Tilt X"
              value={c.logoTiltX}
              min={-45}
              max={45}
              unit="°"
              onChange={(v) => emitChange({ logoTiltX: v })}
              onReset={() => emitChange({ logoTiltX: 0 })}
            />
            <SliderControl
              label="3D Perspective Tilt Y"
              value={c.logoTiltY}
              min={-45}
              max={45}
              unit="°"
              onChange={(v) => emitChange({ logoTiltY: v })}
              onReset={() => emitChange({ logoTiltY: 0 })}
            />
          </div>
        )}

        {/* TAB 3: COLOR, GLOW & SHADOW */}
        {activeControlTab === 'color' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <SliderControl
                label="Opacity"
                value={c.logoOpacity}
                min={20}
                max={100}
                unit="%"
                onChange={(v) => emitChange({ logoOpacity: v })}
                onReset={() => emitChange({ logoOpacity: 100 })}
              />
              <SliderControl
                label="Brightness"
                value={c.logoBrightness}
                min={50}
                max={160}
                unit="%"
                onChange={(v) => emitChange({ logoBrightness: v })}
                onReset={() => emitChange({ logoBrightness: 100 })}
              />
              <SliderControl
                label="Contrast"
                value={c.logoContrast}
                min={50}
                max={160}
                unit="%"
                onChange={(v) => emitChange({ logoContrast: v })}
                onReset={() => emitChange({ logoContrast: 100 })}
              />
              <SliderControl
                label="Saturation"
                value={c.logoSaturation}
                min={0}
                max={200}
                unit="%"
                onChange={(v) => emitChange({ logoSaturation: v })}
                onReset={() => emitChange({ logoSaturation: 100 })}
              />
              <SliderControl
                label="Hue Shift"
                value={c.logoHueRotate}
                min={-180}
                max={180}
                unit="°"
                onChange={(v) => emitChange({ logoHueRotate: v })}
                onReset={() => emitChange({ logoHueRotate: 0 })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E2E6EE]">
              {/* Drop Shadow Box */}
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#14171F]">3D Drop Shadow</span>
                  <button
                    type="button"
                    onClick={() => emitChange({ logoDropShadow: !c.logoDropShadow })}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                      c.logoDropShadow
                        ? 's3d-pill-indigo text-white'
                        : 'bg-[#E9ECF1] text-[#4A5264]'
                    }`}
                  >
                    {c.logoDropShadow ? 'Active' : 'Off'}
                  </button>
                </div>
                {c.logoDropShadow && (
                  <div className="space-y-3 pt-1">
                    <SliderControl
                      label="Shadow Blur"
                      value={c.logoShadowBlur}
                      min={2}
                      max={32}
                      unit="px"
                      onChange={(v) => emitChange({ logoShadowBlur: v })}
                      onReset={() => emitChange({ logoShadowBlur: 12 })}
                    />
                    <div className="pt-1">
                      <CustomColorPicker
                        label="Shadow Color"
                        value={c.logoShadowColor}
                        onChange={(color) => emitChange({ logoShadowColor: color })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Ambient Glow Box */}
              <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#14171F]">Ambient Brand Glow</span>
                  <button
                    type="button"
                    onClick={() => emitChange({ logoGlow: !c.logoGlow })}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                      c.logoGlow
                        ? 's3d-pill-indigo text-white'
                        : 'bg-[#E9ECF1] text-[#4A5264]'
                    }`}
                  >
                    {c.logoGlow ? 'Active' : 'Off'}
                  </button>
                </div>
                {c.logoGlow && (
                  <div className="pt-2">
                    <CustomColorPicker
                      label="Glow Color"
                      value={c.logoGlowColor}
                      onChange={(color) => emitChange({ logoGlowColor: color })}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BADGE FRAME & FIT */}
        {activeControlTab === 'frame' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SliderControl
              label="Inner Badge Padding"
              value={c.logoPadding}
              min={0}
              max={24}
              unit="px"
              onChange={(v) => emitChange({ logoPadding: v })}
              onReset={() => emitChange({ logoPadding: 0 })}
            />
            <SliderControl
              label="Corner Roundness"
              value={c.logoBorderRadius}
              min={0}
              max={40}
              unit="px"
              onChange={(v) => emitChange({ logoBorderRadius: v })}
              onReset={() => emitChange({ logoBorderRadius: 0 })}
            />
            <div className="p-3.5 rounded-2xl bg-[#F6F7FA] border border-white space-y-2">
              <span className="text-[11px] font-bold text-[#14171F] block">Badge Background</span>
              <div className="flex items-center gap-2">
                {[
                  { label: 'None', val: 'transparent' },
                  { label: 'Dark', val: '#14171F' },
                  { label: 'White', val: '#FFFFFF' },
                  { label: 'Indigo', val: '#4F46E5' },
                ].map((b) => (
                  <button
                    key={b.val}
                    type="button"
                    onClick={() => emitChange({ logoBgColor: b.val })}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border transition-all ${
                      c.logoBgColor === b.val
                        ? 's3d-pill-indigo text-white border-[#4F46E5]'
                        : 'bg-white text-[#4A5264] border-[#E2E6EE]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {onSave && (
          <div className="pt-3 border-t border-[#E2E6EE] flex justify-end">
            <button
              type="button"
              onClick={() => onSave(settings || c)}
              className="s3d-btn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Apply Logo Geometry</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (val: number) => void;
  onReset: () => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  unit,
  onChange,
  onReset,
}) => (
  <div className="p-3.5 rounded-2xl bg-[#F6F7FA] border border-white space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-bold text-[#14171F]">{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onReset}
          className="text-[10px] text-[#7C8598] hover:text-[#4F46E5] font-semibold transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
    <CustomSlider
      min={min}
      max={max}
      value={value}
      valueSuffix={unit}
      onChange={onChange}
    />
  </div>
);

export default InteractiveLogoEditor;
