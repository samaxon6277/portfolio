'use client';

import React, { useState, useCallback } from 'react';
import { 
  Download, RefreshCw, Trash2, 
  ShieldCheck, Zap, Layers, Sliders, AlertCircle 
} from 'lucide-react';
import JSZip from 'jszip';
import CustomSlider from '../ui/CustomSlider';
import CustomSelect from '../CustomSelect';
import CustomDropzone from '../ui/CustomDropzone';

export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/x-icon' | 'image/bmp';

interface FormatOption {
  value: OutputFormat;
  ext: string;
  label: string;
  mime: string;
  supportsTransparency: boolean;
  desc: string;
}

const SUPPORTED_FORMATS: FormatOption[] = [
  { value: 'image/webp', ext: 'webp', label: 'WEBP', mime: 'image/webp', supportsTransparency: true, desc: 'Smaller web format (lossy at lower quality)' },
  { value: 'image/jpeg', ext: 'jpg', label: 'JPG / JPEG', mime: 'image/jpeg', supportsTransparency: false, desc: 'Standard photo format (lossy; no transparency)' },
  { value: 'image/png', ext: 'png', label: 'PNG', mime: 'image/png', supportsTransparency: true, desc: 'Sharp graphics with transparency (no lossy quality drop)' },
  { value: 'image/bmp', ext: 'bmp', label: 'BMP', mime: 'image/bmp', supportsTransparency: false, desc: 'Uncompressed bitmap (large file size)' },
  { value: 'image/x-icon', ext: 'ico', label: 'ICO (Icon)', mime: 'image/x-icon', supportsTransparency: true, desc: 'Square browser icon export (up to 256×256)' }
];

interface ImageItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  originalType: string;
  previewUrl: string;
  width: number;
  height: number;
  targetFormat: OutputFormat;
  targetQuality: number;
  backgroundColor: string;
  convertedBlob: Blob | null;
  convertedSize: number | null;
  convertedUrl: string | null;
  status: 'idle' | 'converting' | 'done' | 'error';
  errorMessage?: string;
}

