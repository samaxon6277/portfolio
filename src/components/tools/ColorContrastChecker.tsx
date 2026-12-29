'use client';

import React, { useState, useMemo } from 'react';
import {
  Palette, CheckCircle2, XCircle, ArrowLeftRight,
  Sparkles, Sliders, Eye, ShieldCheck, AlertTriangle
} from 'lucide-react';
import ToolHeader from './common/ToolHeader';
import CustomColorPicker from '../ui/CustomColorPicker';

const HEX_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

// WCAG 2.1 Standard Luminance and Contrast Calculation
function isValidHex(hex: string): boolean {
  return HEX_PATTERN.test(hex.trim());
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim();
  if (!isValidHex(clean)) return null;
  let c = clean.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));
  return `#${((1 << 24) + (clamp(r) << 16) + (clamp(g) << 8) + clamp(b)).toString(16).slice(1)}`;
}

function getRelativeLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function calculateContrastRatio(fgHex: string, bgHex: string): number | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const l1 = getRelativeLuminance(fg.r, fg.g, fg.b);
  const l2 = getRelativeLuminance(bg.r, bg.g, bg.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// HSL utilities for Harmony Palettes
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h = ((h % 360) + 360) % 360 / 360;
  s /= 100;
  l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function hslToHex(h: number, s: number, l: number): string {
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

// Find closest accessible color by adjusting lightness
function findAccessibleVariant(fgHex: string, bgHex: string, targetRatio: number): string | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const { h, s, l } = rgbToHsl(fg.r, fg.g, fg.b);
  const bgL = getRelativeLuminance(bg.r, bg.g, bg.b);

  const direction = bgL > 0.5 ? -1 : 1;

  let currentL = l;
  for (let i = 0; i < 100; i++) {
    currentL += direction;
    if (currentL < 0 || currentL > 100) break;
    const candidateHex = hslToHex(h, s, currentL);
    const candidateRatio = calculateContrastRatio(candidateHex, bgHex);
    if (candidateRatio !== null && candidateRatio >= targetRatio) {
      return candidateHex;
    }
  }
  return null;
}

export default function ColorContrastChecker() {
  const [fgColor, setFgColor] = useState('#171A24');
  const [bgColor, setBgColor] = useState('#EEF0F4');
  const [fgInvalid, setFgInvalid] = useState(false);
  const [bgInvalid, setBgInvalid] = useState(false);

  const hasInvalidColor = fgInvalid || bgInvalid || !isValidHex(fgColor) || !isValidHex(bgColor);

  const ratio = useMemo(() => {
    if (hasInvalidColor) return null;
    const val = calculateContrastRatio(fgColor, bgColor);
    return val === null ? null : parseFloat(val.toFixed(2));
  }, [fgColor, bgColor, hasInvalidColor]);

  // WCAG 2.1 Criteria Evaluation
  const wcagResults = useMemo(() => {
    if (ratio === null) return null;
    return {
      normalAa: ratio >= 4.5,
      normalAaa: ratio >= 7.0,
      largeAa: ratio >= 3.0,
      largeAaa: ratio >= 4.5,
      uiComponents: ratio >= 3.0
    };
  }, [ratio]);

  // Harmony Swatches based on Foreground Color
  const harmonies = useMemo(() => {
    const fgRgb = hexToRgb(fgColor);
    if (!fgRgb || hasInvalidColor) return [];
    const { h, s, l } = rgbToHsl(fgRgb.r, fgRgb.g, fgRgb.b);

    if (s <= 5) {
      const steps = [15, 30, 50, 70, 88];
      return steps.map((tone, idx) => ({
        name: `Neutral Tone ${idx + 1} (${tone}% light)`,
        hex: hslToHex(0, 0, tone)
      }));
    }

    return [
      { name: 'Complementary (180°)', hex: hslToHex(h + 180, s, l) },
      { name: 'Analogous Left (-30°)', hex: hslToHex(h - 30, s, l) },
      { name: 'Analogous Right (+30°)', hex: hslToHex(h + 30, s, l) },
      { name: 'Triadic 1 (+120°)', hex: hslToHex(h + 120, s, l) },
      { name: 'Triadic 2 (+240°)', hex: hslToHex(h + 240, s, l) }
    ];
  }, [fgColor, hasInvalidColor]);

  // Suggested Accessible Color Variant
  const suggestedFix = useMemo(() => {
    if (!wcagResults || wcagResults.normalAa || hasInvalidColor) return null;
    return findAccessibleVariant(fgColor, bgColor, 4.5);
  }, [fgColor, bgColor, wcagResults, hasInvalidColor]);

  const handleSwap = () => {
    if (hasInvalidColor) return;
    setFgColor(bgColor);
    setBgColor(fgColor);
  };

  return (
    <div className="space-y-8 text-left" id="color-contrast-checker">
      <ToolHeader
        title="Color Contrast Checker & Palette Harmony"
        description="Check WCAG 2.1 contrast ratios for text and UI elements, preview real layout readability, and inspect harmony swatches against your background."
        icon={Palette}
        categoryName="Design & UX"
        categorySlug="design-ux"
        badgeText="CHECKS WCAG 2.1 CONTRAST RATIOS"
      />

      {/* Main Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Color Pickers & Ratio Card */}
        <div className="lg:col-span-5 soft-card-elevated p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#171A24] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#6355E8]" />
              Color Pair Configuration
            </h3>
            <button
              type="button"
              onClick={handleSwap}
              disabled={hasInvalidColor}
              className="soft-pill-secondary inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Swap
            </button>
          </div>

          <div className="space-y-4">
            {/* Foreground Input */}
            <div className="space-y-1.5">
              <CustomColorPicker
                label="Foreground (Text / Icon)"
                value={fgColor}
                onChange={setFgColor}
                placeholder="#171A24"
                onInvalidChange={(invalid) => setFgInvalid(invalid)}
              />
              {fgInvalid && (
                <p className="text-xs text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Enter a valid 3- or 6-digit hex color (like #171A24 or #000).
                </p>
              )}
            </div>

            {/* Background Input */}
            <div className="space-y-1.5">
              <CustomColorPicker
                label="Background (Canvas / Card)"
                value={bgColor}
                onChange={setBgColor}
                placeholder="#EEF0F4"
                onInvalidChange={(invalid) => setBgInvalid(invalid)}
              />
              {bgInvalid && (
                <p className="text-xs text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Enter a valid 3- or 6-digit hex color (like #EEF0F4 or #FFF).
                </p>
              )}
            </div>
          </div>

          {/* Contrast Score Big Badge */}
          <div className="p-6 rounded-2xl bg-[#F6F7FA] text-[#171A24] text-center space-y-2 border border-slate-900/[0.08] shadow-inner">
            <span className="text-[10px] font-mono uppercase text-[#5B6475] font-bold">Contrast Ratio</span>
            <div className={`font-display font-black text-4xl sm:text-5xl ${hasInvalidColor ? 'text-[#8C95A6]' : 'text-[#6355E8]'}`}>
              {ratio === null ? '—' : `${ratio}:1`}
            </div>
            <p className="text-xs font-sans text-[#5B6475]">
              {ratio === null
                ? 'Fix the invalid hex color above to calculate contrast.'
                : ratio >= 7.0
                  ? 'High contrast — passes AA & AAA text checks (UI elements are AA-only in WCAG 2.1).'
                  : ratio >= 4.5
                    ? 'Good contrast — passes AA for normal text, AAA for large text, and AA for UI elements.'
                    : ratio >= 3.0
                      ? 'Moderate contrast — passes large text and UI elements (AA), fails normal text (AA).'
                      : 'Low contrast — fails WCAG 2.1 minimum requirements.'}
            </p>
          </div>

          {/* Accessible Auto-Fix Suggestion */}
          {suggestedFix && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-amber-900 font-mono">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Accessible Color Suggestion</span>
              </div>
              <p className="text-amber-800">
                Adjust foreground lightness to <code>{suggestedFix}</code> to reach the 4.5:1 AA normal text standard.
              </p>
              <button
                type="button"
                onClick={() => setFgColor(suggestedFix)}
                className="soft-pill-primary w-full py-2 rounded-xl font-mono font-bold transition-colors cursor-pointer"
              >
                Apply Accessible Color
              </button>
            </div>
          )}
        </div>

        {/* Right Column: WCAG Breakdown & Real Context Preview */}
        <div className="lg:col-span-7 space-y-6">
          {/* WCAG Compliance Matrix */}
          <div className="soft-card-elevated p-6 space-y-4">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#171A24] flex items-center gap-2 border-b border-slate-900/[0.06] pb-3">
              <ShieldCheck className="w-4 h-4 text-[#6355E8]" />
              WCAG 2.1 Criteria Check
            </span>

            {wcagResults === null ? (
              <div className="p-4 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE] text-xs text-[#5B6475]">
                Results are cleared until both Foreground and Background contain valid hex colors.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { title: 'Normal Text (AA)', req: '≥ 4.5:1', pass: wcagResults.normalAa },
                  { title: 'Normal Text (AAA)', req: '≥ 7.0:1', pass: wcagResults.normalAaa },
                  { title: 'Large Text (AA)', req: '≥ 3.0:1', pass: wcagResults.largeAa },
                  { title: 'Large Text (AAA)', req: '≥ 4.5:1', pass: wcagResults.largeAaa },
                  { title: 'UI Elements & Borders (AA only)', req: '≥ 3.0:1 · no AAA rule in WCAG 2.1', pass: wcagResults.uiComponents }
                ].map((item) => (
                  <div
                    key={item.title}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      item.pass
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold font-mono">{item.title}</div>
                      <div className="text-[10px] opacity-80">{item.req}</div>
                    </div>
                    {item.pass ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-800 shrink-0">
                        <CheckCircle2 className="w-3 h-3" /> PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 text-rose-800 shrink-0">
                        <XCircle className="w-3 h-3" /> FAIL
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Component Preview */}
          <div className="soft-card-elevated p-6 sm:p-8 space-y-4">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#171A24] flex items-center gap-2 border-b border-slate-900/[0.06] pb-3">
              <Eye className="w-4 h-4 text-[#6355E8]" />
              Live Component Preview
            </span>

            {hasInvalidColor ? (
              <div className="p-6 rounded-2xl bg-[#F6F7FA] border border-[#E3E7EE] text-xs text-[#5B6475]">
                Enter valid hex colors to preview headings, body text, and buttons.
              </div>
            ) : (
              <div
                className="p-6 sm:p-8 rounded-2xl space-y-4 transition-colors border border-slate-900/[0.08]"
                style={{ backgroundColor: bgColor, color: fgColor }}
              >
                <h2 className="font-display font-black text-xl sm:text-2xl">
                  Heading Preview (24px Bold)
                </h2>
                <p className="text-sm sm:text-base leading-relaxed">
                  Sample body paragraph to judge readability, visual comfort, and clarity against your chosen background color.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    style={{ backgroundColor: fgColor, color: bgColor }}
                    className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Inverted Button
                  </button>
                  <div
                    style={{ borderColor: fgColor }}
                    className="px-4 py-2 border rounded-xl text-xs font-mono"
                  >
                    Outlined Component
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Harmony Swatches */}
          <div className="soft-card-elevated p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/[0.06] pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#171A24] flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#6355E8]" />
                Harmony Swatches (check contrast before using)
              </span>
              <span className="text-[11px] font-sans text-[#5B6475]">Normal text needs ≥ 4.5:1</span>
            </div>

            {harmonies.length === 0 ? (
              <p className="text-xs text-[#5B6475]">Enter valid hex colors to view harmony swatches.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {harmonies.map((h) => {
                  const rawRatio = calculateContrastRatio(h.hex, bgColor);
                  const harmRatio = rawRatio !== null ? rawRatio.toFixed(1) : '—';
                  const passesAa = rawRatio !== null && rawRatio >= 4.5;
                  return (
                    <div key={h.name} className="p-3 bg-[#F6F7FA] border border-slate-900/[0.06] rounded-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-6 h-6 rounded-full border border-slate-900/15 shrink-0" style={{ backgroundColor: h.hex }} />
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-bold text-[#171A24]">{h.hex}</div>
                          <div className="text-[10px] text-[#5B6475] truncate">{h.name}</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          passesAa ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {passesAa ? `PASS AA (${harmRatio}:1)` : `FAIL (${harmRatio}:1)`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFgColor(h.hex)}
                          className="text-[10px] font-mono text-[#6355E8] hover:underline font-bold cursor-pointer"
                        >
                          Use color
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
