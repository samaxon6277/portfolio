'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Wand2, Download, Eye, Sparkles, Eraser, Paintbrush, 
  ShieldCheck, CheckCircle2, Sliders,
  Palette, RefreshCw, ArrowLeftRight
} from 'lucide-react';
import SleekLuxurySlider from './SleekLuxurySlider';
import CustomDropzone from '../ui/CustomDropzone';
import { useCustomUi } from '../../context/CustomUiContext';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

export default function AiBackgroundRemover() {
  const { showAlert } = useCustomUi();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [, setIsProcessing] = useState<boolean>(false);
  const [processStatus, setProcessStatus] = useState<string>('');
  const [statusTone, setStatusTone] = useState<'info' | 'success' | 'warning' | 'error'>('info');

  // Segmentation & Algorithm Settings
  const [sensitivity, setSensitivity] = useState<number>(32);
  const [featherRadius] = useState<number>(2);

  // Interactive Brush Tools
  const [activeTool, setActiveTool] = useState<'none' | 'erase' | 'restore'>('none');
  const [brushSize, setBrushSize] = useState<number>(24);
  const [isBrushing, setIsBrushing] = useState<boolean>(false);

  // Background Replacement Studio
  const [bgType, setBgType] = useState<'transparent' | 'color' | 'gradient' | 'custom'>('transparent');
  const [selectedColor, setSelectedColor] = useState<string>('#FFFFFF');
  const [selectedGradient, setSelectedGradient] = useState<string>('linear-gradient(135deg, #171A24 0%, #2E3446 100%)');

  // Split view slider (0 to 100%)
  const [splitPos, setSplitPos] = useState<number>(50);
  const [isDraggingSplit] = useState<boolean>(false);

  // Canvases
  const hiddenOriginalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hiddenMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Image Dimensions
  const [imgDimensions, setImgDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Load Image
  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showAlert({
        title: 'Unsupported File Format',
        message: 'Please upload a valid image file (PNG, JPG, or WEBP).'
      });
      return;
    }

    const url = URL.createObjectURL(file);
    setImageFile(file);
    setOriginalImageUrl(url);
    setProcessedImageUrl(null);
    setBgType('transparent');

    const img = new Image();
    img.onload = () => {
      setImgDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      runServerRemoval(file);
    };
    img.src = url;
  };

  const runServerRemoval = async (fileToProcess: File) => {
    setIsProcessing(true);
    setStatusTone('info');
    setProcessStatus('Removing background securely...');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the selected image file.'));
        reader.readAsDataURL(fileToProcess);
      });

      const res = await fetch('/api/tools/process-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolId: 'bg-remover', imageDataUrl: dataUrl }),
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'Background removal is currently unavailable. Please try again shortly.'
      );
      if (!parsed.ok || !parsed.data?.success || !parsed.data?.dataUrl) {
        setProcessedImageUrl(null);
        setStatusTone('error');
        setProcessStatus(parsed.error || 'Background removal is currently unavailable. Please try again shortly.');
        return;
      }

      const outImg = new Image();
      outImg.onload = () => {
        const c = document.createElement('canvas');
        c.width = outImg.naturalWidth;
        c.height = outImg.naturalHeight;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(outImg, 0, 0);
          hiddenOriginalCanvasRef.current = c;
          const m = document.createElement('canvas');
          m.width = outImg.naturalWidth;
          m.height = outImg.naturalHeight;
          const mCtx = m.getContext('2d');
          if (mCtx) {
            mCtx.fillStyle = '#FFFFFF';
            mCtx.fillRect(0, 0, m.width, m.height);
            hiddenMaskCanvasRef.current = m;
          }
        }
        setProcessedImageUrl(parsed.data.dataUrl);
        setStatusTone('success');
        setProcessStatus('Background removed. Download your transparent PNG or fine-tune edges with the brush.');
      };
      outImg.onerror = () => {
        setProcessedImageUrl(parsed.data.dataUrl);
        setStatusTone('success');
        setProcessStatus('Background removed. Download your transparent PNG.');
      };
      outImg.src = parsed.data.dataUrl;
    } catch (err) {
      setProcessedImageUrl(null);
      setStatusTone('error');
      setProcessStatus(toFriendlyErrorMessage(err, 'Could not remove the background right now. Please try again.'));
    } finally {
      setIsProcessing(false);
    }
  };

  // Optional local touch-up fallback helper retained for manual sensitivity slider adjustments
  const executeSegmentation = (
    img: HTMLImageElement, 
    sensThreshold: number,
    feather: number
  ) => {
    setIsProcessing(true);
    setStatusTone('info');
    setProcessStatus('Refining subject boundaries...');

    setTimeout(() => {
      try {
        const width = img.naturalWidth;
        const height = img.naturalHeight;

        const origCanvas = document.createElement('canvas');
        origCanvas.width = width;
        origCanvas.height = height;
        const origCtx = origCanvas.getContext('2d', { willReadFrequently: true });
        if (!origCtx) {
          setStatusTone('error');
          setProcessStatus('Could not start image processing in this browser.');
          return;
        }
        origCtx.drawImage(img, 0, 0);
        hiddenOriginalCanvasRef.current = origCanvas;

        const origData = origCtx.getImageData(0, 0, width, height);
        const pixels = origData.data;
        const totalPixels = width * height;

        // Track already-transparent pixels so we report what WE actually changed
        let alreadyTransparent = 0;
        for (let p = 0; p < totalPixels; p++) {
          if (pixels[p * 4 + 3] < 20) alreadyTransparent++;
        }

        const bgSamples: Array<{ r: number; g: number; b: number; weight: number }> = [];
        const addSample = (x: number, y: number) => {
          const cx = Math.max(0, Math.min(width - 1, x));
          const cy = Math.max(0, Math.min(height - 1, y));
          const idx = (cy * width + cx) * 4;
          const a = pixels[idx + 3];
          if (a < 20) return;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];
          const match = bgSamples.find(
            s => Math.abs(s.r - r) < 12 && Math.abs(s.g - g) < 12 && Math.abs(s.b - b) < 12
          );
          if (match) {
            match.weight += 1;
          } else if (bgSamples.length < 48) {
            bgSamples.push({ r, g, b, weight: 1 });
          }
        };

        // Dense edge + corner ring sampling (robust against noisy/gradient studio backdrops)
        const patch = Math.max(1, Math.min(6, Math.floor(Math.min(width, height) / 40)));
        for (let dx = 0; dx <= patch; dx++) {
          for (let dy = 0; dy <= patch; dy++) {
            addSample(dx, dy);
            addSample(width - 1 - dx, dy);
            addSample(dx, height - 1 - dy);
            addSample(width - 1 - dx, height - 1 - dy);
          }
        }
        const edgeSamplesX = Math.max(1, Math.floor(width / 32));
        for (let x = 0; x < width; x += edgeSamplesX) {
          addSample(x, 0);
          addSample(x, Math.min(2, height - 1));
          addSample(x, height - 1);
          addSample(x, Math.max(0, height - 3));
        }
        const edgeSamplesY = Math.max(1, Math.floor(height / 32));
        for (let y = 0; y < height; y += edgeSamplesY) {
          addSample(0, y);
          addSample(Math.min(2, width - 1), y);
          addSample(width - 1, y);
          addSample(Math.max(0, width - 3), y);
        }

        // Dominant background colors (keep strongest clusters so foreground touching edge doesn't pollute everything)
        bgSamples.sort((a, b) => b.weight - a.weight);
        const activeSamples = bgSamples.slice(0, 18);

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = width;
        maskCanvas.height = height;
        const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
        if (!maskCtx) {
          setStatusTone('error');
          setProcessStatus('Could not create the cutout mask in this browser.');
          return;
        }

        const maskData = maskCtx.createImageData(width, height);
        const maskPixels = maskData.data;
        for (let i = 0; i < maskPixels.length; i += 4) {
          maskPixels[i] = 255;
          maskPixels[i + 1] = 255;
          maskPixels[i + 2] = 255;
          maskPixels[i + 3] = 255;
        }

        const isBg = new Uint8Array(totalPixels);
        const queue = new Int32Array(totalPixels);
        let qHead = 0;
        let qTail = 0;

        // Perceptual weighted Euclidean distance threshold (more responsive than raw RGB)
        const maxDist = Math.max(22, Math.min(115, sensThreshold * 1.45));
        const maxDistSq = maxDist * maxDist;

        const isBgColor = (pxIdx: number): boolean => {
          const pa = pixels[pxIdx + 3];
          if (pa < 20) return true;
          const pr = pixels[pxIdx];
          const pg = pixels[pxIdx + 1];
          const pb = pixels[pxIdx + 2];

          for (let s = 0; s < activeSamples.length; s++) {
            const dr = pr - activeSamples[s].r;
            const dg = pg - activeSamples[s].g;
            const db = pb - activeSamples[s].b;
            const distSq = (2 * dr * dr + 4 * dg * dg + 3 * db * db) / 3;
            if (distSq <= maxDistSq) {
              return true;
            }
          }
          return false;
        };

        // Seed BFS flood-fill from all 4 borders
        for (let x = 0; x < width; x++) {
          const topIdx = x;
          if (isBgColor(topIdx * 4)) {
            isBg[topIdx] = 1;
            queue[qTail++] = topIdx;
          }
          const botIdx = (height - 1) * width + x;
          if (!isBg[botIdx] && isBgColor(botIdx * 4)) {
            isBg[botIdx] = 1;
            queue[qTail++] = botIdx;
          }
        }
        for (let y = 1; y < height - 1; y++) {
          const leftIdx = y * width;
          if (!isBg[leftIdx] && isBgColor(leftIdx * 4)) {
            isBg[leftIdx] = 1;
            queue[qTail++] = leftIdx;
          }
          const rightIdx = y * width + (width - 1);
          if (!isBg[rightIdx] && isBgColor(rightIdx * 4)) {
            isBg[rightIdx] = 1;
            queue[qTail++] = rightIdx;
          }
        }

        // Also seed enclosed uniform pockets matching the #1 dominant border color tightly
        if (activeSamples.length > 0) {
          const dom = activeSamples[0];
          const tightSq = Math.max(12, sensThreshold * 0.65) ** 2;
          const step = Math.max(4, Math.floor(Math.min(width, height) / 48));
          for (let y = step; y < height - step; y += step) {
            for (let x = step; x < width - step; x += step) {
              const p = y * width + x;
              if (isBg[p]) continue;
              const idx = p * 4;
              if (pixels[idx + 3] < 20) continue;
              const dr = pixels[idx] - dom.r;
              const dg = pixels[idx + 1] - dom.g;
              const db = pixels[idx + 2] - dom.b;
              // Only seed if close to dominant color AND matches at least 1 neighbor (avoids tiny subject specks)
              if ((2 * dr * dr + 4 * dg * dg + 3 * db * db) / 3 <= tightSq) {
                const nIdx = (p + 1) * 4;
                const ndr = pixels[nIdx] - dom.r;
                const ndg = pixels[nIdx + 1] - dom.g;
                const ndb = pixels[nIdx + 2] - dom.b;
                if ((2 * ndr * ndr + 4 * ndg * ndg + 3 * ndb * ndb) / 3 <= tightSq && dom.weight >= 4) {
                  // Leave interior pockets conservative unless clearly identical to border backdrop
                  const exactMatch = Math.abs(dr) < 8 && Math.abs(dg) < 8 && Math.abs(db) < 8;
                  if (exactMatch) {
                    isBg[p] = 1;
                    queue[qTail++] = p;
                  }
                }
              }
            }
          }
        }

        while (qHead < qTail) {
          const curr = queue[qHead++];
          const cx = curr % width;
          const cy = Math.floor(curr / width);

          if (cx > 0) {
            const n = curr - 1;
            if (!isBg[n] && isBgColor(n * 4)) {
              isBg[n] = 1;
              queue[qTail++] = n;
            }
          }
          if (cx < width - 1) {
            const n = curr + 1;
            if (!isBg[n] && isBgColor(n * 4)) {
              isBg[n] = 1;
              queue[qTail++] = n;
            }
          }
          if (cy > 0) {
            const n = curr - width;
            if (!isBg[n] && isBgColor(n * 4)) {
              isBg[n] = 1;
              queue[qTail++] = n;
            }
          }
          if (cy < height - 1) {
            const n = curr + width;
            if (!isBg[n] && isBgColor(n * 4)) {
              isBg[n] = 1;
              queue[qTail++] = n;
            }
          }
        }

        let removedCount = 0;
        for (let p = 0; p < totalPixels; p++) {
          if (isBg[p] === 1) {
            const b = p * 4;
            if (pixels[b + 3] >= 20) removedCount++;
            maskPixels[b] = 0;
            maskPixels[b + 1] = 0;
            maskPixels[b + 2] = 0;
            maskPixels[b + 3] = 0;
          }
        }

        if (feather > 0 && removedCount > 0) {
          for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
              const p = y * width + x;
              if (isBg[p] === 0) {
                if (
                  isBg[p - 1] === 1 ||
                  isBg[p + 1] === 1 ||
                  isBg[p - width] === 1 ||
                  isBg[p + width] === 1
                ) {
                  maskPixels[p * 4 + 3] = 155;
                }
              }
            }
          }
        }

        maskCtx.putImageData(maskData, 0, 0);
        hiddenMaskCanvasRef.current = maskCanvas;

        renderComposite();

        const opaquePixels = Math.max(1, totalPixels - alreadyTransparent);
        const removedPercent = (removedCount / opaquePixels) * 100;

        if (removedPercent < 1) {
          setStatusTone('warning');
          setProcessStatus(
            'Could not automatically separate the background from this image. Try raising Tolerance or use the Erase BG brush manually.'
          );
        } else if (removedPercent > 97) {
          setStatusTone('warning');
          setProcessStatus(
            `Almost the entire image (${Math.round(removedPercent)}%) was removed. Lower Tolerance to protect your subject.`
          );
        } else {
          setStatusTone('success');
          setProcessStatus(`Background removed (${Math.round(removedPercent)}% of image cleared). Use the brushes to fine-tune edges if needed.`);
        }
      } catch (err) {
        console.error('Segmentation error:', err);
        setStatusTone('error');
        setProcessStatus('Could not process this image. Please try another PNG, JPG, or WEBP file.');
      } finally {
        setIsProcessing(false);
      }
    }, 60);
  };

  // Render composite image with background replacement
  const renderComposite = useCallback(() => {
    if (!hiddenOriginalCanvasRef.current || !hiddenMaskCanvasRef.current) return;

    const origCanvas = hiddenOriginalCanvasRef.current;
    const maskCanvas = hiddenMaskCanvasRef.current;
    const width = origCanvas.width;
    const height = origCanvas.height;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = width;
    outCanvas.height = height;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    if (bgType === 'color') {
      ctx.fillStyle = selectedColor;
      ctx.fillRect(0, 0, width, height);
    } else if (bgType === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      if (selectedGradient.includes('#171A24')) {
        grad.addColorStop(0, '#171A24');
        grad.addColorStop(1, '#2E3446');
      } else if (selectedGradient.includes('#EEEBFF')) {
        grad.addColorStop(0, '#EEEBFF');
        grad.addColorStop(1, '#D8D2FF');
      } else {
        grad.addColorStop(0, '#1E293B');
        grad.addColorStop(1, '#0F172A');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    tempCtx.drawImage(origCanvas, 0, 0);
    tempCtx.globalCompositeOperation = 'destination-in';
    tempCtx.drawImage(maskCanvas, 0, 0);

    ctx.drawImage(tempCanvas, 0, 0);

    setProcessedImageUrl(outCanvas.toDataURL('image/png'));
  }, [bgType, selectedColor, selectedGradient]);

  useEffect(() => {
    if (hiddenOriginalCanvasRef.current && hiddenMaskCanvasRef.current) {
      renderComposite();
    }
  }, [bgType, selectedColor, selectedGradient, renderComposite]);

  const handleBrushStroke = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>
  ) => {
    if (!isBrushing || activeTool === 'none' || !hiddenMaskCanvasRef.current) return;

    const maskCanvas = hiddenMaskCanvasRef.current;
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const scaleX = maskCanvas.width / rect.width;
    const scaleY = maskCanvas.height / rect.height;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, (brushSize / 2) * scaleX, 0, Math.PI * 2);

    if (activeTool === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill();
    } else if (activeTool === 'restore') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    ctx.restore();

    renderComposite();
  };

  const handleSensitivityCommit = (newSens: number) => {
    setSensitivity(newSens);
    if (originalImageUrl) {
      const img = new Image();
      img.onload = () => executeSegmentation(img, newSens, featherRadius);
      img.src = originalImageUrl;
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-left" id="ai-background-remover-tool">
      {/* Header Banner */}
      <div className="soft-card-elevated p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEEBFF] text-[#5146D6] text-[10px] font-mono uppercase font-bold border border-[#5146D6]/15">
              <Sparkles className="w-3 h-3" />
              Image Cutout Tool
            </span>
            <span className="text-xs font-mono text-[#8C95A6]">
              Transparent PNG Output · Images are not saved after processing
            </span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171A24]">
            Background Remover
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6475]">
            Remove image backgrounds using the connected processing service and download a transparent PNG.
          </p>
        </div>

        {processedImageUrl && (
          <button
            type="button"
            onClick={() => {
              const link = document.createElement('a');
              link.href = processedImageUrl;
              link.download = (imageFile?.name.replace(/\.[^/.]+$/, '') || 'cutout') + '-transparent.png';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="px-5 py-3.5 rounded-2xl soft-pill-primary font-mono text-xs uppercase font-bold tracking-wider flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download High-Res PNG</span>
          </button>
        )}
      </div>

      {!originalImageUrl ? (
        /* Upload Box */
        <div className="soft-bento-card p-8 sm:p-12 space-y-6">
          <CustomDropzone
            onFilesSelected={(files) => {
              if (files[0]) handleImageUpload(files[0]);
            }}
            accept="image/png,image/jpeg,image/webp"
            label="Select Portrait, Product, or Graphic"
            sublabel="Supports PNG, JPG, and WebP photos up to 8 MB. Processed via the connected service and not stored afterward."
          />

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-[#5B6475]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              Not Stored After Processing
            </span>
            <span>·</span>
            <span>Manual Brush Touch-Up</span>
            <span>·</span>
            <span>Transparent PNG Export</span>
          </div>
        </div>
      ) : (
        /* Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Controls & Background Replacement Studio */}
          <div className="lg:col-span-4 space-y-6">
            {/* Segmentation Precision Controls */}
            <div className="soft-card-elevated p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E3E7EE] pb-3">
                <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#5146D6]" />
                  <span>Detection Sensitivity</span>
                </h4>
                <button
                  type="button"
                  onClick={() => handleSensitivityCommit(32)}
                  className="text-[10px] font-mono text-[#8C95A6] hover:text-[#5146D6] flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <SleekLuxurySlider
                label="Chroma Key Tolerance"
                value={sensitivity}
                min={15}
                max={75}
                onChange={handleSensitivityCommit}
                unit="%"
              />

              <div className="p-3 bg-[#F6F7FA] rounded-2xl border border-[#E3E7EE] text-[11px] font-mono text-[#5B6475] flex items-start gap-2">
                <Wand2 className="w-4 h-4 text-[#5146D6] shrink-0 mt-0.5" />
                <span>Tip: Increase tolerance for busy backgrounds, or decrease to preserve delicate edges.</span>
              </div>
            </div>

            {/* Interactive Touch-Up Brushes */}
            <div className="soft-card-elevated p-6 space-y-4">
              <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                <Paintbrush className="w-4 h-4 text-[#5146D6]" />
                <span>Manual Edge Refinement</span>
              </h4>

              <div className="grid grid-cols-3 gap-2 text-xs font-mono uppercase font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTool('none')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    activeTool === 'none' ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-xs' : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="text-[10px]">View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool('erase')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    activeTool === 'erase' ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-xs' : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475]'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span className="text-[10px]">Erase BG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool('restore')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    activeTool === 'restore' ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-xs' : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475]'
                  }`}
                >
                  <Paintbrush className="w-3.5 h-3.5" />
                  <span className="text-[10px]">Restore</span>
                </button>
              </div>

              {activeTool !== 'none' && (
                <div className="pt-2">
                  <SleekLuxurySlider
                    label="Brush Diameter"
                    value={brushSize}
                    min={6}
                    max={60}
                    onChange={setBrushSize}
                    unit="px"
                  />
                  <p className="text-[10px] font-mono text-[#8C95A6] mt-1">
                    Click & paint on the preview canvas to touch up edges.
                  </p>
                </div>
              )}
            </div>

            {/* Background Replacement Studio */}
            <div className="soft-card-elevated p-6 space-y-4">
              <h4 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#5146D6]" />
                <span>Replace Backdrop</span>
              </h4>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#E9ECF1] rounded-2xl text-[10px] font-mono uppercase font-bold border border-[#DDE2EA]">
                <button
                  type="button"
                  onClick={() => setBgType('transparent')}
                  className={`py-1.5 rounded-xl cursor-pointer transition-all ${
                    bgType === 'transparent' ? 'bg-white text-[#5146D6] shadow-xs' : 'text-[#5B6475]'
                  }`}
                >
                  Alpha
                </button>
                <button
                  type="button"
                  onClick={() => setBgType('color')}
                  className={`py-1.5 rounded-xl cursor-pointer transition-all ${
                    bgType === 'color' ? 'bg-white text-[#5146D6] shadow-xs' : 'text-[#5B6475]'
                  }`}
                >
                  Solid Color
                </button>
                <button
                  type="button"
                  onClick={() => setBgType('gradient')}
                  className={`py-1.5 rounded-xl cursor-pointer transition-all ${
                    bgType === 'gradient' ? 'bg-white text-[#5146D6] shadow-xs' : 'text-[#5B6475]'
                  }`}
                >
                  Studio Lux
                </button>
              </div>

              {/* Color Presets */}
              {bgType === 'color' && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {[
                    { color: '#FFFFFF', name: 'White' },
                    { color: '#171A24', name: 'Ink' },
                    { color: '#5146D6', name: 'Indigo' },
                    { color: '#EEF0F4', name: 'Mist' },
                    { color: '#0F172A', name: 'Navy' },
                    { color: '#E2E8F0', name: 'Slate' }
                  ].map(c => (
                    <button
                      key={c.color}
                      type="button"
                      aria-label={c.name}
                      onClick={() => setSelectedColor(c.color)}
                      className={`w-8 h-8 rounded-full border border-[#DDE2EA] cursor-pointer transition-transform ${
                        selectedColor === c.color ? 'scale-110 ring-2 ring-[#5146D6]' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.color }}
                    />
                  ))}
                </div>
              )}

              {/* Gradient Presets */}
              {bgType === 'gradient' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { label: 'Studio Slate', grad: 'linear-gradient(135deg, #171A24 0%, #2E3446 100%)' },
                    { label: 'Indigo Glow', grad: 'linear-gradient(135deg, #EEEBFF 0%, #D8D2FF 100%)' },
                    { label: 'Executive Midnight', grad: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' },
                    { label: 'Minimal Studio Grey', grad: 'linear-gradient(135deg, #F1F5F9 0%, #CBD5E1 100%)' }
                  ].map(g => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => setSelectedGradient(g.grad)}
                      className={`p-2.5 rounded-xl border text-[10px] font-mono font-bold cursor-pointer text-left transition-all ${
                        selectedGradient === g.grad ? 'ring-2 ring-[#5146D6] border-[#5146D6]' : 'border-[#E3E7EE]'
                      }`}
                      style={{ background: g.grad }}
                    >
                      <span className="bg-black/60 text-white px-1.5 py-0.5 rounded text-[9px]">
                        {g.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Change Image Button */}
            <button
              type="button"
              onClick={() => {
                setImageFile(null);
                setOriginalImageUrl(null);
                setProcessedImageUrl(null);
              }}
              className="w-full py-3 rounded-2xl soft-pill-secondary text-xs font-mono font-bold cursor-pointer"
            >
              Upload Different Image
            </button>
          </div>

          {/* Right: Interactive Canvas & Comparison Viewport */}
          <div className="lg:col-span-8 soft-card-elevated p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#5146D6]" />
                <h4 className="font-display font-bold text-base text-[#171A24]">
                  Live Cutout Viewport
                </h4>
              </div>
              <div className="text-xs font-mono text-[#8C95A6]">
                {imgDimensions.width} × {imgDimensions.height} px
              </div>
            </div>

            {/* Split Comparison Frame or Direct Canvas */}
            <div 
              className={`relative w-full rounded-2xl overflow-hidden border border-[#DDE2EA] select-none shadow-[inset_0_2px_6px_rgba(23,26,36,0.06)] ${
                activeTool !== 'none' ? 'cursor-crosshair' : 'cursor-ew-resize'
              }`}
              style={{
                backgroundImage: bgType === 'transparent'
                  ? 'radial-gradient(#d8dee8 15%, transparent 15%), radial-gradient(#d8dee8 15%, transparent 15%)'
                  : 'none',
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 8px 8px',
                backgroundColor: bgType === 'transparent' ? '#F6F7FA' : 'transparent'
              }}
              onMouseDown={() => {
                if (activeTool !== 'none') setIsBrushing(true);
              }}
              onMouseMove={(e) => {
                if (activeTool !== 'none') {
                  handleBrushStroke(e);
                }
              }}
              onMouseUp={() => setIsBrushing(false)}
              onMouseLeave={() => setIsBrushing(false)}
              onTouchStart={() => {
                if (activeTool !== 'none') setIsBrushing(true);
              }}
              onTouchMove={(e) => {
                if (activeTool !== 'none') {
                  handleBrushStroke(e);
                }
              }}
              onTouchEnd={() => setIsBrushing(false)}
            >
              {activeTool === 'none' && originalImageUrl && processedImageUrl ? (
                <div 
                  className="relative w-full aspect-[4/3] max-h-[520px] flex items-center justify-center overflow-hidden"
                  onMouseMove={(e) => {
                    if (isDraggingSplit || e.buttons === 1) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
                      setSplitPos(Math.round((x / rect.width) * 100));
                    }
                  }}
                  onTouchMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const touch = e.touches[0];
                    const x = Math.max(0, Math.min(rect.width, touch.clientX - rect.left));
                    setSplitPos(Math.round((x / rect.width) * 100));
                  }}
                >
                  {/* Bottom Layer: Original Image */}
                  <img
                    src={originalImageUrl}
                    alt="Original"
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />

                  {/* Top Layer: Cutout Image (Clipped by splitPos) */}
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  >
                    <img
                      src={processedImageUrl}
                      alt="Processed Cutout"
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  </div>

                  {/* Divider Line */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#5146D6] shadow-lg pointer-events-none z-20"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#5146D6] text-[#5146D6] flex items-center justify-center shadow-lg">
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-[#171A24] border border-[#E3E7EE] rounded-lg text-[10px] font-mono uppercase font-bold z-10 pointer-events-none shadow-xs">
                    Original
                  </div>
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-[#5146D6] border border-[#E3E7EE] rounded-lg text-[10px] font-mono uppercase font-bold z-10 pointer-events-none shadow-xs">
                    Isolated Cutout
                  </div>
                </div>
              ) : (
                <div className="relative w-full aspect-[4/3] max-h-[520px] flex items-center justify-center p-2">
                  <img
                    src={processedImageUrl || originalImageUrl || ''}
                    alt="Active Cutout Canvas"
                    className="max-w-full max-h-full object-contain pointer-events-none"
                  />
                </div>
              )}
            </div>

            {/* Status Footer */}
            <div
              className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-2 text-xs font-mono ${
                statusTone === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : statusTone === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : statusTone === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#F6F7FA] border-[#E3E7EE] text-[#5B6475]'
              }`}
              role={statusTone === 'error' || statusTone === 'warning' ? 'alert' : 'status'}
            >
              <span className="flex items-center gap-1.5">
                {statusTone === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />}
                <span>{processStatus || 'Ready to export'}</span>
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
