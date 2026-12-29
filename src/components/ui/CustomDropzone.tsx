'use client';

import React, { useState, useRef } from 'react';
import { Upload, FileCheck, AlertCircle, X } from 'lucide-react';

export interface CustomDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  label?: string;
  sublabel?: string;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  selectedFile?: File | null;
  onClear?: () => void;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export function CustomDropzone({
  onFilesSelected,
  accept = '*/*',
  multiple = false,
  maxSizeMB = 25,
  label,
  sublabel,
  title,
  subtitle,
  buttonLabel,
  selectedFile,
  onClear,
  disabled = false,
  compact = false,
  className = ''
}: CustomDropzoneProps) {
  const displayLabel = title || label || 'Drop files here or click to browse';
  const displaySublabel = subtitle || sublabel || 'Processed 100% locally in your browser';
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndPassFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const filesArray = Array.from(fileList);
    const maxBytes = maxSizeMB * 1024 * 1024;

    const oversized = filesArray.find((f) => f.size > maxBytes);
    if (oversized) {
      // Simple human wording only — never show the file name or technical detail.
      setErrorMsg(
        accept.toLowerCase().includes('pdf')
          ? `Ye file thodi badi hai. ${maxSizeMB}MB se chhoti PDF upload karo.`
          : `Ye file thodi badi hai. ${maxSizeMB}MB se chhoti file upload karo.`
      );
      return;
    }

    onFilesSelected(filesArray);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    validateAndPassFiles(e.dataTransfer.files);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  };

  return (
    <div className={`w-full ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => validateAndPassFiles(e.target.files)}
        className="sr-only"
      />

      {selectedFile ? (
        <div className="p-4 rounded-[18px] bg-white border border-slate-900/[0.07] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[14px] bg-[#5146D6]/10 text-[#5146D6] flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" strokeWidth={1.85} />
            </div>
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-[#171A24] truncate">{selectedFile.name}</p>
              <p className="text-[11px] font-mono text-[#5B6475] mt-0.5">
                {formatBytes(selectedFile.size)} • Ready
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-full bg-[#E9ECF1] hover:bg-[#dfe3eb] text-xs font-semibold text-[#171A24] transition-colors cursor-pointer"
            >
              Change
            </button>
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" strokeWidth={1.85} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onClick={() => !disabled && fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`${compact ? 'p-5 sm:p-6' : 'p-8 sm:p-10'} rounded-[18px] border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer select-none ${
            disabled
              ? 'opacity-50 cursor-not-allowed bg-[#E9ECF1]/50 border-slate-300'
              : isDragging
              ? 'bg-white border-[#5146D6] shadow-[0_0_0_4px_rgba(81,70,214,0.12),0_18px_36px_-8px_rgba(23,26,36,0.08)] scale-[1.005]'
              : 'bg-[#E9ECF1]/75 hover:bg-white border-slate-900/[0.12] hover:border-[#5146D6]/40 shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.04)] hover:shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]'
          }`}
        >
          <div
            className={`w-13 h-13 rounded-full flex items-center justify-center mb-3.5 transition-all duration-200 ${
              isDragging
                ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_10px_22px_-6px_rgba(81,70,214,0.38)]'
                : 'bg-white text-[#5146D6] border border-slate-900/[0.06] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.06)]'
            }`}
          >
            <Upload className="w-5 h-5" strokeWidth={1.85} />
          </div>

          <p className="text-xs sm:text-sm font-bold text-[#171A24]">{displayLabel}</p>
          <p className="text-xs text-[#5B6475] mt-1">{displaySublabel}</p>
          {buttonLabel ? (
            <span className="mt-3 px-4 py-1.5 rounded-full bg-white text-xs font-semibold text-[#5146D6] border border-slate-900/[0.08] shadow-2xs">
              {buttonLabel}
            </span>
          ) : (
            <span className="mt-3 px-3 py-1 rounded-full bg-white text-[11px] font-mono font-semibold text-[#5B6475] border border-slate-900/[0.06] shadow-2xs">
              Max {maxSizeMB}MB
            </span>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="mt-2.5 p-3 rounded-[14px] bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" strokeWidth={2} />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}

export interface UploadButtonProps {
  onFileSelected: (file: File) => void;
  accept?: string;
  label?: string;
  className?: string;
}

export function UploadButton({
  onFileSelected,
  accept = 'image/*',
  label = 'Upload File',
  className = ''
}: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelected(file);
        }}
        className="sr-only"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="px-3.5 py-2 rounded-full bg-white hover:bg-[#F6F7FA] border border-slate-900/[0.08] text-xs font-semibold text-[#171A24] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.05)] flex items-center gap-1.5 transition-all cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5 text-[#5146D6]" />
        <span>{label}</span>
      </button>
    </div>
  );
}

export default CustomDropzone;

