'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Download, Crop, Lock, Unlock, RotateCw, RotateCcw, 
  FlipHorizontal, FlipVertical, 
  RefreshCw, ShieldCheck, Zap, 
  Maximize2
} from 'lucide-react';
import CustomSelect from '../CustomSelect';
import CustomSlider from '../ui/CustomSlider';
import CustomDropzone from '../ui/CustomDropzone';
import { createSamplePngFile } from '../../utils/sampleImagePreset';

interface PresetItem {
  name: string;
  category: 'document' | 'social' | 'web';
  width: number;
  height: number;
  description: string;
  badge: string;
}

const SMART_PRESETS: PresetItem[] = [
  // Common document sizes (always check your portal's latest rules for background, head size, and file size)
  { name: 'Indian Passport / Visa (Size)', category: 'document', width: 413, height: 531, description: '3.5 × 4.5 cm at 300 DPI — check portal rules for background & framing', badge: 'Passport' },
  { name: 'US Visa / Passport (Size)', category: 'document', width: 600, height: 600, description: '2 × 2 in at 300 DPI — check embassy rules for background & head height', badge: 'Visa' },
  { name: 'Common Exam Signature', category: 'document', width: 140, height: 60, description: 'Common example size — check your portal notification first', badge: 'Signature' },
  { name: 'Common Exam Photo', category: 'document', width: 200, height: 230, description: 'Common example size — verify exact dimensions on the form', badge: 'Exam Portal' },
  { name: 'PAN / Aadhaar Card Photo (Size)', category: 'document', width: 295, height: 413, description: '2.5 × 3.5 cm example size — verify latest portal instructions', badge: 'ID Size' },
  
  // Social Media
  { name: 'Instagram Square Post', category: 'social', width: 1080, height: 1080, description: '1:1 ratio square post layout', badge: 'Instagram' },
  { name: 'Instagram Story / Reel', category: 'social', width: 1080, height: 1920, description: '9:16 vertical full-screen visual', badge: 'Reels / TikTok' },
  { name: 'YouTube Video Thumbnail', category: 'social', width: 1280, height: 720, description: '16:9 ultra-clickable high-contrast frame', badge: 'YouTube' },
  { name: 'YouTube Channel Banner', category: 'social', width: 2560, height: 1440, description: 'Desktop & TV safe zone banner', badge: 'YouTube TV' },
  { name: 'LinkedIn Company Banner', category: 'social', width: 1584, height: 396, description: 'Executive profile & company header', badge: 'LinkedIn' },
  { name: 'LinkedIn Profile Avatar', category: 'social', width: 400, height: 400, description: 'Crisp professional headshot crop', badge: 'Headshot' },
  { name: 'Twitter / X Header', category: 'social', width: 1500, height: 500, description: '3:1 widescreen header banner', badge: 'X / Twitter' },
  { name: 'Facebook Page Cover', category: 'social', width: 820, height: 312, description: 'Responsive business page banner', badge: 'Facebook' },

  // Web & Digital
  { name: 'Web Favicon / App Icon', category: 'web', width: 512, height: 512, description: 'High-res PWA & favicon source asset', badge: 'App Icon' },
  { name: 'Full HD Web Banner', category: 'web', width: 1920, height: 1080, description: '16:9 desktop presentation & website hero', badge: 'Web Hero' },
  { name: 'Ultra-HD 4K Asset', category: 'web', width: 3840, height: 2160, description: 'Crisp 4K canvas rendering', badge: '4K Ultra' }
];

