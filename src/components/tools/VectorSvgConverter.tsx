'use client';

import React, { useState } from 'react';
import { 
  Download, Copy, Check, Eye, Sliders, 
  ShieldCheck, Layers, Sparkles, CheckCircle2,
  Code2
} from 'lucide-react';
import SleekLuxurySlider from './SleekLuxurySlider';
import CustomDropzone from '../ui/CustomDropzone';
import DOMPurify from 'dompurify';
import { useCustomUi } from '../../context/CustomUiContext';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

export default function VectorSvgConverter() {
  const { showAlert } = useCustomUi();
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [svgOutput, setSvgOutput] = useState<string | null>(null);
  const [isVectorizing, setIsVectorizing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'preview' | 'code'>('preview');

  // Vector Engine Parameters
  const [mode, setMode] = useState<'monochrome' | 'color'>('color');
  const [colorLevels, setColorLevels] = useState<number>(6);
  const [threshold, setThreshold] = useState<number>(128);
  const [curveSmoothing, setCurveSmoothing] = useState<number>(3);
  const [minNoiseFilter, setMinNoiseFilter] = useState<number>(4);

  // Dimensions
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [pathCount, setPathCount] = useState<number>(0);

  // Load Image File
  const handleUpload = (uploadedFile: File) => {
    if (!uploadedFile.type.startsWith('image/')) {
      showAlert({
        title: 'Unsupported Image Format',
        message: 'Please select a valid image file (PNG, JPG, or WEBP).'
      });
      return;
    }

    const url = URL.createObjectURL(uploadedFile);
    setFile(uploadedFile);
    setOriginalUrl(url);
    setSvgOutput(null);

    const img = new Image();
    img.onload = () => {
      setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      runServerVectorize(uploadedFile);
    };
    img.src = url;
  };

  const runServerVectorize = async (uploadedFile: File) => {
    setIsVectorizing(true);
    setStatusMessage('Converting image to SVG...');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the selected image file.'));
        reader.readAsDataURL(uploadedFile);
      });

      const res = await fetch('/api/tools/process-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolId: 'vectorizer', imageDataUrl: dataUrl }),
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'Vector conversion is currently unavailable. Please try again shortly.'
      );
      if (!parsed.ok || !parsed.data?.success || !parsed.data?.svg) {
        setSvgOutput(null);
        setPathCount(0);
        setStatusMessage(parsed.error || 'Vector conversion is currently unavailable. Please try again shortly.');
        return;
      }

      const svgText = String(parsed.data.svg);
      const count = (svgText.match(/<(path|polygon|circle|rect|ellipse|polyline)\b/gi) || []).length;
      setPathCount(count);
      setSvgOutput(svgText);
      setStatusMessage(`Converted to SVG with ${count} shapes.`);
    } catch (err) {
      setSvgOutput(null);
      setPathCount(0);
      setStatusMessage(toFriendlyErrorMessage(err, 'Could not convert this image right now. Please try again.'));
    } finally {
      setIsVectorizing(false);
    }
  };

  // Client-Side High-Precision Raster to Vector SVG Algorithm
  const runVectorization = (
    img: HTMLImageElement,
    vectorMode: 'monochrome' | 'color',
    colors: number,
    thresh: number,
    smoothing: number,
    noise: number
  ) => {
    setIsVectorizing(true);
    setStatusMessage('Tracing boundary contours & generating vector curves...');

    setTimeout(() => {
      try {
        const maxDim = 720;
        let w = img.naturalWidth;
        let h = img.naturalHeight;

        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const svgPaths: string[] = [];

        if (vectorMode === 'monochrome') {
          const binaryGrid: boolean[][] = [];
          for (let y = 0; y < h; y++) {
            binaryGrid[y] = [];
            for (let x = 0; x < w; x++) {
              const idx = (y * w + x) * 4;
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              const a = data[idx + 3];
              const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
              binaryGrid[y][x] = a > 50 && luminance < thresh;
            }
          }

          let pathD = '';
          const step = Math.max(1, Math.min(3, Math.floor(smoothing / 2) + 1));
          const halfStep = step / 2;

          for (let y = 0; y < h; y += step) {
            let inRun = false;
            let startX = 0;

            for (let x = 0; x < w; x++) {
              if (binaryGrid[y][x]) {
                if (!inRun) {
                  inRun = true;
                  startX = x;
                }
              } else {
                if (inRun) {
                  inRun = false;
                  const runLen = x - startX;
                  if (runLen >= noise) {
                    pathD += `M${startX + halfStep},${y + halfStep}h${runLen - step} `;
                  }
                }
              }
            }

            if (inRun && w - startX >= noise) {
              const runLen = w - startX;
              pathD += `M${startX + halfStep},${y + halfStep}h${runLen - step} `;
            }
          }

          if (pathD) {
            svgPaths.push(`<path d="${pathD.trim()}" stroke="#171A24" stroke-width="${step + 0.5}" stroke-linecap="round" stroke-linejoin="round" fill="none" />`);
          }
        } else {
          const quantFactor = 256 / colors;
          const colorLayers: { [key: string]: { r: number; g: number; b: number; d: string } } = {};

          const step = Math.max(1, Math.min(3, Math.floor(smoothing / 2) + 1));
          const halfStep = step / 2;

          for (let y = 0; y < h; y += step) {
            let currentColorKey: string | null = null;
            let runStartX = 0;

            for (let x = 0; x < w; x++) {
              const idx = (y * w + x) * 4;
              const a = data[idx + 3];

              if (a < 40) {
                if (currentColorKey) {
                  const runLen = x - runStartX;
                  if (runLen >= noise) {
                    colorLayers[currentColorKey].d += `M${runStartX + halfStep},${y + halfStep}h${runLen - step} `;
                  }
                  currentColorKey = null;
                }
                continue;
              }

              const qr = Math.floor(data[idx] / quantFactor) * quantFactor;
              const qg = Math.floor(data[idx + 1] / quantFactor) * quantFactor;
              const qb = Math.floor(data[idx + 2] / quantFactor) * quantFactor;
              const colorKey = `rgb(${qr},${qg},${qb})`;

              if (!colorLayers[colorKey]) {
                colorLayers[colorKey] = { r: qr, g: qg, b: qb, d: '' };
              }

              if (colorKey !== currentColorKey) {
                if (currentColorKey) {
                  const runLen = x - runStartX;
                  if (runLen >= noise) {
                    colorLayers[currentColorKey].d += `M${runStartX + halfStep},${y + halfStep}h${runLen - step} `;
                  }
                }
                currentColorKey = colorKey;
                runStartX = x;
              }
            }

            if (currentColorKey) {
              const runLen = w - runStartX;
              if (runLen >= noise) {
                colorLayers[currentColorKey].d += `M${runStartX + halfStep},${y + halfStep}h${runLen - step} `;
              }
            }
          }

          Object.entries(colorLayers).forEach(([color, val]) => {
            if (val.d.trim()) {
              svgPaths.push(`<path d="${val.d.trim()}" stroke="${color}" stroke-width="${step + 0.5}" stroke-linecap="round" stroke-linejoin="round" fill="none" />`);
            }
          });
        }

        setPathCount(svgPaths.length);

        const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <!-- Generated via SamaXon SMR Vector Engine · 100% Client-Side -->
  <g shape-rendering="crispEdges">
    ${svgPaths.join('\n    ')}
  </g>
</svg>`;

        setSvgOutput(svgContent);
        setStatusMessage(`Successfully generated ${svgPaths.length} clean scalable vector paths!`);
      } catch (err) {
        console.error('Vectorization error:', err);
      } finally {
        setIsVectorizing(false);
      }
    }, 80);
  };

  const recompute = (
    newMode = mode,
    newColors = colorLevels,
    newThresh = threshold,
    newSmooth = curveSmoothing,
    newNoise = minNoiseFilter
  ) => {
    if (!originalUrl) return;
    const img = new Image();
    img.onload = () => runVectorization(img, newMode, newColors, newThresh, newSmooth, newNoise);
    img.src = originalUrl;
  };

  const copySvgToClipboard = () => {
    if (!svgOutput) return;
    navigator.clipboard.writeText(svgOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSvgFile = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (file?.name.replace(/\.[^/.]+$/, '') || 'vector') + '.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-left" id="vector-svg-converter-tool">
      {/* Header Banner */}
      <div className="soft-card-elevated p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEEBFF] text-[#6355E8] text-[10px] font-mono uppercase font-bold border border-[#6355E8]/15">
              <Sparkles className="w-3 h-3" />
              SVG Vectorizer
            </span>
            <span className="text-xs font-mono text-[#8C95A6]">
              Connected Processing Service · Not saved after processing
            </span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171A24]">
            Image to SVG Converter
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6475]">
            Convert logos, icons, and graphics into scalable SVG files using the connected vectorizing service.
          </p>
        </div>

        {svgOutput && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copySvgToClipboard}
              className="px-4 py-3 rounded-2xl soft-pill-secondary font-mono text-xs uppercase font-bold tracking-wider flex items-center gap-2 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#10B981]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy SVG'}</span>
            </button>
            <button
              type="button"
              onClick={downloadSvgFile}
              className="px-5 py-3 rounded-2xl soft-pill-primary font-mono text-xs uppercase font-bold tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .SVG</span>
            </button>
          </div>
        )}
      </div>

      {!originalUrl ? (
        /* Upload Box */
        <div className="soft-bento-card p-8 sm:p-12 space-y-6">
          <CustomDropzone
            onFilesSelected={(files) => {
              if (files[0]) handleUpload(files[0]);
            }}
            accept="image/png,image/jpeg,image/webp"
            label="Select Raster Graphic or Logo to Vectorize"
            sublabel="Supports PNG, JPG, and WebP images up to 8 MB. Processed via the connected service and not stored afterward."
          />

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-[#5B6475]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              Not Stored After Processing
            </span>
            <span>·</span>
            <span>Scalable SVG Export</span>
            <span>·</span>
            <span>Copyable SVG Markup</span>
          </div>
        </div>
      ) : (
        /* Vectorization Studio Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Vector Tuning Parameters */}
          <div className="lg:col-span-4 space-y-6">
            {/* Mode Switcher */}
            <div className="soft-card-elevated p-6 space-y-4">
              <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#6355E8]" />
                <span>Vectorization Mode</span>
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono uppercase font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('color');
                    recompute('color', colorLevels, threshold, curveSmoothing, minNoiseFilter);
                  }}
                  className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                    mode === 'color' ? 'bg-[#6355E8] text-white border-[#6355E8] shadow-xs' : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475] hover:border-[#6355E8]/40'
                  }`}
                >
                  <div>Multi-Color</div>
                  <div className="text-[10px] opacity-80 font-normal mt-0.5">Quantized Layers</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('monochrome');
                    recompute('monochrome', colorLevels, threshold, curveSmoothing, minNoiseFilter);
                  }}
                  className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                    mode === 'monochrome' ? 'bg-[#6355E8] text-white border-[#6355E8] shadow-xs' : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475] hover:border-[#6355E8]/40'
                  }`}
                >
                  <div>Monochrome</div>
                  <div className="text-[10px] opacity-80 font-normal mt-0.5">Silhouette / Ink</div>
                </button>
              </div>
            </div>

            {/* Slider Settings */}
            <div className="soft-card-elevated p-6 space-y-5">
              <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#6355E8]" />
                <span>Curve & Palette Precision</span>
              </h4>

              {mode === 'color' ? (
                <SleekLuxurySlider
                  label="Color Quantization Palette"
                  value={colorLevels}
                  min={2}
                  max={12}
                  onChange={(v) => {
                    setColorLevels(v);
                    recompute(mode, v, threshold, curveSmoothing, minNoiseFilter);
                  }}
                  unit="colors"
                />
              ) : (
                <SleekLuxurySlider
                  label="Luminance Threshold"
                  value={threshold}
                  min={40}
                  max={210}
                  onChange={(v) => {
                    setThreshold(v);
                    recompute(mode, colorLevels, v, curveSmoothing, minNoiseFilter);
                  }}
                  unit=""
                />
              )}

              <SleekLuxurySlider
                label="Path Smoothing Factor"
                value={curveSmoothing}
                min={1}
                max={5}
                onChange={(v) => {
                  setCurveSmoothing(v);
                  recompute(mode, colorLevels, threshold, v, minNoiseFilter);
                }}
                unit="step"
              />

              <SleekLuxurySlider
                label="Noise Filter (Min Area)"
                value={minNoiseFilter}
                min={2}
                max={12}
                onChange={(v) => {
                  setMinNoiseFilter(v);
                  recompute(mode, colorLevels, threshold, curveSmoothing, v);
                }}
                unit="px"
              />
            </div>

            {/* Path Statistics */}
            <div className="p-4 bg-[#F6F7FA] rounded-2xl border border-[#E3E7EE] space-y-1.5 text-xs font-mono text-[#5B6475]">
              <div className="flex items-center justify-between">
                <span>Vector Elements:</span>
                <span className="font-bold text-[#171A24]">{pathCount} Paths</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Source Dimension:</span>
                <span className="font-bold text-[#171A24]">{dimensions.width} × {dimensions.height} px</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setOriginalUrl(null);
                setSvgOutput(null);
              }}
              className="w-full py-3 rounded-2xl soft-pill-secondary text-xs font-mono font-bold cursor-pointer"
            >
              Upload Different Image
            </button>
          </div>

          {/* Right: Live Scalable SVG Canvas / Source Code View */}
          <div className="lg:col-span-8 soft-card-elevated p-6 space-y-4">
            <div className="flex items-center justify-between">
              {/* Tabs */}
              <div className="flex items-center gap-1 bg-[#E9ECF1] p-1 rounded-2xl text-[10px] font-mono uppercase font-bold border border-[#DDE2EA]">
                <button
                  type="button"
                  onClick={() => setActiveView('preview')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    activeView === 'preview' ? 'bg-white text-[#6355E8] shadow-2xs' : 'text-[#5B6475]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Scalable SVG Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('code')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    activeView === 'code' ? 'bg-white text-[#6355E8] shadow-2xs' : 'text-[#5B6475]'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>XML Source Code</span>
                </button>
              </div>

              <span className="text-xs font-mono text-[#8C95A6]">
                Infinitely scalable at any zoom
              </span>
            </div>

            {/* View Area */}
            {activeView === 'preview' ? (
              <div 
                className="relative w-full aspect-[4/3] max-h-[520px] bg-[#F6F7FA] rounded-2xl overflow-hidden border border-[#DDE2EA] flex items-center justify-center p-8 select-none shadow-[inset_0_2px_6px_rgba(23,26,36,0.05)]"
                style={{
                  backgroundImage: 'radial-gradient(#d8dee8 15%, transparent 15%)',
                  backgroundSize: '16px 16px',
                }}
              >
                {svgOutput ? (
                  <div
                    className="max-w-full max-h-full flex items-center justify-center filter drop-shadow-sm"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(svgOutput, { USE_PROFILES: { svg: true, svgFilters: true } }) }}
                  />
                ) : (
                  <div className="text-xs font-mono text-[#8C95A6]">
                    {isVectorizing ? 'Generating Vector Curves...' : 'No SVG Generated'}
                  </div>
                )}
              </div>
            ) : (
              <div className="relative w-full aspect-[4/3] max-h-[520px] bg-[#E9ECF1] text-[#171A24] rounded-2xl overflow-auto border border-[#DDE2EA] p-4 font-mono text-xs select-all shadow-[inset_0_2px_6px_rgba(23,26,36,0.06)]" data-lenis-prevent>
                <pre className="whitespace-pre-wrap break-all text-[11px] leading-relaxed">
                  {svgOutput}
                </pre>
              </div>
            )}

            {/* Status Footer */}
            <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-[#E3E7EE] flex flex-wrap items-center justify-between text-xs font-mono text-[#5B6475]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span>{statusMessage || 'Vectorization completed'}</span>
              </span>
              <span className="text-[#6355E8] font-bold">
                Not stored after processing
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
