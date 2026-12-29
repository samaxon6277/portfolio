'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Upload, Download, Sliders, Check, 
  Copy, ShieldCheck, Zap, 
  RefreshCw, Layers, ArrowLeftRight, Plus, X
} from 'lucide-react';
import JSZip from 'jszip';
import CustomSelect from '../CustomSelect';
import CustomSlider from '../ui/CustomSlider';
import CustomDropzone from '../ui/CustomDropzone';
import { createSamplePngFile } from '../../utils/sampleImagePreset';

interface CompressedImageItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  originalDataUrl: string;
  compressedBlob: Blob | null;
  compressedDataUrl: string | null;
  compressedSize: number;
  compressedWidth: number;
  compressedHeight: number;
  savingsPercent: number;
  alreadyOptimized: boolean;
  isProcessing: boolean;
}

export default function PhotoCompressor() {
  const [images, setImages] = useState<CompressedImageItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // Compression Settings
  const [mode, setMode] = useState<'quality' | 'targetSize'>('quality');
  const [quality, setQuality] = useState<number>(75); // 5 to 100
  const [targetKb, setTargetKb] = useState<number>(100); // in KB
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [maxDimension, setMaxDimension] = useState<number>(0); // 0 = original, else cap width/height
  
  // View Comparison mode
  const [viewMode, setViewMode] = useState<'split' | 'sideBySide'>('split');
  const [sliderPosition, setSliderPosition] = useState<number>(50); // 0 to 100%
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [showAddDropzone, setShowAddDropzone] = useState(false);

  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingSlider = useRef<boolean>(false);

  const formatFileSize = (bytes: number): string => {
    if (bytes <= 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Helper to compress an HTMLImageElement using canvas
  const compressImage = useCallback(async (
    img: HTMLImageElement, 
    mimeType: string, 
    qFactor: number,
    maxDim: number
  ): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> => {
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (maxDim > 0 && (width > maxDim || height > maxDim)) {
      if (width > height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) throw new Error('Canvas context unavailable');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(img, 0, 0, width, height);

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Canvas toBlob failed'));
            return;
          }
          const dataUrl = URL.createObjectURL(blob);
          resolve({ blob, dataUrl, width, height });
        },
        mimeType,
        mimeType === 'image/png' ? undefined : qFactor
      );
    });
  }, []);

  // Binary search optimizer for target file size
  const compressToTargetSize = useCallback(async (
    img: HTMLImageElement,
    mimeType: string,
    targetBytes: number,
    maxDim: number
  ): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> => {
    const dim = maxDim;
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;

    let low = 0.05;
    let high = 0.98;
    let bestResult: { blob: Blob; dataUrl: string; width: number; height: number } | null = null;
    let attempts = 0;

    while (low <= high && attempts < 7) {
      attempts++;
      const mid = (low + high) / 2;
      const res = await compressImage(img, mimeType, mid, dim);

      if (res.blob.size <= targetBytes) {
        bestResult = res;
        low = mid + 0.05;
      } else {
        high = mid - 0.05;
      }
    }

    if (!bestResult || bestResult.blob.size > targetBytes) {
      let scale = 0.8;
      while (scale >= 0.25) {
        const scaledDim = Math.round(Math.max(width, height) * scale);
        const res = await compressImage(img, mimeType, 0.6, scaledDim);
        if (res.blob.size <= targetBytes || scale <= 0.3) {
          bestResult = res;
          break;
        }
        scale -= 0.15;
      }
    }

    return bestResult || (await compressImage(img, mimeType, 0.4, dim));
  }, [compressImage]);

  // Process a single item
  const processItem = useCallback(async (item: CompressedImageItem) => {
    return new Promise<CompressedImageItem>((resolve) => {
      const img = new Image();
      img.onload = async () => {
        try {
          let result;
          if (mode === 'targetSize') {
            const targetBytes = targetKb * 1024;
            result = await compressToTargetSize(img, outputFormat, targetBytes, maxDimension);
          } else {
            const q = Math.max(0.05, Math.min(1.0, quality / 100));
            result = await compressImage(img, outputFormat, q, maxDimension);
          }

          if (result.blob.size >= item.originalSize) {
            resolve({
              ...item,
              compressedBlob: item.file,
              compressedDataUrl: item.originalDataUrl,
              compressedSize: item.originalSize,
              compressedWidth: item.originalWidth,
              compressedHeight: item.originalHeight,
              savingsPercent: 0,
              alreadyOptimized: true,
              isProcessing: false,
            });
            return;
          }

          const savings = Math.max(
            1,
            Math.round(((item.originalSize - result.blob.size) / item.originalSize) * 100)
          );

          resolve({
            ...item,
            compressedBlob: result.blob,
            compressedDataUrl: result.dataUrl,
            compressedSize: result.blob.size,
            compressedWidth: result.width,
            compressedHeight: result.height,
            savingsPercent: savings,
            alreadyOptimized: false,
            isProcessing: false,
          });
        } catch (err) {
          console.error('Compression error:', err);
          resolve({ ...item, isProcessing: false });
        }
      };
      img.onerror = () => {
        resolve({ ...item, isProcessing: false });
      };
      img.src = item.originalDataUrl;
    });
  }, [mode, targetKb, quality, outputFormat, maxDimension, compressToTargetSize, compressImage]);

  // Trigger compression whenever settings change
  useEffect(() => {
    if (images.length === 0) return;

    let isMounted = true;
    const runRecompression = async () => {
      setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

      const updated = await Promise.all(
        images.map((item) => processItem(item))
      );

      if (isMounted) {
        setImages(updated);
      }
    };

    const timer = setTimeout(runRecompression, 180);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [quality, targetKb, mode, outputFormat, maxDimension]);

  // Handle file uploads
  const handleFiles = (files: File[]) => {
    if (!files || files.length === 0) return;
    setShowAddDropzone(false);

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;

      const id = `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const reader = new FileReader();

      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new Image();
        img.onload = () => {
          const item: CompressedImageItem = {
            id,
            file,
            name: file.name,
            originalSize: file.size,
            originalWidth: img.naturalWidth,
            originalHeight: img.naturalHeight,
            originalDataUrl: dataUrl,
            compressedBlob: null,
            compressedDataUrl: null,
            compressedSize: 0,
            compressedWidth: img.naturalWidth,
            compressedHeight: img.naturalHeight,
            savingsPercent: 0,
            alreadyOptimized: false,
            isProcessing: true,
          };

          setImages((prev) => {
            const next = [...prev, item];
            if (!selectedId) setSelectedId(item.id);
            return next;
          });

          processItem(item).then((processed) => {
            setImages((prev) => prev.map((p) => (p.id === processed.id ? processed : p)));
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  };

  const activeItem = images.find((i) => i.id === selectedId) || images[0] || null;

  // Single download
  const handleDownload = (item: CompressedImageItem) => {
    if (!item.compressedBlob) return;
    const ext = item.alreadyOptimized
      ? (item.name.split('.').pop() || 'jpg')
      : outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';
    const baseName = item.name.replace(/\.[^/.]+$/, '');
    const suffix = item.alreadyOptimized ? 'original' : 'compressed-samaxon';
    const filename = `${baseName}-${suffix}.${ext}`;

    const link = document.createElement('a');
    link.href = URL.createObjectURL(item.compressedBlob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download all as ZIP
  const handleDownloadAllZip = async () => {
    if (images.length === 0) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const targetExt = outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';

      images.forEach((item, index) => {
        if (item.compressedBlob) {
          const baseName = item.name.replace(/\.[^/.]+$/, '');
          const ext = item.alreadyOptimized ? (item.name.split('.').pop() || 'jpg') : targetExt;
          const suffix = item.alreadyOptimized ? 'original' : 'compressed';
          zip.file(`${index + 1}-${baseName}-${suffix}.${ext}`, item.compressedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `SamaXon-Compressed-Pack-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('ZIP error:', err);
    } finally {
      setIsZipping(false);
    }
  };

  // Copy to clipboard
  const handleCopyToClipboard = async (item: CompressedImageItem) => {
    if (!item.compressedBlob) return;
    try {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = item.compressedWidth;
        canvas.height = item.compressedHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(async (blob) => {
            if (blob && navigator.clipboard && (window as any).ClipboardItem) {
              await navigator.clipboard.write([
                new (window as any).ClipboardItem({ 'image/png': blob })
              ]);
              setCopiedNotification(true);
              setTimeout(() => setCopiedNotification(false), 2400);
            }
          }, 'image/png');
        }
      };
      img.src = item.compressedDataUrl || '';
    } catch (e) {
      console.warn('Clipboard write failed:', e);
    }
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      if (selectedId === id) {
        setSelectedId(next.length > 0 ? next[0].id : null);
      }
      return next;
    });
  };

  const handleSplitTouchMove = (clientX: number) => {
    if (!splitContainerRef.current) return;
    const rect = splitContainerRef.current.getBoundingClientRect();
    const pos = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, pos)));
  };

  return (
    <div className="space-y-8 text-left" id="photo-compressor-engine">
      {/* Upload Zone / Drop area */}
      {images.length === 0 ? (
        <div className="soft-bento-card p-6 sm:p-10 space-y-6">
          <CustomDropzone
            onFilesSelected={handleFiles}
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            label="Drop your photos here or click to browse"
            sublabel="Supports JPG, PNG, WebP, and AVIF. Max 25 MB per file (recommended under 25 MB per batch)."
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={async () => {
                const sample = await createSamplePngFile('sample-photo.png');
                handleFiles([sample]);
              }}
              className="px-4 py-2 rounded-full bg-[#F6F7FA] hover:bg-[#EEEBFF] border border-slate-200 hover:border-[#6355E8]/40 text-xs font-semibold text-[#171A24] hover:text-[#5146D6] transition-colors cursor-pointer"
            >
              Try Sample Image
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E7F8F0] border border-[#10B981]/20 text-[#0F9F6E] text-[10px] font-mono font-bold uppercase rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              Runs in Your Browser
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EEEBFF] border border-[#6355E8]/20 text-[#6355E8] text-[10px] font-mono font-bold uppercase rounded-full">
              <Zap className="w-3.5 h-3.5" />
              JPG, PNG, WebP &amp; AVIF
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E9F6FE] border border-[#38BDF8]/25 text-[#0284C7] text-[10px] font-mono font-bold uppercase rounded-full">
              <Sliders className="w-3.5 h-3.5" />
              Max Target KB Mode
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Controls & Settings Rail (lg:col-span-5) */}
          <div className="lg:col-span-5 soft-card-elevated p-6 sm:p-7 space-y-6">
            <div className="flex items-center justify-between border-b border-[#E3E7EE] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEEBFF] text-[#6355E8] flex items-center justify-center border border-[#6355E8]/15">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-[#171A24] uppercase tracking-wider">
                    Compression Parameters
                  </h4>
                  <span className="text-[10px] text-[#8C95A6] font-mono">
                    Adjust quality, target size & format
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAddDropzone(!showAddDropzone)}
                className="soft-pill-secondary px-3 py-1.5 text-[10px] font-mono font-bold uppercase rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#6355E8]" />
                Add More
              </button>
            </div>

            {showAddDropzone && (
              <div className="pt-1">
                <CustomDropzone
                  onFilesSelected={handleFiles}
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  compact
                  label="Add more photos to batch"
                  sublabel="JPG, PNG, WEBP, AVIF"
                />
              </div>
            )}

            {/* Mode Switcher: Quality vs Target KB */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] block">
                Compression Strategy
              </label>
              <div className="grid grid-cols-2 gap-1.5 bg-[#E9ECF1] p-1 border border-[#DDE2EA] rounded-2xl shadow-[inset_0_2px_4px_rgba(23,26,36,0.05)]">
                <button
                  type="button"
                  onClick={() => setMode('quality')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    mode === 'quality'
                      ? 'bg-white text-[#6355E8] shadow-[0_3px_10px_rgba(23,26,36,0.08)]'
                      : 'text-[#5B6475] hover:text-[#171A24]'
                  }`}
                >
                  Quality Factor
                </button>
                <button
                  type="button"
                  onClick={() => setMode('targetSize')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    mode === 'targetSize'
                      ? 'bg-white text-[#6355E8] shadow-[0_3px_10px_rgba(23,26,36,0.08)]'
                      : 'text-[#5B6475] hover:text-[#171A24]'
                  }`}
                >
                  Max Target KB
                </button>
              </div>
            </div>

            {/* MODE A: Quality Slider */}
            {mode === 'quality' ? (
              <div className="space-y-3 bg-[#F6F7FA] border border-[#E3E7EE] p-4 rounded-2xl">
                <CustomSlider
                  min={5}
                  max={100}
                  step={1}
                  value={quality}
                  onChange={setQuality}
                  label="Image Quality Level"
                  unit="%"
                  minLabel="5% (Max Reduction)"
                  maxLabel="100% (Max Quality)"
                />
              </div>
            ) : (
              /* MODE B: Exact Target Size in KB */
              <div className="space-y-3 bg-[#F6F7FA] border border-[#E3E7EE] p-4 rounded-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171A24]">Target Max File Size</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={targetKb}
                      onChange={(e) => setTargetKb(Math.max(1, Number(e.target.value) || 1))}
                      className="w-20 px-2.5 py-1.5 soft-input rounded-xl text-xs font-mono font-bold text-right text-[#171A24]"
                    />
                    <span className="text-xs font-mono font-bold text-[#5B6475]">KB</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#5B6475]">
                  Tries to keep your image <strong>at or under</strong> this size by reducing image quality (and resizing only if needed for JPG/WebP). PNG files cannot lower quality directly. If the result would be larger than your original, we keep the original.
                </p>

                {/* Quick Target Presets */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] font-mono text-[#8C95A6] uppercase font-bold">
                    Common Maximum Size Presets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '20 KB (Signatures)', kb: 20 },
                      { label: '50 KB (Govt Portals)', kb: 50 },
                      { label: '100 KB (Passport/Visa)', kb: 100 },
                      { label: '200 KB (UPSC/SSC)', kb: 200 },
                      { label: '500 KB (Web/Email)', kb: 500 },
                      { label: '1 MB (High-Res)', kb: 1024 },
                    ].map((p) => (
                      <button
                        key={p.kb}
                        type="button"
                        onClick={() => setTargetKb(p.kb)}
                        className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-xl border transition-all cursor-pointer ${
                          targetKb === p.kb
                            ? 'bg-[#6355E8] text-white border-[#6355E8] shadow-xs'
                            : 'bg-white border-[#E3E7EE] text-[#5B6475] hover:border-[#6355E8]/40'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Output Format Converter */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] block">
                Output Format Conversion
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'JPEG (.jpg)', mime: 'image/jpeg' },
                  { label: 'WebP (.webp)', mime: 'image/webp' },
                  { label: 'PNG (.png)', mime: 'image/png' },
                ].map((fmt) => (
                  <button
                    key={fmt.mime}
                    type="button"
                    onClick={() => setOutputFormat(fmt.mime as any)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold uppercase font-mono tracking-wider border transition-all cursor-pointer ${
                      outputFormat === fmt.mime
                        ? 'bg-[#6355E8] text-white border-[#6355E8] shadow-xs'
                        : 'bg-[#F6F7FA] text-[#5B6475] border-[#E3E7EE] hover:border-[#6355E8]/40'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
              {outputFormat === 'image/jpeg' && images.some(img => img.file.type === 'image/png' || /\.png$/i.test(img.name)) && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  JPEG does not support transparency. Any transparent areas in your PNG will become solid white.
                </p>
              )}
            </div>

            {/* Max Resolution / Dimension limiter */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase font-bold text-[#8C95A6] block">
                Max Dimension Cap (Optional)
              </label>
              <CustomSelect<number>
                value={maxDimension}
                onChange={(val) => setMaxDimension(Number(val))}
                options={[
                  { value: 0, label: 'Original Dimensions (No Rescaling)' },
                  { value: 2560, label: '2560 px (Quad HD)' },
                  { value: 1920, label: '1920 px (Full HD 1080p)' },
                  { value: 1280, label: '1280 px (HD 720p)' },
                  { value: 800, label: '800 px (Standard Web Banner)' },
                  { value: 400, label: '400 px (Avatar / Profile)' }
                ]}
              />
            </div>

            {/* Uploaded Images Thumbnail Strip */}
            <div className="space-y-2 pt-2 border-t border-[#E3E7EE]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase font-bold text-[#8C95A6]">
                  Batch Queue ({images.length} image{images.length > 1 ? 's' : ''})
                </span>
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    disabled={isZipping}
                    className="text-[10px] font-mono text-[#6355E8] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {isZipping ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                    Download All as ZIP
                  </button>
                )}
              </div>

              <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none" data-lenis-prevent>
                {images.map((img) => (
                  <div
                    key={img.id}
                    onClick={() => setSelectedId(img.id)}
                    className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      selectedId === img.id
                        ? 'border-[#6355E8] shadow-md scale-105'
                        : 'border-[#E3E7EE] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.originalDataUrl}
                      alt={img.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${img.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(img.id);
                      }}
                      className="absolute top-0.5 right-0.5 w-4 h-4 bg-[#EF5B5B] text-white rounded-full flex items-center justify-center text-[9px] hover:bg-red-600 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                    {img.savingsPercent > 0 && (
                      <span className="absolute bottom-0 inset-x-0 bg-[#171A24]/85 text-[#10B981] text-[8px] font-mono text-center font-bold">
                        -{img.savingsPercent}%
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Live Interactive Preview & Comparison (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-5">
            {activeItem && (
              <div className="soft-card-elevated p-6 sm:p-8 space-y-6">
                {/* Header Stats Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3E7EE] pb-5">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#171A24] truncate max-w-sm">
                      {activeItem.name}
                    </h3>
                    <p className="text-xs text-[#8C95A6] font-mono mt-0.5">
                      {activeItem.originalWidth} × {activeItem.originalHeight} px · {formatFileSize(activeItem.originalSize)}
                    </p>
                  </div>

                  {/* Savings Badge */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-[#8C95A6] block">
                        {activeItem.alreadyOptimized ? 'Kept Original Size' : 'Compressed Size'}
                      </span>
                      <span className="text-lg font-display font-black text-[#171A24]">
                        {formatFileSize(activeItem.compressedSize)}
                      </span>
                    </div>

                    {activeItem.alreadyOptimized ? (
                      <div className="px-3 py-1.5 bg-[#F6F7FA] border border-[#DDE2EA] text-[#5B6475] font-mono font-bold text-xs rounded-xl">
                        Already optimized
                      </div>
                    ) : (
                      <div className="px-3 py-1.5 bg-[#E7F8F0] border border-[#10B981]/25 text-[#0F9F6E] font-mono font-extrabold text-sm rounded-xl">
                        -{activeItem.savingsPercent}% SAVED
                      </div>
                    )}
                  </div>
                </div>

                {activeItem.alreadyOptimized && (
                  <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
                    This image is already smaller than re-encoding it at the current settings. We kept your original file so it does not grow larger.
                  </div>
                )}

                {/* View Mode Switcher */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 bg-[#E9ECF1] p-1 rounded-xl border border-[#DDE2EA]">
                    <button
                      type="button"
                      onClick={() => setViewMode('split')}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        viewMode === 'split'
                          ? 'bg-white text-[#6355E8] shadow-xs'
                          : 'text-[#5B6475] hover:text-[#171A24]'
                      }`}
                    >
                      Interactive Split Slider
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('sideBySide')}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        viewMode === 'sideBySide'
                          ? 'bg-white text-[#6355E8] shadow-xs'
                          : 'text-[#5B6475] hover:text-[#171A24]'
                      }`}
                    >
                      Side by Side
                    </button>
                  </div>

                  <span className="text-[10px] font-mono text-[#8C95A6] hidden sm:inline">
                    Drag slider to compare sharpness
                  </span>
                </div>

                {/* Interactive Split View / Canvas Container */}
                {viewMode === 'split' ? (
                  <div
                    ref={splitContainerRef}
                    onMouseDown={() => { isDraggingSlider.current = true; }}
                    onMouseUp={() => { isDraggingSlider.current = false; }}
                    onMouseLeave={() => { isDraggingSlider.current = false; }}
                    onMouseMove={(e) => {
                      if (isDraggingSlider.current) handleSplitTouchMove(e.clientX);
                    }}
                    onTouchMove={(e) => {
                      if (e.touches.length > 0) handleSplitTouchMove(e.touches[0].clientX);
                    }}
                    className="relative w-full h-[360px] sm:h-[440px] bg-[#E9ECF1] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-[#DDE2EA] shadow-[inset_0_2px_6px_rgba(23,26,36,0.06)]"
                  >
                    {/* Background: Compressed Image (Right Side) */}
                    <img
                      src={activeItem.compressedDataUrl || activeItem.originalDataUrl}
                      alt="Compressed Preview"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    />
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-[#6355E8] text-[9px] font-mono uppercase font-bold rounded-lg border border-[#E3E7EE] shadow-xs">
                      Compressed ({formatFileSize(activeItem.compressedSize)})
                    </div>

                    {/* Foreground: Original Image clipped to sliderPosition (Left Side) */}
                    <div
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      style={{ width: `${sliderPosition}%` }}
                    >
                      <img
                        src={activeItem.originalDataUrl}
                        alt="Original Preview"
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                        style={{
                          width: splitContainerRef.current?.clientWidth || '100%',
                          maxWidth: 'none',
                        }}
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-[#171A24] text-[9px] font-mono uppercase font-bold rounded-lg border border-[#E3E7EE] shadow-xs">
                        Original ({formatFileSize(activeItem.originalSize)})
                      </div>
                    </div>

                    {/* Divider Line & Handle */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[#6355E8] shadow-[0_0_12px_rgba(99,85,232,0.5)] pointer-events-none"
                      style={{ left: `${sliderPosition}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#6355E8] flex items-center justify-center text-[#6355E8] shadow-lg">
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Side by Side View */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                        <span className="text-[#8C95A6] uppercase">Original</span>
                        <span className="text-[#171A24]">{formatFileSize(activeItem.originalSize)}</span>
                      </div>
                      <div className="w-full h-64 bg-[#E9ECF1] rounded-2xl overflow-hidden border border-[#DDE2EA] flex items-center justify-center p-2">
                        <img
                          src={activeItem.originalDataUrl}
                          alt="Original"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                        <span className="text-[#6355E8] uppercase">Compressed</span>
                        <span className="text-[#171A24]">{formatFileSize(activeItem.compressedSize)}</span>
                      </div>
                      <div className="w-full h-64 bg-[#E9ECF1] rounded-2xl overflow-hidden border border-[#DDE2EA] flex items-center justify-center p-2">
                        <img
                          src={activeItem.compressedDataUrl || activeItem.originalDataUrl}
                          alt="Compressed"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(activeItem)}
                    className="w-full sm:flex-1 py-4 soft-pill-primary font-bold uppercase tracking-widest text-xs rounded-2xl flex items-center justify-center gap-2 cursor-pointer font-display"
                  >
                    <Download className="w-4 h-4" />
                    {activeItem.alreadyOptimized
                      ? `Download Original (${formatFileSize(activeItem.originalSize)})`
                      : `Download Compressed (${formatFileSize(activeItem.compressedSize)})`}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyToClipboard(activeItem)}
                    className="w-full sm:w-auto px-5 py-4 soft-pill-secondary rounded-2xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedNotification ? (
                      <>
                        <Check className="w-4 h-4 text-[#10B981]" />
                        <span className="text-[#0F9F6E]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#5B6475]" />
                        <span>Copy Image</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Feature Highlights Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E3E7EE] text-left">
        <div className="p-5 soft-card-elevated space-y-1.5">
          <div className="flex items-center gap-2 text-[#171A24] font-display font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            Runs in Your Browser
          </div>
          <p className="text-[11px] text-[#5B6475] leading-relaxed">
            Your photos stay on your device while compressing. Saving a transparent PNG as JPEG fills transparent areas with white.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-1.5">
          <div className="flex items-center gap-2 text-[#171A24] font-display font-bold text-xs">
            <Zap className="w-4 h-4 text-[#6355E8]" />
            Maximum Target KB Mode
          </div>
          <p className="text-[11px] text-[#5B6475] leading-relaxed">
            Need a photo under 50 KB or 100 KB for a web form? Lowering quality reduces file size (some sharpness may be lost at very small limits).
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-1.5">
          <div className="flex items-center gap-2 text-[#171A24] font-display font-bold text-xs">
            <Layers className="w-4 h-4 text-[#0284C7]" />
            Download as ZIP
          </div>
          <p className="text-[11px] text-[#5B6475] leading-relaxed">
            Compress multiple photos together (max 25 MB per file, recommended under 25 MB per batch) and save them in one ZIP file.
          </p>
        </div>
      </div>
    </div>
  );
}