export default function PhotoResizer() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);
  const [originalSize, setOriginalSize] = useState<number>(0);

  // Resize Controls
  const [unit, setUnit] = useState<'px' | 'cm' | 'mm' | 'in'>('px');
  const [targetWidth, setTargetWidth] = useState<number>(1080);
  const [targetHeight, setTargetHeight] = useState<number>(1080);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  
  // Percentage Mode
  const [resizeMode, setResizeMode] = useState<'dimensions' | 'percentage' | 'presets'>('presets');
  const [percentage, setPercentage] = useState<number>(100);

  // Fit and crop strategy
  const [fitMode, setFitMode] = useState<'cover' | 'contain' | 'stretch'>('cover');
  const [bgColor] = useState<string>('#FFFFFF');

  // Transformations
  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);

  // Output config
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [dpi, setDpi] = useState<number>(300);
  const [outputQuality] = useState<number>(92);

  // Real-time processed preview
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showChangeDropzone, setShowChangeDropzone] = useState<boolean>(false);

  const formatFileSize = (bytes: number): string => {
    if (bytes <= 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Handle uploaded image
  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setShowChangeDropzone(false);

    setImageFile(file);
    setOriginalSize(file.size);

    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        setOriginalWidth(w);
        setOriginalHeight(h);
        setAspectRatio(w / h);
        setTargetWidth(w);
        setTargetHeight(h);
        setImageDataUrl(url);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  const handleWidthChange = (val: number) => {
    setTargetWidth(val);
    if (lockAspectRatio && aspectRatio > 0) {
      setTargetHeight(Math.round(val / aspectRatio));
    }
  };

  const handleHeightChange = (val: number) => {
    setTargetHeight(val);
    if (lockAspectRatio && aspectRatio > 0) {
      setTargetWidth(Math.round(val * aspectRatio));
    }
  };

  const handleSwapDimensions = () => {
    const tempW = targetWidth;
    const tempH = targetHeight;
    setTargetWidth(tempH);
    setTargetHeight(tempW);
    setAspectRatio(tempH / tempW);
  };

  const applyPreset = (preset: PresetItem) => {
    setTargetWidth(preset.width);
    setTargetHeight(preset.height);
    setAspectRatio(preset.width / preset.height);
    setResizeMode('dimensions');
  };

  const handlePercentageChange = (pct: number) => {
    setPercentage(pct);
    if (originalWidth > 0 && originalHeight > 0) {
      const factor = pct / 100;
      setTargetWidth(Math.round(originalWidth * factor));
      setTargetHeight(Math.round(originalHeight * factor));
    }
  };

  // Core Canvas Processing Engine
  const processCanvas = useCallback(async () => {
    if (!imageDataUrl || targetWidth <= 0 || targetHeight <= 0) return;

    setIsProcessing(true);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        if (fitMode === 'contain' || outputFormat === 'image/jpeg') {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, targetWidth, targetHeight);
        }

        ctx.save();
        ctx.translate(targetWidth / 2, targetHeight / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

        const imgWidth = img.naturalWidth;
        const imgHeight = img.naturalHeight;

        if (fitMode === 'cover') {
          const imgAspect = imgWidth / imgHeight;
          const targetAspect = targetWidth / targetHeight;
          let drawW = targetWidth;
          let drawH = targetHeight;

          if (imgAspect > targetAspect) {
            drawW = targetHeight * imgAspect;
          } else {
            drawH = targetWidth / imgAspect;
          }

          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        } else if (fitMode === 'contain') {
          const imgAspect = imgWidth / imgHeight;
          const targetAspect = targetWidth / targetHeight;
          let drawW = targetWidth;
          let drawH = targetHeight;

          if (imgAspect > targetAspect) {
            drawH = targetWidth / imgAspect;
          } else {
            drawW = targetHeight * imgAspect;
          }

          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
          ctx.drawImage(img, -targetWidth / 2, -targetHeight / 2, targetWidth, targetHeight);
        }

        ctx.restore();

        const qFactor = outputFormat === 'image/png' ? undefined : outputQuality / 100;
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setPreviewBlob(blob);
              setPreviewDataUrl(URL.createObjectURL(blob));
            }
            setIsProcessing(false);
          },
          outputFormat,
          qFactor
        );
      } catch (err) {
        console.error('Canvas processing error:', err);
        setIsProcessing(false);
      }
    };
    img.src = imageDataUrl;
  }, [
    imageDataUrl,
    targetWidth,
    targetHeight,
    fitMode,
    bgColor,
    rotation,
    flipH,
    flipV,
    outputFormat,
    outputQuality,
  ]);

  useEffect(() => {
    if (!imageDataUrl) return;
    const timer = setTimeout(processCanvas, 150);
    return () => clearTimeout(timer);
  }, [processCanvas]);

  const handleDownload = () => {
    if (!previewBlob) return;
    const ext = outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';
    const baseName = imageFile?.name.replace(/\.[^/.]+$/, '') || 'photo';
    const filename = `${baseName}-${targetWidth}x${targetHeight}-samaxon.${ext}`;

    const link = document.createElement('a');
    link.href = URL.createObjectURL(previewBlob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 text-left" id="photo-resizer-engine">
      {/* Upload Zone */}
      {!imageDataUrl ? (
        <div className="soft-bento-card p-6 sm:p-10 space-y-6">
          <CustomDropzone
            onFilesSelected={(files) => {
              if (files[0]) handleImageUpload(files[0]);
            }}
            accept="image/jpeg,image/png,image/webp,image/avif"
            label="Upload an image to resize, crop & rotate"
            sublabel="Supports JPG, PNG, WebP, and AVIF (max 25 MB). Resize by pixels, cm, mm, inch, percentage, or common dimension presets."
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={async () => {
                const sample = await createSamplePngFile('sample-resize.png');
                handleImageUpload(sample);
              }}
              className="px-4 py-2 rounded-full bg-[#F6F7FA] hover:bg-[#EEEBFF] border border-slate-200 hover:border-[#5146D6]/40 text-xs font-semibold text-[#171A24] hover:text-[#5146D6] transition-colors cursor-pointer"
            >
              Try Sample Image
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EEEBFF] border border-[#5146D6]/20 text-[#5146D6] text-[10px] font-mono font-bold uppercase rounded-full">
              <Crop className="w-3.5 h-3.5" />
              Common Size Presets
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E7F8F0] border border-[#10B981]/20 text-[#0F9F6E] text-[10px] font-mono font-bold uppercase rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              Runs in Your Browser
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E9F6FE] border border-[#38BDF8]/25 text-[#0284C7] text-[10px] font-mono font-bold uppercase rounded-full">
              <Zap className="w-3.5 h-3.5" />
              High-Quality Scaling
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Settings & Parameters (lg:col-span-5) */}
          <div className="lg:col-span-5 soft-card-elevated p-6 sm:p-7 space-y-6">
            {/* Header / Replace file */}
            <div className="flex items-center justify-between border-b border-[#E3E7EE] pb-4">
              <div>
                <h4 className="font-display font-bold text-sm text-[#171A24] uppercase tracking-wider">
                  Resize Engine
                </h4>
                <span className="text-[10px] text-[#8C95A6] font-mono">
                  Original: {originalWidth} × {originalHeight} px ({formatFileSize(originalSize)})
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowChangeDropzone(!showChangeDropzone)}
                className="soft-pill-secondary px-3 py-1.5 text-[10px] font-mono font-bold uppercase rounded-xl cursor-pointer flex items-center gap-1"
              >
                Change Photo
              </button>
            </div>

            {showChangeDropzone && (
              <CustomDropzone
                onFilesSelected={(files) => {
                  if (files[0]) handleImageUpload(files[0]);
                }}
                accept="image/jpeg,image/png,image/webp,image/avif"
                compact
                label="Select a new photo"
                sublabel="JPG, PNG, WEBP, AVIF"
              />
            )}

            {/* Mode Switcher: Presets vs Exact Dimensions vs Percentage */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] block">
                Resize Method
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-[#E9ECF1] p-1 border border-[#DDE2EA] rounded-2xl shadow-[inset_0_2px_4px_rgba(23,26,36,0.05)]">
                <button
                  type="button"
                  onClick={() => setResizeMode('presets')}
                  className={`py-2 px-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    resizeMode === 'presets'
                      ? 'bg-white text-[#5146D6] shadow-xs'
                      : 'text-[#5B6475] hover:text-[#171A24]'
                  }`}
                >
                  Smart Presets
                </button>
                <button
                  type="button"
                  onClick={() => setResizeMode('dimensions')}
                  className={`py-2 px-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    resizeMode === 'dimensions'
                      ? 'bg-white text-[#5146D6] shadow-xs'
                      : 'text-[#5B6475] hover:text-[#171A24]'
                  }`}
                >
                  Custom Size
                </button>
                <button
                  type="button"
                  onClick={() => setResizeMode('percentage')}
                  className={`py-2 px-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    resizeMode === 'percentage'
                      ? 'bg-white text-[#5146D6] shadow-xs'
                      : 'text-[#5B6475] hover:text-[#171A24]'
                  }`}
                >
                  Percentage
                </button>
              </div>
            </div>

            {/* PRESETS LIST */}
            {resizeMode === 'presets' && (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar" data-lenis-prevent>
                <span className="text-[9px] font-mono text-[#8C95A6] uppercase font-bold block">
                  Click any standard to load exact dimensions:
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {SMART_PRESETS.map((preset) => {
                    const isSelected = targetWidth === preset.width && targetHeight === preset.height;
                    return (
                      <div
                        key={preset.name}
                        onClick={() => applyPreset(preset)}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-sm'
                            : 'bg-[#F6F7FA] border-[#E3E7EE] hover:border-[#5146D6]/40 text-[#171A24]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs">{preset.name}</span>
                            <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded font-bold ${
                              isSelected ? 'bg-white text-[#5146D6]' : 'bg-[#EEEBFF] text-[#5146D6]'
                            }`}>
                              {preset.badge}
                            </span>
                          </div>
                          <p className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-[#8C95A6]'}`}>
                            {preset.description}
                          </p>
                        </div>

                        <span className={`text-xs font-mono font-bold shrink-0 ml-2 ${
                          isSelected ? 'text-white' : 'text-[#171A24]'
                        }`}>
                          {preset.width} × {preset.height}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CUSTOM DIMENSIONS INPUTS */}
            {resizeMode === 'dimensions' && (
              <div className="space-y-4 bg-[#F6F7FA] border border-[#E3E7EE] p-4 rounded-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171A24]">Dimension Units</span>
                  <div className="flex gap-1">
                    {(['px', 'cm', 'mm', 'in'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnit(u)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                          unit === u
                            ? 'bg-[#5146D6] text-white'
                            : 'bg-white text-[#5B6475] border border-[#E3E7EE]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 items-center">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-[#8C95A6] font-bold">Width</label>
                    <input
                      type="number"
                      min="1"
                      value={targetWidth}
                      onChange={(e) => handleWidthChange(Math.max(1, Number(e.target.value)))}
                      className="w-full soft-input rounded-xl p-2.5 text-sm font-mono font-bold text-[#171A24]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-[#8C95A6] font-bold">Height</label>
                    <input
                      type="number"
                      min="1"
                      value={targetHeight}
                      onChange={(e) => handleHeightChange(Math.max(1, Number(e.target.value)))}
                      className="w-full soft-input rounded-xl p-2.5 text-sm font-mono font-bold text-[#171A24]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const nextLocked = !lockAspectRatio;
                      setLockAspectRatio(nextLocked);
                      if (nextLocked && originalWidth > 0 && originalHeight > 0) {
                        const natRatio = originalWidth / originalHeight;
                        setAspectRatio(natRatio);
                        setTargetHeight(Math.max(1, Math.round(targetWidth / natRatio)));
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      lockAspectRatio
                        ? 'bg-[#E7F8F0] text-[#0F9F6E] border-[#10B981]/25'
                        : 'bg-white text-[#5B6475] border-[#E3E7EE]'
                    }`}
                  >
                    {lockAspectRatio ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    <span>{lockAspectRatio ? 'Ratio Locked (Original)' : 'Ratio Free'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSwapDimensions}
                    className="text-[10px] font-mono font-bold text-[#5146D6] hover:underline cursor-pointer"
                  >
                    Swap (W ⇄ H)
                  </button>
                </div>
              </div>
            )}

            {/* PERCENTAGE RESIZE */}
            {resizeMode === 'percentage' && (
              <div className="space-y-3 bg-[#F6F7FA] border border-[#E3E7EE] p-4 rounded-2xl">
                <CustomSlider
                  min={10}
                  max={250}
                  step={5}
                  value={percentage}
                  onChange={(val) => handlePercentageChange(val)}
                  label="Scale Ratio"
                  unit="%"
                  minLabel="10%"
                  maxLabel="250%"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[25, 50, 75, 100, 150, 200].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePercentageChange(p)}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-xl border transition-all cursor-pointer ${
                        percentage === p
                          ? 'bg-[#5146D6] text-white border-[#5146D6]'
                          : 'bg-white text-[#5B6475] border-[#E3E7EE] hover:border-[#5146D6]/40'
                      }`}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fit & Crop Strategy */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] block">
                Fit & Aspect Handling
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'cover', label: 'Cover & Crop', desc: 'No distortion, fills box' },
                  { id: 'contain', label: 'Fit & Pad', desc: 'Adds border padding' },
                  { id: 'stretch', label: 'Direct Stretch', desc: 'Exact dimensions' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFitMode(m.id as any)}
                    className={`py-2 px-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                      fitMode === m.id
                        ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-xs'
                        : 'bg-[#F6F7FA] text-[#171A24] border-[#E3E7EE] hover:border-[#5146D6]/40'
                    }`}
                  >
                    <span className="block text-[11px] font-bold leading-tight">{m.label}</span>
                    <span className={`block text-[9px] mt-0.5 ${fitMode === m.id ? 'text-white/80' : 'text-[#8C95A6]'}`}>{m.desc}</span>
                  </button>
                ))}
              </div>
              {fitMode === 'cover' && (
                <p className="text-[11px] text-[#5B6475]">
                  Cover &amp; Crop centers your image and trims edges that do not fit the target size. Check the preview to make sure important details stay inside.
                </p>
              )}
            </div>

            {/* Rotate & Flip Tools */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] block">
                Quick Transformations
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Rotate -90 degrees"
                  onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                  className="p-2.5 bg-[#F6F7FA] hover:bg-white border border-[#E3E7EE] rounded-xl text-xs font-mono font-bold text-[#171A24] flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <RotateCcw className="w-4 h-4 text-[#5146D6]" />
                  <span>-90°</span>
                </button>

                <button
                  type="button"
                  aria-label="Rotate +90 degrees"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="p-2.5 bg-[#F6F7FA] hover:bg-white border border-[#E3E7EE] rounded-xl text-xs font-mono font-bold text-[#171A24] flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <RotateCw className="w-4 h-4 text-[#5146D6]" />
                  <span>+90°</span>
                </button>

                <button
                  type="button"
                  aria-label="Flip Horizontal"
                  onClick={() => setFlipH(!flipH)}
                  className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    flipH ? 'bg-[#5146D6] text-white border-[#5146D6]' : 'bg-[#F6F7FA] text-[#171A24] border-[#E3E7EE]'
                  }`}
                >
                  <FlipHorizontal className="w-4 h-4" />
                  <span>Flip H</span>
                </button>

                <button
                  type="button"
                  aria-label="Flip Vertical"
                  onClick={() => setFlipV(!flipV)}
                  className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    flipV ? 'bg-[#5146D6] text-white border-[#5146D6]' : 'bg-[#F6F7FA] text-[#171A24] border-[#E3E7EE]'
                  }`}
                >
                  <FlipVertical className="w-4 h-4" />
                  <span>Flip V</span>
                </button>
              </div>
            </div>

            {/* Export Format & DPI Selection */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E3E7EE]">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#8C95A6] font-bold">Format</label>
                <CustomSelect<string>
                  value={outputFormat}
                  onChange={(val) => setOutputFormat(val as any)}
                  options={[
                    { value: 'image/jpeg', label: 'JPEG (.jpg — lossy)' },
                    { value: 'image/png', label: 'PNG (.png — lossless)' },
                    { value: 'image/webp', label: 'WebP (.webp)' }
                  ]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#8C95A6] font-bold">Reference DPI</label>
                <CustomSelect<number>
                  value={dpi}
                  onChange={(val) => setDpi(Number(val))}
                  options={[
                    { value: 72, label: '72 DPI (Screen calc)' },
                    { value: 150, label: '150 DPI (Standard)' },
                    { value: 300, label: '300 DPI (Print calc)' }
                  ]}
                />
              </div>
            </div>
            <p className="text-[11px] text-[#687082]">
              Note: Reference DPI helps calculate pixel dimensions only — your browser export does not embed custom DPI header metadata.
            </p>
          </div>

          {/* RIGHT: Live Processed Canvas Preview (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="soft-card-elevated p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3E7EE] pb-4">
                <div>
                  <h3 className="font-display font-bold text-base text-[#171A24]">
                    Live Resized Output
                  </h3>
                  <p className="text-xs text-[#8C95A6] font-mono mt-0.5">
                    Target: {targetWidth} × {targetHeight} px · {dpi} DPI
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {previewBlob && (
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-[#8C95A6] block">Est. Size</span>
                      <span className="text-sm font-display font-black text-[#171A24]">
                        {formatFileSize(previewBlob.size)}
                      </span>
                    </div>
                  )}

                  {isProcessing && (
                    <div className="flex items-center gap-1.5 text-xs text-[#5146D6] font-mono animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Rendering...
                    </div>
                  )}
                </div>
              </div>

              {/* Viewport Frame */}
              <div className="w-full h-[360px] sm:h-[460px] bg-[#E9ECF1] rounded-2xl overflow-hidden border border-[#DDE2EA] flex items-center justify-center p-4 relative shadow-[inset_0_2px_6px_rgba(23,26,36,0.06)]">
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt="Resized Result"
                    className="max-w-full max-h-full object-contain rounded-xl shadow-md"
                  />
                ) : (
                  <div className="text-[#8C95A6] text-xs font-mono">Generating render...</div>
                )}

                <div className="absolute bottom-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-md text-[#5146D6] text-[9px] font-mono uppercase font-bold rounded-lg border border-[#E3E7EE] shadow-xs">
                  {targetWidth} × {targetHeight} PX · {fitMode.toUpperCase()}
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleDownload}
                disabled={!previewBlob || isProcessing}
                className="w-full py-4 soft-pill-primary font-bold uppercase tracking-widest text-xs rounded-2xl flex items-center justify-center gap-2 cursor-pointer font-display disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                Download Resized Image ({targetWidth} × {targetHeight})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Highlights Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E3E7EE] text-left">
        <div className="p-5 soft-card-elevated space-y-1.5">
          <div className="flex items-center gap-2 text-[#171A24] font-display font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            Dimension Presets Only
          </div>
          <p className="text-[11px] text-[#5B6475] leading-relaxed">
            Presets set common pixel dimensions (such as 3.5 × 4.5 cm or 2 × 2 in for visas). Resizing alone does not guarantee acceptance — always check your portal&apos;s background, lighting, and file-size rules.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-1.5">
          <div className="flex items-center gap-2 text-[#171A24] font-display font-bold text-xs">
            <Zap className="w-4 h-4 text-[#5146D6]" />
            Smooth Browser Scaling
          </div>
          <p className="text-[11px] text-[#5B6475] leading-relaxed">
            Uses your browser&apos;s high-quality image smoothing when resizing. Photos stay on your device and are not uploaded.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-1.5">
          <div className="flex items-center gap-2 text-[#171A24] font-display font-bold text-xs">
            <Maximize2 className="w-4 h-4 text-[#0284C7]" />
            Aspect Ratio Safety
          </div>
          <p className="text-[11px] text-[#5B6475] leading-relaxed">
            Lock aspect ratio to prevent squashing or stretching, or use Cover &amp; Crop to fill target dimensions.
          </p>
        </div>
      </div>
    </div>
  );
}
