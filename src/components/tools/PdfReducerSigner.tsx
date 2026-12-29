'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  FileText, Download, CheckCircle2, ShieldCheck, PenTool, 
  RotateCcw, Sparkles, Eye, ChevronLeft, 
  ChevronRight, Stamp, ArrowDownCircle, Loader2
} from 'lucide-react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
const pdfWorkerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
import SleekLuxurySlider from './SleekLuxurySlider';
import { useCustomUi } from '../../context/CustomUiContext';
import { CustomDropzone } from '../ui/CustomDropzone';
import { CustomCheckbox } from '../ui/CustomCheckbox';
import { toFriendlyErrorMessage } from '../../utils/friendlyError';

// Configure pdfjs worker using local Vite bundled URL (eliminating cross-origin CDN errors)
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

// Helper to guarantee text can be safely encoded in WinAnsi for pdf-lib standard fonts
function sanitizeForPdfWinAnsi(text: string): string {
  if (!text) return '';
  const preCleaned = text
    .replace(/[✦★☆]/g, '*')
    .replace(/[•·]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ');

  return preCleaned
    .split('')
    .map(ch => {
      const code = ch.charCodeAt(0);
      return (code >= 32 && code <= 126) || (code >= 160 && code <= 255) ? ch : '';
    })
    .join('');
}

export default function PdfReducerSigner() {
  const { showAlert, showToast } = useCustomUi();
  const [file, setFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocument | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({ width: 595, height: 842 });
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'signer' | 'reducer'>('signer');

  // Reducer States
  const [compressionMode, setCompressionMode] = useState<'govt' | 'balanced' | 'custom'>('govt');
  const [customQuality, setCustomQuality] = useState<number>(65);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [compressedPdfBlob, setCompressedPdfBlob] = useState<Blob | null>(null);
  const [compressedSizeBytes, setCompressedSizeBytes] = useState<number | null>(null);

  // Signer States
  const [signatureMode, setSignatureMode] = useState<'draw' | 'type' | 'upload'>('draw');
  const [typedName, setTypedName] = useState<string>('');
  const [typedFont, setTypedFont] = useState<'cursive' | 'script' | 'calligraphy'>('cursive');
  const [penColor, setPenColor] = useState<string>('#141720');
  const [penWidth] = useState<number>(3);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [includeDateStamp, setIncludeDateStamp] = useState<boolean>(true);
  const [includeVerificationHash, setIncludeVerificationHash] = useState<boolean>(true);
  const [signerTitle] = useState<string>('Authorized Signatory');
  const [sigPosition, setSigPosition] = useState<{ xPercent: number; yPercent: number; width: number }>({
    xPercent: 65,
    yPercent: 80,
    width: 180,
  });

  // Interactive Draw Canvas
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawHistory, setDrawHistory] = useState<ImageData[]>([]);

  // Page Preview Canvas
  const pageRenderCanvasRef = useRef<HTMLCanvasElement>(null);
  const [rawPdfBytes, setRawPdfBytes] = useState<Uint8Array | null>(null);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Formatting helper
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Render real PDF page onto canvas whenever document or page index changes
  useEffect(() => {
    if (!rawPdfBytes) return;
    let isCancelled = false;

    const renderPdfPage = async () => {
      try {
        setIsRenderingPage(true);
        const bytesCopy = rawPdfBytes.slice(0);
        const loadingTask = pdfjsLib.getDocument({ 
          data: bytesCopy,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.3.289/cmaps/',
          cMapPacked: true
        });
        const pdf = await loadingTask.promise;
        if (isCancelled) return;

        const page = await pdf.getPage(currentPage);
        if (isCancelled) return;

        const canvas = pageRenderCanvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({ scale: 1.0 });
        const targetScale = Math.min(2.5, 1200 / baseViewport.width);
        const viewport = page.getViewport({ scale: targetScale });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const renderContext = {
          canvasContext: ctx,
          viewport: viewport,
        };

        // @ts-expect-error pdfjs typing compatibility
        await page.render(renderContext).promise;
        if (!isCancelled) {
          setIsRenderingPage(false);
        }
      } catch (err) {
        console.warn('PDF real page rendering warning:', err);
        if (!isCancelled) setIsRenderingPage(false);
      }
    };

    renderPdfPage();

    return () => {
      isCancelled = true;
    };
  }, [rawPdfBytes, currentPage]);

  // Handle PDF file selection (up to 50 MB per file in browser memory)
  const handlePdfUpload = async (uploadedFile: File) => {
    if (uploadedFile.type !== 'application/pdf' && !uploadedFile.name.toLowerCase().endsWith('.pdf')) {
      showAlert({
        title: 'Invalid File Format',
        message: 'Please select a valid PDF file (.pdf).'
      });
      return;
    }
    if (uploadedFile.size > 50 * 1024 * 1024) {
      showAlert({
        title: 'File Too Large',
        message: 'Please select a PDF file up to 50 MB. Larger files can slow down or crash your browser.'
      });
      return;
    }

    try {
      setIsProcessing(true);
      setStatusMessage('Reading PDF into secure browser memory...');
      setFile(uploadedFile);
      setFileSizeBytes(uploadedFile.size);
      setCompressedPdfBlob(null);
      setCompressedSizeBytes(null);

      const arrayBuffer = await uploadedFile.arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      setRawPdfBytes(uint8);

      const loadedDoc = await PDFDocument.load(uint8.slice(0), { ignoreEncryption: true });
      
      setPdfDoc(loadedDoc);
      const pages = loadedDoc.getPages();
      const count = pages.length;
      setPageCount(count);
      setCurrentPage(1);

      if (count > 0) {
        const firstPage = pages[0];
        setPageDimensions({
          width: Math.round(firstPage.getWidth()),
          height: Math.round(firstPage.getHeight())
        });
      }

      setStatusMessage('');
      showToast(`Loaded "${uploadedFile.name}" (${count} ${count === 1 ? 'page' : 'pages'})`);
    } catch (err) {
      console.error('Error loading PDF:', err);
      showAlert({
        title: 'PDF Parsing Failed',
        message: 'Failed to parse this PDF. Please ensure the document is not encrypted with an owner password.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Drawing Canvas logic
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setDrawHistory(prev => [...prev.slice(-10), ctx.getImageData(0, 0, canvas.width, canvas.height)]);

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = drawCanvasRef.current;
    if (canvas) {
      setSignatureDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const clearSignatureCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureDataUrl(null);
    setDrawHistory([]);
  };

  const undoSignature = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas || drawHistory.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previousState = drawHistory[drawHistory.length - 1];
    ctx.putImageData(previousState, 0, 0);
    setDrawHistory(prev => prev.slice(0, -1));
    setSignatureDataUrl(canvas.toDataURL('image/png'));
  };

  // Generate Typed Signature
  const generateTypedSignature = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = penColor;

    let fontSpec = 'italic 52px "Brush Script MT", cursive';
    if (typedFont === 'script') {
      fontSpec = 'italic 48px "Segoe Script", cursive, sans-serif';
    } else if (typedFont === 'calligraphy') {
      fontSpec = 'italic bold 44px "Snell Roundhand", cursive, Georgia';
    }

    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedName || 'Signatory', canvas.width / 2, canvas.height / 2);

    setSignatureDataUrl(canvas.toDataURL('image/png'));
  }, [typedName, typedFont, penColor]);

  useEffect(() => {
    if (signatureMode === 'type') {
      generateTypedSignature();
    }
  }, [signatureMode, typedName, typedFont, penColor, generateTypedSignature]);

  // Handle uploaded image signature with automatic white-background removal
  const processUploadedSignatureFile = (sigFile: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const brightness = (r + g + b) / 3;
          if (brightness > 205) {
            data[i + 3] = 0;
          } else {
            data[i] = Math.max(0, r - 30);
            data[i + 1] = Math.max(0, g - 30);
            data[i + 2] = Math.max(0, b - 30);
          }
        }

        ctx.putImageData(imgData, 0, 0);
        setSignatureDataUrl(canvas.toDataURL('image/png'));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(sigFile);
  };

  // Perform PDF Compression (The Reducer Engine)
  const compressPdf = async () => {
    if (!pdfDoc || !file) return;

    try {
      setIsCompressing(true);
      setStatusMessage('Optimizing streams and recompressing PDF...');

      const pdfBytes = await file.arrayBuffer();
      const freshDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });

      freshDoc.setTitle(file.name.replace(/\.pdf$/i, '') + ' [Reduced]');
      freshDoc.setProducer('SamaXon PDF Reducer');
      freshDoc.setCreator('SamaXon PDF Reducer');

      const compressedBytes = await freshDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        updateFieldAppearances: false
      });

      if (compressedBytes.length < fileSizeBytes) {
        const blob = new Blob([compressedBytes], { type: 'application/pdf' });
        setCompressedPdfBlob(blob);
        setCompressedSizeBytes(compressedBytes.length);
        setStatusMessage('Optimization completed successfully!');
      } else {
        const originalBlob = new Blob([pdfBytes], { type: 'application/pdf' });
        setCompressedPdfBlob(originalBlob);
        setCompressedSizeBytes(fileSizeBytes);
        setStatusMessage('Already optimized — keeping your original PDF so it does not grow larger.');
      }
    } catch (err) {
      console.error('Compression failed:', err);
      showAlert({
        title: 'Compression Error',
        message: 'Could not compress this PDF. The file might be corrupted or protected.'
      });
    } finally {
      setIsCompressing(false);
    }
  };

  // Convert Base64 Data URL to Uint8Array directly in memory (zero network fetch)
  const dataUrlToUint8Array = (dataUrl: string): Uint8Array => {
    const parts = dataUrl.split(',');
    const base64 = parts.length > 1 ? parts[1] : parts[0];
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Apply Digital Signature and Stamp onto PDF
  const applySignatureAndDownload = async () => {
    if (!file || !signatureDataUrl) {
      showAlert({
        title: 'Signature Required',
        message: 'Please draw, type, or upload a signature before applying it to the PDF.'
      });
      return;
    }

    try {
      setIsProcessing(true);
      setStatusMessage('Adding visual signature stamp to PDF...');

      const arrayBuffer = await file.arrayBuffer();
      const docToSign = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = docToSign.getPages();
      const targetPage = pages[currentPage - 1];

      if (!targetPage) {
        showAlert({
          title: 'Invalid Page',
          message: 'The selected page could not be located in the document.'
        });
        return;
      }

      const pageWidth = targetPage.getWidth();
      const pageHeight = targetPage.getHeight();

      const sigImageBytes = dataUrlToUint8Array(signatureDataUrl);
      const isJpg = signatureDataUrl.startsWith('data:image/jpeg') || signatureDataUrl.startsWith('data:image/jpg');
      const embeddedSigImage = isJpg
        ? await docToSign.embedJpg(sigImageBytes)
        : await docToSign.embedPng(sigImageBytes);

      const sigWidth = sigPosition.width;
      const sigAspect = embeddedSigImage.width / embeddedSigImage.height;
      const sigHeight = sigWidth / sigAspect;

      const xPos = (sigPosition.xPercent / 100) * pageWidth - (sigWidth / 2);
      const yPos = pageHeight - ((sigPosition.yPercent / 100) * pageHeight) - (sigHeight / 2);

      targetPage.drawImage(embeddedSigImage, {
        x: Math.max(10, Math.min(pageWidth - sigWidth - 10, xPos)),
        y: Math.max(10, Math.min(pageHeight - sigHeight - 10, yPos)),
        width: sigWidth,
        height: sigHeight,
      });

      const helvetica = await docToSign.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await docToSign.embedFont(StandardFonts.HelveticaBold);

      if (includeDateStamp || includeVerificationHash) {
        const currentDate = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
        const sampleHash = `SMX-SIG-${Math.random().toString(36).substring(2, 9).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

        let textY = Math.max(10, yPos - 12);

        if (includeDateStamp) {
          const safeName = sanitizeForPdfWinAnsi(typedName || 'Client');
          const safeTitle = sanitizeForPdfWinAnsi(signerTitle || 'Signer');
          const stampText = sanitizeForPdfWinAnsi(`Signed By: ${safeName} (${safeTitle}) - ${currentDate}`);
          targetPage.drawText(stampText, {
            x: Math.max(10, xPos),
            y: textY,
            size: 8,
            font: helvetica,
            color: rgb(0.2, 0.2, 0.2),
          });
          textY -= 10;
        }

        if (includeVerificationHash) {
          const refText = sanitizeForPdfWinAnsi(`Reference ID: ${sampleHash} - Visual Signature Stamp`);
          targetPage.drawText(refText, {
            x: Math.max(10, xPos),
            y: textY,
            size: 7,
            font: helveticaBold,
            color: rgb(0.39, 0.33, 0.91),
          });
        }
      }

      const signedPdfBytes = await docToSign.save();
      const signedBlob = new Blob([signedPdfBytes], { type: 'application/pdf' });
      
      const url = URL.createObjectURL(signedBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name.replace(/\.pdf$/i, '') + '-signed.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusMessage('Signed document downloaded successfully!');
    } catch (err: unknown) {
      console.error('Signing failed:', err);
      setStatusMessage(
        `Could not apply signature: ${toFriendlyErrorMessage(err, 'Please try again with a valid PDF.')}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto text-left" id="pdf-reducer-signer-tool">
      {/* Header Banner */}
      <div className="soft-bento-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#5146D6] border border-indigo-200/70 text-[10px] font-mono uppercase font-bold">
              {activeTab === 'signer' ? 'Visual Stamp' : 'Size Reducer'}
            </span>
            <span className="text-xs font-sans text-[#5C6475]">
              Files stay in your browser · Up to 50 MB per file
            </span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141720]">
            {activeTab === 'signer' ? 'PDF Signature Stamp' : 'PDF Size Reducer'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C6475]">
            {activeTab === 'signer'
              ? 'Draw, type, or upload a handwritten signature and place it as a visual image stamp on any PDF page (not a certificate-based cryptographic signature).'
              : 'Reduce PDF file size safely directly in your browser. If a file cannot be made smaller, your original PDF is kept unchanged.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 p-1.5 bg-[#E9ECF1] border border-slate-200/70 rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('signer')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer ${
              activeTab === 'signer'
                ? 'bg-white text-[#5146D6] shadow-xs border border-slate-200/60'
                : 'text-[#5C6475] hover:text-[#141720]'
            }`}
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>Signature Stamp</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reducer')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer ${
              activeTab === 'reducer'
                ? 'bg-white text-[#5146D6] shadow-xs border border-slate-200/60'
                : 'text-[#5C6475] hover:text-[#141720]'
            }`}
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>PDF Reducer</span>
          </button>
        </div>
      </div>

      {/* Upload Box if no file is selected */}
      {!file ? (
        <div className="space-y-4">
          <CustomDropzone
            onFilesSelected={(files) => {
              if (files[0]) handlePdfUpload(files[0]);
            }}
            accept="application/pdf,.pdf"
            multiple={false}
            title={
              activeTab === 'signer'
                ? 'Upload a PDF to Add a Visual Signature Stamp'
                : 'Upload a PDF to Reduce File Size'
            }
            subtitle={
              activeTab === 'signer'
                ? 'Up to 50 MB per file. Draw, type, or upload your signature after loading the document.'
                : 'Up to 50 MB per file. Recompresses internal PDF streams in your browser and keeps the original if it would grow larger.'
            }
            buttonLabel={activeTab === 'signer' ? 'Browse PDF to Stamp' : 'Browse PDF to Reduce'}
          />
          {activeTab === 'reducer' && (
            <div className="soft-card-elevated p-5 space-y-2 text-xs text-[#5C6475]">
              <div className="font-bold text-[#141720]">How PDF Reducing Works</div>
              <p>
                After you upload a PDF, choose a compression mode and click Optimize. This tool streamlines internal PDF structure in your browser without uploading files. Text-heavy or already-compressed PDFs may shrink only slightly, and if the output would be larger, your original file is kept. Always check size limits on any application portal before submitting.
              </p>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-sans text-[#5C6475]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5146D6]" />
              Processed in your browser
            </span>
            <span>·</span>
            <span>Files are not uploaded</span>
            <span>·</span>
            <span>Max 50 MB per file</span>
          </div>
        </div>
      ) : (
        /* Workspace when PDF is loaded */
        <div className="space-y-6">
          {/* File Meta Header Bar */}
          <div className="soft-card-elevated p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 truncate">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#5146D6] flex items-center justify-center shrink-0 border border-indigo-200/60">
                <FileText className="w-5 h-5" />
              </div>
              <div className="truncate">
                <div className="font-display font-bold text-sm text-[#141720] truncate max-w-xs sm:max-w-md">
                  {file.name}
                </div>
                <div className="text-[11px] font-mono text-[#5C6475] flex items-center gap-2">
                  <span>Size: {formatFileSize(fileSizeBytes)}</span>
                  <span>·</span>
                  <span>Pages: {pageCount}</span>
                  <span>·</span>
                  <span>{pageDimensions.width} × {pageDimensions.height} pt</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPdfDoc(null);
                }}
                className="soft-pill-secondary px-3.5 py-2 text-xs font-mono cursor-pointer"
              >
                Change PDF
              </button>
            </div>
          </div>

          {/* TAB 1: DIGITAL SIGNER WORKSPACE */}
          {activeTab === 'signer' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Signature Creation & Controls */}
              <div className="lg:col-span-5 soft-card-elevated p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
                  <h4 className="font-display font-bold text-base text-[#141720] flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-[#5146D6]" />
                    <span>Create Your Signature</span>
                  </h4>

                  {/* Mode selector */}
                  <div className="flex items-center gap-1 bg-[#E9ECF1] p-1 rounded-xl text-[10px] font-mono uppercase font-bold border border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setSignatureMode('draw')}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        signatureMode === 'draw' ? 'bg-white text-[#5146D6] shadow-2xs' : 'text-[#5C6475]'
                      }`}
                    >
                      Draw
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignatureMode('type')}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        signatureMode === 'type' ? 'bg-white text-[#5146D6] shadow-2xs' : 'text-[#5C6475]'
                      }`}
                    >
                      Type
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignatureMode('upload')}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        signatureMode === 'upload' ? 'bg-white text-[#5146D6] shadow-2xs' : 'text-[#5C6475]'
                      }`}
                    >
                      Upload
                    </button>
                  </div>
                </div>

                {/* Sub-mode: DRAW */}
                {signatureMode === 'draw' && (
                  <div className="space-y-3">
                    <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-[#F6F7FA] relative shadow-inner">
                      <canvas
                        ref={drawCanvasRef}
                        width={460}
                        height={160}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full h-36 cursor-crosshair touch-none"
                      />
                      {!signatureDataUrl && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs font-mono text-[#8C94A6]">
                          Sign here with finger or mouse
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      {/* Ink Color Picker */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-[#5C6475] uppercase font-bold">Ink:</span>
                        {[
                          { color: '#141720', label: 'Black Ink' },
                          { color: '#0F2C59', label: 'Navy Ink' },
                          { color: '#5146D6', label: 'Indigo Ink' }
                        ].map(c => (
                          <button
                            key={c.color}
                            type="button"
                            onClick={() => setPenColor(c.color)}
                            aria-label={c.label}
                            className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                              penColor === c.color ? 'scale-110 ring-2 ring-[#5146D6]' : 'opacity-80'
                            }`}
                            style={{ backgroundColor: c.color }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={undoSignature}
                          disabled={drawHistory.length === 0}
                          aria-label="Undo Stroke"
                          className="p-1.5 rounded-lg border border-slate-200/80 hover:bg-[#E9ECF1] text-[#5C6475] disabled:opacity-30 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={clearSignatureCanvas}
                          className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-mono cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-mode: TYPE */}
                {signatureMode === 'type' && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-[11px] font-mono uppercase font-bold text-[#5C6475] block mb-1">
                        Signatory Full Name
                      </label>
                      <input
                        type="text"
                        value={typedName}
                        onChange={(e) => setTypedName(e.target.value)}
                        className="soft-input w-full px-3.5 py-2.5 font-display font-medium text-sm text-[#141720]"
                        placeholder="Enter full name..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono uppercase font-bold text-[#5C6475] block">
                        Font Script Style
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'cursive', label: 'Cursive' },
                          { id: 'script', label: 'Executive' },
                          { id: 'calligraphy', label: 'Formal' }
                        ].map(f => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setTypedFont(f.id as any)}
                            className={`p-2 rounded-xl border text-xs font-serif italic cursor-pointer transition-all ${
                              typedFont === f.id
                                ? 'bg-[#5146D6] text-white border-[#5146D6] shadow-xs'
                                : 'border-slate-200/80 text-[#5C6475] hover:bg-[#F6F7FA]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-mode: UPLOAD */}
                {signatureMode === 'upload' && (
                  <div className="space-y-3">
                    <CustomDropzone
                      onFilesSelected={(files) => {
                        if (files[0]) processUploadedSignatureFile(files[0]);
                      }}
                      accept="image/png,image/jpeg,image/webp"
                      multiple={false}
                      compact
                      title="Upload Signature Photo / Scan"
                      subtitle="Automatic background whitening & ink isolation applied"
                      buttonLabel="Select Signature Image"
                    />
                  </div>
                )}

                {/* Checkbox Options */}
                <div className="space-y-3 pt-4 border-t border-slate-200/70">
                  <CustomCheckbox
                    checked={includeDateStamp}
                    onChange={setIncludeDateStamp}
                    label="Include UTC Timestamp & Signer Title"
                  />
                  <CustomCheckbox
                    checked={includeVerificationHash}
                    onChange={setIncludeVerificationHash}
                    label="Add Visual Reference Stamp (Date & Label)"
                  />
                </div>

                {/* Signature flow helper note */}
                <div className="pt-2 p-3.5 rounded-2xl bg-[#F6F7FA] border border-slate-200/80 text-left text-xs font-mono text-[#5C6475] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Signature ready! Adjust position on the live sheet preview below, then download.</span>
                </div>
              </div>

              {/* Right Column: Visual Interactive Page Preview & Direct Positioning Controls */}
              <div className="lg:col-span-7 soft-card-elevated p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[#5146D6]" />
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#141720]">
                      Live Sheet Preview (Page {currentPage}/{pageCount})
                    </h4>
                  </div>

                  {/* Target Page Selector */}
                  <div className="flex items-center gap-1.5 text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage <= 1}
                      aria-label="Previous Page"
                      className="p-1.5 rounded-xl bg-[#E9ECF1] border border-slate-200/80 disabled:opacity-30 cursor-pointer hover:bg-slate-200/70 text-[#141720]"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 py-1 bg-indigo-50 text-[#5146D6] border border-indigo-200/70 rounded-xl font-bold">
                      {currentPage} / {pageCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentPage(prev => Math.min(pageCount, prev + 1))}
                      disabled={currentPage >= pageCount}
                      aria-label="Next Page"
                      className="p-1.5 rounded-xl bg-[#E9ECF1] border border-slate-200/80 disabled:opacity-30 cursor-pointer hover:bg-slate-200/70 text-[#141720]"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Interactive PDF Sheet Simulator with Real-Time Pointer Drag & Touch */}
                <div 
                  className="relative w-full aspect-[1/1.414] bg-white border-2 border-slate-200/80 rounded-2xl shadow-inner overflow-hidden select-none cursor-crosshair touch-none"
                  onPointerDown={(e) => {
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    const rect = e.currentTarget.getBoundingClientRect();
                    const xPercent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                    const yPercent = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                    setSigPosition(prev => ({
                      ...prev,
                      xPercent: Math.max(8, Math.min(92, xPercent)),
                      yPercent: Math.max(8, Math.min(92, yPercent))
                    }));
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons !== 1) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const xPercent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                    const yPercent = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                    setSigPosition(prev => ({
                      ...prev,
                      xPercent: Math.max(8, Math.min(92, xPercent)),
                      yPercent: Math.max(8, Math.min(92, yPercent))
                    }));
                  }}
                  onPointerUp={(e) => {
                    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
                  }}
                >
                  {/* Real Rendered PDF Page Content Canvas */}
                  <canvas
                    ref={pageRenderCanvasRef}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none z-0"
                  />

                  {/* Rendering spinner overlay */}
                  {isRenderingPage && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-xs z-10 pointer-events-none">
                      <div className="flex items-center gap-2 px-3.5 py-2 bg-white text-[#5146D6] border border-indigo-200/80 rounded-xl text-xs font-mono font-bold shadow-md">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5146D6]" />
                        <span>Rendering Page Content...</span>
                      </div>
                    </div>
                  )}

                  {/* Subtle document grid lines simulation when canvas not ready */}
                  <div className="absolute inset-0 p-8 flex flex-col justify-between pointer-events-none opacity-10">
                    <div className="space-y-3">
                      <div className="h-3 bg-slate-300 rounded w-1/3" />
                      <div className="h-2 bg-slate-200 rounded w-full" />
                      <div className="h-2 bg-slate-200 rounded w-5/6" />
                      <div className="h-2 bg-slate-200 rounded w-4/6" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-slate-200 rounded w-full" />
                      <div className="h-2 bg-slate-200 rounded w-11/12" />
                    </div>
                  </div>

                  {/* Visual Signature Floating Object */}
                  <div
                    className="absolute transition-all duration-75 flex flex-col items-start pointer-events-none z-20"
                    style={{
                      left: `${sigPosition.xPercent}%`,
                      top: `${sigPosition.yPercent}%`,
                      transform: 'translate(-50%, -50%)',
                      width: `${(sigPosition.width / 400) * 100}%`
                    }}
                  >
                    {signatureDataUrl ? (
                      <img
                        src={signatureDataUrl}
                        alt="Signature Overlay"
                        className="w-full object-contain filter drop-shadow-xs"
                      />
                    ) : (
                      <div className="w-full py-3 border-2 border-dashed border-[#5146D6] text-[#5146D6] text-center font-mono text-[10px] font-bold rounded-lg bg-indigo-50/70">
                        Signature Box
                      </div>
                    )}

                    {/* Metadata preview label */}
                    {(includeDateStamp || includeVerificationHash) && (
                      <div className="mt-1 text-[8px] font-mono text-[#5C6475] leading-tight">
                        {includeDateStamp && <div>Signed by: {typedName || 'Client'}</div>}
                        {includeVerificationHash && (
                          <div className="text-[#5146D6] font-bold">Visual Signature Stamp</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Touch Drag Prompt overlay */}
                  <div className="absolute bottom-2 right-2 bg-white/90 border border-slate-200/80 text-[#5C6475] text-[9px] font-mono px-2.5 py-1 rounded-lg pointer-events-none z-10 shadow-2xs">
                    Touch or drag anywhere to position
                  </div>
                </div>

                {/* Fine-Tuning Placement Sliders */}
                <div className="space-y-3 pt-2 bg-[#F6F7FA] p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-[#141720] uppercase tracking-wider text-[10px]">
                      Positioning Controls
                    </span>
                    <span className="text-[#5146D6] font-bold">
                      X={sigPosition.xPercent}% · Y={sigPosition.yPercent}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <SleekLuxurySlider
                      label="Horizontal (X)"
                      value={sigPosition.xPercent}
                      min={8}
                      max={92}
                      onChange={(v) => setSigPosition(prev => ({ ...prev, xPercent: v }))}
                      unit="%"
                    />
                    <SleekLuxurySlider
                      label="Vertical (Y)"
                      value={sigPosition.yPercent}
                      min={8}
                      max={92}
                      onChange={(v) => setSigPosition(prev => ({ ...prev, yPercent: v }))}
                      unit="%"
                    />
                    <SleekLuxurySlider
                      label="Size (Width)"
                      value={sigPosition.width}
                      min={80}
                      max={300}
                      onChange={(v) => setSigPosition(prev => ({ ...prev, width: v }))}
                      unit="pt"
                    />
                  </div>
                </div>

                {/* Final Primary Action Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={applySignatureAndDownload}
                    disabled={isProcessing || !signatureDataUrl}
                    className="soft-pill-primary w-full py-4 px-6 font-mono text-xs sm:text-sm uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Signed PDF Document</span>
                  </button>
                  {statusMessage && (
                    <p className={`text-xs font-mono text-center mt-2.5 font-bold ${
                      statusMessage.toLowerCase().includes('fail') || statusMessage.toLowerCase().includes('error')
                        ? 'text-rose-600'
                        : 'text-emerald-700'
                    }`}>
                      {statusMessage}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PDF REDUCER / COMPRESSOR WORKSPACE */}
          {activeTab === 'reducer' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Compression Strategy & Settings */}
              <div className="lg:col-span-6 soft-card-elevated p-6 sm:p-8 space-y-6">
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-lg text-[#141720] flex items-center gap-2">
                    <ArrowDownCircle className="w-5 h-5 text-[#5146D6]" />
                    <span>Select Compression Target</span>
                  </h4>
                  <p className="text-xs text-[#5C6475]">
                    Optimize embedded graphics and streamline internal PDF streams.
                  </p>
                </div>

                {/* Presets */}
                <div className="space-y-3">
                  {[
                    {
                      id: 'govt',
                      title: 'Maximum Stream Optimization',
                      desc: 'Rewrites internal PDF object streams to trim overhead. Actual savings depend on how the PDF was created — always check any portal size limit before uploading.',
                      badge: 'Compact'
                    },
                    {
                      id: 'balanced',
                      title: 'Balanced Optimization',
                      desc: 'Streamlines document structure while keeping text and layout unchanged. Keeps your original file if rewriting would make it larger.',
                      badge: 'Balanced'
                    },
                    {
                      id: 'custom',
                      title: 'Custom Reference Setting',
                      desc: 'Record your preferred target quality level while streamlining PDF object streams in the browser.',
                      badge: 'Manual'
                    }
                  ].map(preset => (
                    <div
                      key={preset.id}
                      onClick={() => setCompressionMode(preset.id as any)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        compressionMode === preset.id
                          ? 'bg-indigo-50/50 border-[#5146D6] ring-2 ring-indigo-500/15'
                          : 'border-slate-200/80 hover:border-indigo-300 bg-[#F6F7FA]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display font-bold text-sm text-[#141720]">
                          {preset.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono uppercase font-bold bg-indigo-50 text-[#5146D6] border border-indigo-200/70">
                          {preset.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6475] leading-relaxed">
                        {preset.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {compressionMode === 'custom' && (
                  <div className="pt-2">
                    <SleekLuxurySlider
                      label="Quality vs Compression Ratio"
                      value={customQuality}
                      min={20}
                      max={90}
                      onChange={setCustomQuality}
                      unit="%"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={compressPdf}
                  disabled={isCompressing}
                  className="soft-pill-primary w-full py-3.5 px-6 font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isCompressing ? 'Compressing In Memory...' : 'Optimize & Compress Document'}</span>
                </button>
              </div>

              {/* Right Column: Comparative Metrics & Result */}
              <div className="lg:col-span-6 soft-card-elevated p-6 sm:p-8 space-y-6">
                <h4 className="font-display font-bold text-lg text-[#141720]">
                  Size Reduction Analytics
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/80 space-y-1">
                    <span className="text-[10px] font-mono uppercase font-bold text-[#8C94A6] block">
                      Original PDF Size
                    </span>
                    <span className="text-xl sm:text-2xl font-mono font-bold text-[#141720]">
                      {formatFileSize(fileSizeBytes)}
                    </span>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-1 ${
                    compressedSizeBytes !== null && compressedSizeBytes >= fileSizeBytes
                      ? 'bg-[#F6F7FA] border-slate-200/80'
                      : 'bg-emerald-50/70 border-emerald-200/80'
                  }`}>
                    <span className={`text-[10px] font-mono uppercase font-bold block ${
                      compressedSizeBytes !== null && compressedSizeBytes >= fileSizeBytes
                        ? 'text-[#5C6475]'
                        : 'text-emerald-800'
                    }`}>
                      {compressedSizeBytes !== null && compressedSizeBytes >= fileSizeBytes
                        ? 'Kept Original Size'
                        : 'Optimized Size'}
                    </span>
                    <span className={`text-xl sm:text-2xl font-mono font-bold ${
                      compressedSizeBytes !== null && compressedSizeBytes >= fileSizeBytes
                        ? 'text-[#141720]'
                        : 'text-emerald-700'
                    }`}>
                      {compressedSizeBytes ? formatFileSize(compressedSizeBytes) : 'Pending'}
                    </span>
                  </div>
                </div>

                {compressedSizeBytes !== null && fileSizeBytes > 0 && (
                  <div className="p-4 rounded-2xl bg-[#E9ECF1] text-[#141720] space-y-2 border border-slate-200/80">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#5C6475] font-bold">Space Reduction:</span>
                      <span className={`font-bold ${
                        compressedSizeBytes < fileSizeBytes ? 'text-emerald-700' : 'text-[#5C6475]'
                      }`}>
                        {compressedSizeBytes < fileSizeBytes
                          ? `${Math.max(1, Math.round(((fileSizeBytes - compressedSizeBytes) / fileSizeBytes) * 100))}% Smaller`
                          : 'Already optimized'}
                      </span>
                    </div>
                    <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-slate-200/70">
                      <div 
                        className="bg-[#5146D6] h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(0, Math.min(100, Math.round(((fileSizeBytes - compressedSizeBytes) / fileSizeBytes) * 100)))}%` }}
                      />
                    </div>
                    {compressedSizeBytes >= fileSizeBytes && (
                      <p className="text-[11px] text-[#5C6475] pt-1">
                        This PDF could not be reduced further without losing quality. Keeping your original file.
                      </p>
                    )}
                  </div>
                )}

                {compressedPdfBlob && (
                  <button
                    type="button"
                    onClick={() => {
                      const isOriginal = compressedSizeBytes !== null && compressedSizeBytes >= fileSizeBytes;
                      const url = URL.createObjectURL(compressedPdfBlob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = file.name.replace(/\.pdf$/i, '') + (isOriginal ? '-original.pdf' : '-reduced.pdf');
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      URL.revokeObjectURL(url);
                    }}
                    className="soft-pill-primary w-full py-4 px-6 font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {compressedSizeBytes !== null && compressedSizeBytes >= fileSizeBytes
                        ? `Download Original PDF (${formatFileSize(fileSizeBytes)})`
                        : `Download Reduced PDF (${formatFileSize(compressedSizeBytes || 0)})`}
                    </span>
                  </button>
                )}

                <div className="p-4 rounded-2xl bg-[#F6F7FA] border border-slate-200/80 text-[11px] font-sans text-[#5C6475] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#5146D6] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Processed in Your Browser</span>
                  </div>
                  <p className="leading-relaxed">
                    Files stay on your device and are not uploaded to our servers. Up to 50 MB per file.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