export default function ImageConverter() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [globalFormat, setGlobalFormat] = useState<OutputFormat>('image/webp');
  const [globalQuality, setGlobalQuality] = useState<number>(0.85);
  const [globalBgColor] = useState<string>('#ffffff');
  const [isConvertingAll, setIsConvertingAll] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const processImage = useCallback(async (item: ImageItem, format: OutputFormat, quality: number, bgColor: string): Promise<{ blob: Blob; url: string; size: number }> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let targetW = img.naturalWidth;
          let targetH = img.naturalHeight;

          if (format === 'image/x-icon') {
            const maxDim = 256;
            if (targetW > maxDim || targetH > maxDim) {
              const ratio = Math.min(maxDim / targetW, maxDim / targetH);
              targetW = Math.round(targetW * ratio);
              targetH = Math.round(targetH * ratio);
            }
          }

          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable'));
            return;
          }

          const fmtMeta = SUPPORTED_FORMATS.find(f => f.value === format);
          if (fmtMeta && !fmtMeta.supportsTransparency) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, targetW, targetH);
          }

          ctx.drawImage(img, 0, 0, targetW, targetH);

          const exportMime = format === 'image/x-icon' ? 'image/png' : format;
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('Conversion failed'));
              return;
            }
            const url = URL.createObjectURL(blob);
            resolve({ blob, url, size: blob.size });
          }, exportMime, quality);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Could not load image file'));
      img.src = item.previewUrl;
    });
  }, []);

  const handleFiles = (fileList: File[]) => {
    const validFiles: File[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif|bmp|gif|svg|ico)$/i.test(file.name)) {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) return;

    const newItems: ImageItem[] = validFiles.map(file => {
      const previewUrl = URL.createObjectURL(file);
      return {
        id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        name: file.name,
        originalSize: file.size,
        originalType: file.type || 'image/unknown',
        previewUrl,
        width: 0,
        height: 0,
        targetFormat: globalFormat,
        targetQuality: globalQuality,
        backgroundColor: globalBgColor,
        convertedBlob: null,
        convertedSize: null,
        convertedUrl: null,
        status: 'idle'
      };
    });

    newItems.forEach(item => {
      const img = new Image();
      img.onload = () => {
        setImages(prev => prev.map(p => p.id === item.id ? { ...p, width: img.naturalWidth, height: img.naturalHeight } : p));
      };
      img.src = item.previewUrl;
    });

    setImages(prev => [...prev, ...newItems]);
  };

  const convertAll = async () => {
    if (images.length === 0) return;
    setIsConvertingAll(true);

    const updated = [...images];
    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      try {
        setImages(prev => prev.map(p => p.id === item.id ? { ...p, status: 'converting' } : p));
        const res = await processImage(item, item.targetFormat, item.targetQuality, item.backgroundColor);
        setImages(prev => prev.map(p => p.id === item.id ? {
          ...p,
          convertedBlob: res.blob,
          convertedUrl: res.url,
          convertedSize: res.size,
          status: 'done'
        } : p));
      } catch (err: any) {
        setImages(prev => prev.map(p => p.id === item.id ? {
          ...p,
          status: 'error',
          errorMessage: err.message || 'Error converting'
        } : p));
      }
    }

    setIsConvertingAll(false);
  };

  const convertSingle = async (id: string) => {
    const item = images.find(p => p.id === id);
    if (!item) return;

    setImages(prev => prev.map(p => p.id === id ? { ...p, status: 'converting' } : p));
    try {
      const res = await processImage(item, item.targetFormat, item.targetQuality, item.backgroundColor);
      setImages(prev => prev.map(p => p.id === id ? {
        ...p,
        convertedBlob: res.blob,
        convertedUrl: res.url,
        convertedSize: res.size,
        status: 'done'
      } : p));
    } catch (err: any) {
      setImages(prev => prev.map(p => p.id === id ? {
        ...p,
        status: 'error',
        errorMessage: err.message || 'Error'
      } : p));
    }
  };

  const downloadSingle = (item: ImageItem) => {
    if (!item.convertedBlob) return;
    const formatMeta = SUPPORTED_FORMATS.find(f => f.value === item.targetFormat);
    const ext = formatMeta ? formatMeta.ext : 'jpg';
    const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
    const fileName = `${baseName}.${ext}`;

    const a = document.createElement('a');
    a.href = item.convertedUrl || URL.createObjectURL(item.convertedBlob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAllZip = async () => {
    const readyItems = images.filter(i => i.status === 'done' && i.convertedBlob);
    if (readyItems.length === 0) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      readyItems.forEach((item, idx) => {
        const formatMeta = SUPPORTED_FORMATS.find(f => f.value === item.targetFormat);
        const ext = formatMeta ? formatMeta.ext : 'jpg';
        const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || `image-${idx + 1}`;
        zip.file(`${baseName}.${ext}`, item.convertedBlob as Blob);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `samaxon-converted-images-${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('ZIP generation error:', e);
    } finally {
      setIsZipping(false);
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const item = prev.find(p => p.id === id);
      if (item) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
      }
      return prev.filter(p => p.id !== id);
    });
  };

  const clearAll = () => {
    images.forEach(item => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
    });
    setImages([]);
  };

  const applyGlobalFormat = (fmt: OutputFormat) => {
    setGlobalFormat(fmt);
    setImages(prev => prev.map(p => ({ ...p, targetFormat: fmt, status: 'idle' })));
  };

  const doneCount = images.filter(i => i.status === 'done').length;

  return (
    <div className="space-y-8" id="image-converter-tool">
      {/* Intro Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 soft-card-elevated">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#EEEBFF] text-[#5146D6] flex items-center justify-center border border-[#5146D6]/15 shadow-xs">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-xs sm:text-sm text-[#5B6475]">
              <strong className="text-[#171A24]">Input formats:</strong> JPG, PNG, WebP, AVIF, BMP, GIF, SVG, ICO ·{' '}
              <strong className="text-[#171A24]">Output formats:</strong> WebP, JPG, PNG, BMP, ICO.
            </p>
            <p className="text-[11px] text-[#687082] mt-0.5">
              Converting to JPG or lower-quality WebP reduces file size by discarding some fine detail (lossy). PNG and BMP do not apply lossy compression.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#E7F8F0] text-[#0F9F6E] border border-[#10B981]/20 text-xs font-mono font-bold rounded-xl">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            Runs in Your Browser
          </span>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-5">
        <CustomDropzone
          onFilesSelected={handleFiles}
          multiple
          accept="image/*,.jpg,.jpeg,.png,.webp,.avif,.bmp,.gif,.svg,.ico"
          label="Drag & Drop Photos Here, or Click to Browse"
          sublabel="Input: JPG, PNG, WebP, AVIF, BMP, GIF, SVG, ICO · Export: WebP, JPG, PNG, BMP, ICO (max 25 MB per file)."
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#E3E7EE] text-[11px] font-mono text-[#5B6475] rounded-full shadow-2xs">
            <Zap className="w-3.5 h-3.5 text-[#5146D6]" />
            Files Stay on Your Device
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#E3E7EE] text-[11px] font-mono text-[#5B6475] rounded-full shadow-2xs">
            <Layers className="w-3.5 h-3.5 text-[#0284C7]" />
            Batch ZIP Export
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#E3E7EE] text-[11px] font-mono text-[#5B6475] rounded-full shadow-2xs">
            <Sliders className="w-3.5 h-3.5 text-[#10B981]" />
            Quality Control (JPG/WebP)
          </span>
        </div>
      </div>

      {/* Global Controls & Conversion Toolbar */}
      {images.length > 0 && (
        <div className="soft-card-elevated p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E7EE] pb-5">
            <div className="text-left">
              <span className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] tracking-wider block">
                Batch Configuration
              </span>
              <h3 className="font-display font-bold text-lg text-[#171A24]">
                Convert {images.length} {images.length === 1 ? 'Image' : 'Images'}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearAll}
                className="px-3.5 py-2 text-xs font-mono uppercase font-bold text-[#EF5B5B] hover:bg-red-50 border border-red-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            {/* Target Output Format Selector */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-mono uppercase font-bold text-[#5B6475] block">
                Target Format (All Images)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {SUPPORTED_FORMATS.map(fmt => (
                  <button
                    key={fmt.value}
                    type="button"
                    onClick={() => applyGlobalFormat(fmt.value)}
                    className={`py-2 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer text-center border ${
                      globalFormat === fmt.value 
                        ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-xs' 
                        : 'bg-[#F6F7FA] text-[#5B6475] border-[#E3E7EE] hover:border-[#5146D6]/40'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality Slider */}
            <div className="space-y-1.5 text-left">
              <CustomSlider
                min={10}
                max={100}
                step={5}
                value={Math.round(globalQuality * 100)}
                onChange={(val) => {
                  const q = val / 100;
                  setGlobalQuality(q);
                  setImages(prev => prev.map(p => ({ ...p, targetQuality: q, status: 'idle' })));
                }}
                label="Export Quality"
                unit="%"
                minLabel="Compact (10%)"
                maxLabel="Pristine (100%)"
              />
            </div>

            {/* Actions: Convert All & Download ZIP */}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={convertAll}
                disabled={isConvertingAll}
                className="flex-1 py-3 px-5 soft-pill-primary text-xs font-mono font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isConvertingAll ? 'animate-spin' : ''}`} />
                <span>{isConvertingAll ? 'Converting...' : 'Convert All Now'}</span>
              </button>

              {doneCount > 0 && (
                <button
                  type="button"
                  aria-label="Download all converted images as a ZIP archive"
                  onClick={downloadAllZip}
                  disabled={isZipping}
                  className="py-3 px-4 bg-[#10B981] hover:bg-[#0F9F6E] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>{isZipping ? 'Zipping...' : `Download ZIP (${doneCount})`}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Items List */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase font-bold text-[#8C95A6] tracking-wider">
              Queue & Status ({doneCount}/{images.length} Converted)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {images.map(item => {
              const isSaved = item.convertedSize && item.convertedSize < item.originalSize;
              const percentDiff = item.convertedSize 
                ? Math.round(Math.abs((item.convertedSize - item.originalSize) / item.originalSize) * 100) 
                : null;

              return (
                <div 
                  key={item.id}
                  className="p-4 soft-card-elevated flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  {/* Left: Thumbnail & Info */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-14 h-14 rounded-xl bg-[#E9ECF1] border border-[#DDE2EA] overflow-hidden shrink-0 flex items-center justify-center">
                      <img 
                        src={item.previewUrl} 
                        alt={item.name} 
                        className="w-full h-full object-cover" 
                      />
                    </div>

                    <div className="space-y-0.5 min-w-0 text-left">
                      <h4 className="font-bold text-sm text-[#171A24] truncate max-w-xs sm:max-w-md">
                        {item.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#8C95A6]">
                        <span>Original: {formatBytes(item.originalSize)}</span>
                        {item.width > 0 && <span>· {item.width}×{item.height}px</span>}
                      </div>
                      {item.targetFormat === 'image/x-icon' && item.width > 0 && item.height > 0 && item.width !== item.height && (
                        <p className="text-[11px] text-amber-700 font-medium pt-0.5">
                          Not square ({item.width}×{item.height}px) — ICO favicons look best as 1:1 square images.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Middle: Conversion Target Controls */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5 min-w-[140px]">
                      <span className="text-xs font-mono text-[#5B6475]">Format:</span>
                      <div className="w-28">
                        <CustomSelect<OutputFormat>
                          value={item.targetFormat}
                          onChange={(fmt) => {
                            setImages(prev => prev.map(p => p.id === item.id ? { ...p, targetFormat: fmt, status: 'idle' } : p));
                          }}
                          options={SUPPORTED_FORMATS.map(f => ({ value: f.value, label: f.label }))}
                        />
                      </div>
                    </div>

                    {/* Result Stats Badge */}
                    {item.status === 'done' && item.convertedSize && (
                      <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE] text-xs font-mono">
                        <span className="font-bold text-[#171A24]">{formatBytes(item.convertedSize)}</span>
                        {percentDiff !== null && (
                          <span className={`text-[10.5px] font-bold ${isSaved ? 'text-[#0F9F6E]' : 'text-[#8C95A6]'}`}>
                            ({isSaved ? `-${percentDiff}%` : `+${percentDiff}%`})
                          </span>
                        )}
                      </div>
                    )}

                    {item.status === 'converting' && (
                      <span className="text-xs font-mono text-[#D97706] flex items-center gap-1">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Converting...
                      </span>
                    )}

                    {item.status === 'error' && (
                      <span className="text-xs font-mono text-[#EF5B5B] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Error
                      </span>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end md:self-auto">
                    {item.status !== 'done' ? (
                      <button
                        type="button"
                        onClick={() => convertSingle(item.id)}
                        disabled={item.status === 'converting'}
                        className="px-3.5 py-2 soft-pill-primary text-xs font-mono font-bold uppercase rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${item.status === 'converting' ? 'animate-spin' : ''}`} />
                        <span>Convert</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => downloadSingle(item)}
                        className="px-3.5 py-2 bg-[#10B981] hover:bg-[#0F9F6E] text-white text-xs font-mono font-bold uppercase rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeImage(item.id)}
                      className="p-2 text-[#8C95A6] hover:text-[#EF5B5B] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Feature & Format Spec Guide */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 text-left">
        <div className="p-5 soft-card-elevated space-y-2">
          <span className="px-2.5 py-0.5 bg-[#EEEBFF] text-[#5146D6] text-[10px] font-mono uppercase font-bold rounded-lg">
            WebP Format
          </span>
          <h4 className="font-bold text-sm text-[#171A24]">Smaller Web Photos</h4>
          <p className="text-xs text-[#5B6475] leading-relaxed">
            Often smaller than JPEG while supporting transparent backgrounds. Uses lossy compression at lower quality settings.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-2">
          <span className="px-2.5 py-0.5 bg-[#E7F8F0] text-[#0F9F6E] text-[10px] font-mono uppercase font-bold rounded-lg">
            PNG Format
          </span>
          <h4 className="font-bold text-sm text-[#171A24]">Transparent Graphics</h4>
          <p className="text-xs text-[#5B6475] leading-relaxed">
            Best for logos, screenshots, and icons needing sharp edges or transparency. Does not apply lossy quality reduction.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-2">
          <span className="px-2.5 py-0.5 bg-[#E9F6FE] text-[#0284C7] text-[10px] font-mono uppercase font-bold rounded-lg">
            ICO Icon
          </span>
          <h4 className="font-bold text-sm text-[#171A24]">Browser Icon Export</h4>
          <p className="text-xs text-[#5B6475] leading-relaxed">
            Exports a square PNG-based icon file sized up to 256×256 pixels for browser tabs.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-2">
          <span className="px-2.5 py-0.5 bg-[#FFF6E5] text-[#D97706] text-[10px] font-mono uppercase font-bold rounded-lg">
            JPG Format
          </span>
          <h4 className="font-bold text-sm text-[#171A24]">Lossy Photo Standard</h4>
          <p className="text-xs text-[#5B6475] leading-relaxed">
            Widely supported for photographs. Lossy compression trims fine detail, and transparent areas turn solid white.
          </p>
        </div>
      </div>
    </div>
  );
}
