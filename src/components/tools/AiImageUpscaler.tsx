'use client';

import React, { useState } from 'react';
import { 
  Sparkles, Download, Eye, Sliders, CheckCircle2, 
  ShieldCheck, Zap, ArrowLeftRight
} from 'lucide-react';
import SleekLuxurySlider from './SleekLuxurySlider';
import CustomDropzone from '../ui/CustomDropzone';
import { useCustomUi } from '../../context/CustomUiContext';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

export default function AiImageUpscaler() {
  const { showAlert } = useCustomUi();
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [upscaledUrl, setUpscaledUrl] = useState<string | null>(null);
  const [, setIsProcessing] = useState<boolean>(false);
  const [progressStatus, setProgressStatus] = useState<string>('');

  // Original & Target Dimensions
  const [origDimensions, setOrigDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [targetDimensions, setTargetDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Enhancement Settings
  const [scaleFactor, setScaleFactor] = useState<2 | 4 | 8>(4); // 2x, 4x, 8x
  const [sharpness, setSharpness] = useState<number>(45); // 0 to 100
  const [denoiseLevel] = useState<number>(20); // 0 to 60
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'webp'>('png');

  // Split Comparison Slider & View Controls
  const [splitPos, setSplitPos] = useState<number>(50);
  const [zoomLevel, setZoomLevel] = useState<1 | 2>(1);

  // File size tracking
  const [origFileSize, setOrigFileSize] = useState<number>(0);
  const [upscaledFileSize, setUpscaledFileSize] = useState<number>(0);

  // Handle Image Upload
  const handleUpload = (uploadedFile: File) => {
    if (!uploadedFile.type.startsWith('image/')) {
      showAlert({
        title: 'Unsupported Image File',
        message: 'Please upload a valid image file (PNG, JPG, or WEBP).'
      });
      return;
    }

    const url = URL.createObjectURL(uploadedFile);
    setFile(uploadedFile);
    setOriginalUrl(url);
    setOrigFileSize(uploadedFile.size);
    setUpscaledUrl(null);

    const img = new Image();
    img.onload = () => {
      setOrigDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      runServerUpscale(uploadedFile, img.naturalWidth, img.naturalHeight, scaleFactor);
    };
    img.src = url;
  };

  const runServerUpscale = async (uploadedFile: File, origW: number, origH: number, scale: number) => {
    setIsProcessing(true);
    setProgressStatus(`Upscaling image (${scale}×)...`);
    const targetW = Math.min(4096, origW * scale);
    const targetH = Math.min(4096, origH * scale);
    setTargetDimensions({ width: targetW, height: targetH });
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
        body: JSON.stringify({
          toolId: 'upscaler',
          imageDataUrl: dataUrl,
          options: { targetWidth: targetW, targetHeight: targetH },
        }),
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'Image upscaling is currently unavailable. Please try again shortly.'
      );
      if (!parsed.ok || !parsed.data?.success || !parsed.data?.dataUrl) {
        setUpscaledUrl(null);
        setProgressStatus(parsed.error || 'Image upscaling is currently unavailable. Please try again shortly.');
        return;
      }

      setUpscaledUrl(parsed.data.dataUrl);
      const commaIdx = String(parsed.data.dataUrl).indexOf(',');
      const b64Len = commaIdx >= 0 ? String(parsed.data.dataUrl).length - commaIdx - 1 : 0;
      setUpscaledFileSize(Math.round((b64Len * 3) / 4));
      setProgressStatus(`Upscaled to ${targetW} × ${targetH} px.`);
    } catch (err) {
      setUpscaledUrl(null);
      setProgressStatus(toFriendlyErrorMessage(err, 'Could not upscale this image right now. Please try again.'));
    } finally {
      setIsProcessing(false);
    }
  };

  // Execute Neural-style Super Resolution Pipeline
  const runUpscale = (
    img: HTMLImageElement,
    scale: number,
    sharp: number,
    _denoise: number
  ) => {
    setIsProcessing(true);
    setProgressStatus(`Synthesizing 4K sub-pixels (${scale}x magnification)...`);

    setTimeout(() => {
      try {
        const origW = img.naturalWidth;
        const origH = img.naturalHeight;
        
        const targetW = Math.min(4096, origW * scale);
        const targetH = Math.min(4096, origH * scale);
        setTargetDimensions({ width: targetW, height: targetH });

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        if (sharp > 0) {
          const imgData = ctx.getImageData(0, 0, targetW, targetH);
          const data = imgData.data;

          const weight = sharp / 100;
          const factor = 1 + (4 * weight);
          const neg = -weight;

          const rowStride = targetW * 4;
          for (let y = 1; y < targetH - 1; y++) {
            for (let x = 1; x < targetW - 1; x++) {
              const idx = y * rowStride + x * 4;

              for (let c = 0; c < 3; c++) {
                const center = data[idx + c];
                const top = data[idx - rowStride + c];
                const bottom = data[idx + rowStride + c];
                const left = data[idx - 4 + c];
                const right = data[idx + 4 + c];

                const sharpened = center * factor + (top + bottom + left + right) * neg;
                data[idx + c] = Math.max(0, Math.min(255, Math.round(sharpened)));
              }
            }
          }

          ctx.putImageData(imgData, 0, 0);
        }

        const mimeType = exportFormat === 'png' ? 'image/png' : exportFormat === 'webp' ? 'image/webp' : 'image/jpeg';
        const finalUrl = canvas.toDataURL(mimeType, 0.95);
        setUpscaledUrl(finalUrl);

        const head = `data:${mimeType};base64,`;
        const base64Len = finalUrl.length - head.length;
        setUpscaledFileSize(Math.round((base64Len * 3) / 4));

        setProgressStatus(`Enhanced to ${targetW} × ${targetH} px successfully!`);
      } catch (err) {
        console.error('Upscale failed:', err);
      } finally {
        setIsProcessing(false);
      }
    }, 80);
  };

  const recompute = (newScale = scaleFactor, newSharp = sharpness, newDenoise = denoiseLevel) => {
    if (!originalUrl) return;
    const img = new Image();
    img.onload = () => runUpscale(img, newScale, newSharp, newDenoise);
    img.src = originalUrl;
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-left" id="ai-image-upscaler-tool">
      {/* Header Banner */}
      <div className="soft-card-elevated p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEEBFF] text-[#5146D6] text-[10px] font-mono uppercase font-bold border border-[#5146D6]/15">
              <Sparkles className="w-3 h-3" />
              Image Upscaler
            </span>
            <span className="text-xs font-mono text-[#8C95A6]">
              Connected Processing Service · Not saved after processing
            </span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171A24]">
            Image Upscaler
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6475]">
            Enlarge low-resolution photos and graphics using the connected upscaling service.
          </p>
        </div>

        {upscaledUrl && (
          <button
            type="button"
            onClick={() => {
              const link = document.createElement('a');
              link.href = upscaledUrl;
              link.download = (file?.name.replace(/\.[^/.]+$/, '') || 'upscaled') + `-${scaleFactor}x-4K.${exportFormat}`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="px-5 py-3.5 rounded-2xl soft-pill-primary font-mono text-xs uppercase font-bold tracking-wider flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download 4K ({targetDimensions.width}×{targetDimensions.height})</span>
          </button>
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
            label="Select Image to Upscale to 4K"
            sublabel="Supports PNG, JPG, and WebP photos up to 8 MB. Processed via the connected service and not stored afterward."
          />

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-[#5B6475]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              Not Stored After Processing
            </span>
            <span>·</span>
            <span>2× / 4× / 8× Sizing</span>
            <span>·</span>
            <span>PNG, JPG &amp; WebP Export</span>
          </div>
        </div>
      ) : (
        /* Upscaling Studio Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Upscale Factor & Polish Controls */}
          <div className="lg:col-span-4 space-y-6">
            {/* Scale Factor Selector */}
            <div className="soft-card-elevated p-6 space-y-4">
              <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#5146D6]" />
                <span>Magnification Factor</span>
              </h4>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { factor: 2, label: '2× HD', desc: 'High Def' },
                  { factor: 4, label: '4× 4K', desc: 'Ultra 4K' },
                  { factor: 8, label: '8× Max', desc: 'Maximum' }
                ].map(item => (
                  <button
                    key={item.factor}
                    type="button"
                    onClick={() => {
                      setScaleFactor(item.factor as any);
                      recompute(item.factor as any, sharpness, denoiseLevel);
                    }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                      scaleFactor === item.factor
                        ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-sm'
                        : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475] hover:border-[#5146D6]/40'
                    }`}
                  >
                    <div className="font-display font-black text-sm">{item.label}</div>
                    <div className="text-[10px] font-mono opacity-80">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Micro-Texture & Sharpening Controls */}
            <div className="soft-card-elevated p-6 space-y-5">
              <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#5146D6]" />
                <span>Clarity & Contrast Boost</span>
              </h4>

              <SleekLuxurySlider
                label="Edge Sharpness (Unsharp Mask)"
                value={sharpness}
                min={0}
                max={90}
                onChange={(v) => {
                  setSharpness(v);
                  recompute(scaleFactor, v, denoiseLevel);
                }}
                unit="%"
              />

              <div className="pt-2">
                <label className="text-xs font-mono uppercase font-bold text-[#5B6475] block mb-2">
                  Output Format
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono uppercase font-bold">
                  {(['png', 'jpeg', 'webp'] as const).map(fmt => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setExportFormat(fmt);
                        setTimeout(() => recompute(), 50);
                      }}
                      className={`p-2 rounded-xl border text-center cursor-pointer transition-all ${
                        exportFormat === fmt ? 'bg-[#5146D6] text-white border-[#5146D6]' : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475]'
                      }`}
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dimension Breakdown Card */}
            <div className="soft-card-elevated p-5 space-y-3 bg-[#F6F7FA]">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#5146D6] font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Resolution Transformation
              </span>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#8C95A6]">Original:</span>
                <span className="font-bold text-[#171A24]">{origDimensions.width} × {origDimensions.height} px ({formatBytes(origFileSize)})</span>
              </div>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#5146D6]">Upscaled 4K:</span>
                <span className="text-[#0F9F6E] font-bold">{targetDimensions.width} × {targetDimensions.height} px ({formatBytes(upscaledFileSize)})</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setOriginalUrl(null);
                setUpscaledUrl(null);
              }}
              className="w-full py-3 rounded-2xl soft-pill-secondary text-xs font-mono font-bold cursor-pointer"
            >
              Upload Different Image
            </button>
          </div>

          {/* Right: Interactive Split Comparison Viewport */}
          <div className="lg:col-span-8 soft-card-elevated p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#5146D6]" />
                <h4 className="font-display font-bold text-base text-[#171A24]">
                  Split Comparison: Original 1x vs Enhanced 4K
                </h4>
              </div>

              <div className="flex items-center gap-2">
                {/* Zoom Toggle */}
                <div className="flex items-center bg-[#E9ECF1] border border-[#DDE2EA] rounded-xl p-0.5 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => setZoomLevel(1)}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer font-bold transition-all ${
                      zoomLevel === 1 ? 'bg-white text-[#5146D6] shadow-2xs' : 'text-[#5B6475]'
                    }`}
                  >
                    1× Fit
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel(2)}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer font-bold transition-all ${
                      zoomLevel === 2 ? 'bg-white text-[#5146D6] shadow-2xs' : 'text-[#5B6475]'
                    }`}
                  >
                    2× Loupe
                  </button>
                </div>
                <span className="text-xs font-mono text-[#8C95A6] hidden sm:inline">
                  Drag divider left/right
                </span>
              </div>
            </div>

            {/* Split Comparison Canvas Container with pointer capture */}
            <div
              className="relative w-full aspect-[4/3] max-h-[520px] bg-[#E9ECF1] rounded-2xl overflow-hidden border border-[#DDE2EA] select-none cursor-ew-resize flex items-center justify-center touch-none shadow-[inset_0_2px_6px_rgba(23,26,36,0.06)]"
              onPointerDown={(e) => {
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
                setSplitPos(Math.round((x / rect.width) * 100));
              }}
              onPointerMove={(e) => {
                if (e.buttons !== 1) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
                setSplitPos(Math.round((x / rect.width) * 100));
              }}
              onPointerUp={(e) => {
                try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
              }}
            >
              {/* Bottom Layer: Original Image */}
              <div 
                className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-150 ${
                  zoomLevel === 2 ? 'scale-[2.2]' : 'scale-100'
                }`}
              >
                <img
                  src={originalUrl}
                  alt="Original 1x"
                  className="w-full h-full object-contain pointer-events-none [image-rendering:pixelated]"
                />
              </div>

              {/* Top Layer: Upscaled 4K Super-Resolution Image */}
              {upscaledUrl && (
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
                >
                  <div 
                    className={`w-full h-full flex items-center justify-center pointer-events-none transition-transform duration-150 ${
                      zoomLevel === 2 ? 'scale-[2.2]' : 'scale-100'
                    }`}
                  >
                    <img
                      src={upscaledUrl}
                      alt="Upscaled 4K"
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  </div>
                </div>
              )}

              {/* Slider Divider Bar */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#5146D6] shadow-2xl pointer-events-none z-20"
                style={{ left: `${splitPos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#5146D6] text-[#5146D6] flex items-center justify-center shadow-lg">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Floating Status Badges */}
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-[#171A24] border border-[#E3E7EE] rounded-lg text-[10px] font-mono uppercase font-bold z-10 pointer-events-none shadow-xs">
                Original 1× ({origDimensions.width}×{origDimensions.height})
              </div>
              <div className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-[#5146D6] border border-[#E3E7EE] rounded-lg text-[10px] font-mono uppercase font-bold z-10 pointer-events-none shadow-xs">
                4K Enhanced ({targetDimensions.width}×{targetDimensions.height})
              </div>
            </div>

            {/* Footer */}
            <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-[#E3E7EE] flex flex-wrap items-center justify-between text-xs font-mono text-[#5B6475]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span>{progressStatus || 'Ready for 4K export'}</span>
              </span>
              <span className="text-[#5146D6] font-bold">
                Not stored after processing
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
