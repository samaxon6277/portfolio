'use client';

import React from 'react';
import { Download, FileText, Code2, Printer, Table } from 'lucide-react';
import CustomCopyButton from './CustomCopyButton';

export interface CustomExportControlsProps {
  onExportJson?: () => void;
  onExportMarkdown?: () => void;
  onExportTxt?: () => void;
  onExportCsv?: () => void;
  onPrint?: () => void;
  copyText?: string;
  copyLabel?: string;
  className?: string;
  compact?: boolean;
}

export default function CustomExportControls({
  onExportJson,
  onExportMarkdown,
  onExportTxt,
  onExportCsv,
  onPrint,
  copyText,
  copyLabel = 'Copy Report',
  className = '',
  compact = false
}: CustomExportControlsProps) {
  const pillBtnClass =
    'px-4 py-2 rounded-full text-xs font-semibold bg-white hover:bg-[#FAFBFD] text-[#171A24] border border-slate-900/[0.08] hover:border-[#5146D6]/30 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-all duration-200 cursor-pointer flex items-center gap-1.5';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {copyText && (
        <CustomCopyButton
          text={copyText}
          label={copyLabel}
          variant={compact ? 'secondary' : 'primary'}
        />
      )}

      {onExportMarkdown && (
        <button
          type="button"
          onClick={onExportMarkdown}
          className={pillBtnClass}
          title="Download Markdown (.md)"
        >
          <FileText className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
          <span>Markdown</span>
        </button>
      )}

      {onExportJson && (
        <button
          type="button"
          onClick={onExportJson}
          className={pillBtnClass}
          title="Download Structured JSON (.json)"
        >
          <Code2 className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
          <span>JSON</span>
        </button>
      )}

      {onExportTxt && (
        <button
          type="button"
          onClick={onExportTxt}
          className={pillBtnClass}
          title="Download Plain Text (.txt)"
        >
          <Download className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
          <span>TXT</span>
        </button>
      )}

      {onExportCsv && (
        <button
          type="button"
          onClick={onExportCsv}
          className={pillBtnClass}
          title="Download Spreadsheet (.csv)"
        >
          <Table className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
          <span>CSV</span>
        </button>
      )}

      {onPrint && (
        <button
          type="button"
          onClick={onPrint}
          className={pillBtnClass}
          title="Print Friendly View"
        >
          <Printer className="w-3.5 h-3.5 text-[#5146D6]" strokeWidth={1.75} />
          <span>Print</span>
        </button>
      )}
    </div>
  );
}
