import React, { useState, useMemo, useRef } from 'react';
import { 
  Code2, CheckCircle2, AlertTriangle, Copy, Download, Trash2, 
  FileCode, Sparkles, ArrowRight, ShieldCheck, HelpCircle, RefreshCw, 
  Minimize2, Maximize2, FileJson, Check, ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCustomUi } from '../../context/CustomUiContext';

type IndentType = '2' | '4' | 'tab';

interface JsonStats {
  valid: boolean;
  error?: {
    message: string;
    line?: number;
    column?: number;
    snippet?: string;
  };
  sizeBytes: number;
  charCount: number;
  lineCount: number;
  type: 'object' | 'array' | 'primitive' | 'empty';
  elementCount: number;
  maxDepth: number;
  duplicateKeys: string[];
}

const SAMPLE_JSON = `{
  "projectName": "SamaXon Studio",
  "version": "2.4.0",
  "status": "example",
  "features": [
    "Browser-side formatting",
    "Instant syntax check",
    "Duplicate key warning"
  ],
  "author": {
    "organization": "SamaXon Digital Solutions",
    "location": "India"
  },
  "metrics": {
    "items": 3,
    "active": true
  }
}`;

// Lightweight JSON scanner to find duplicate keys inside any object
function findDuplicateJsonKeys(raw: string): string[] {
  const duplicates = new Set<string>();
  const len = raw.length;
  let i = 0;

  const skipWhitespace = () => {
    while (i < len && /\s/.test(raw[i])) i++;
  };

  const readString = (): string => {
    let out = '';
    i++; // skip opening quote
    while (i < len) {
      const ch = raw[i++];
      if (ch === '\\') {
        if (i < len) out += raw[i++];
      } else if (ch === '"') {
        break;
      } else {
        out += ch;
      }
    }
    return out;
  };

  const walk = () => {
    skipWhitespace();
    if (i >= len) return;
    const ch = raw[i];
    if (ch === '{') {
      i++;
      const seen = new Set<string>();
      skipWhitespace();
      if (raw[i] === '}') {
        i++;
        return;
      }
      while (i < len) {
        skipWhitespace();
        if (raw[i] !== '"') break;
        const key = readString();
        if (seen.has(key)) duplicates.add(key);
        else seen.add(key);
        skipWhitespace();
        if (raw[i] === ':') i++;
        walk();
        skipWhitespace();
        if (raw[i] === ',') {
          i++;
        } else if (raw[i] === '}') {
          i++;
          break;
        } else {
          break;
        }
      }
    } else if (ch === '[') {
      i++;
      skipWhitespace();
      if (raw[i] === ']') {
        i++;
        return;
      }
      while (i < len) {
        walk();
        skipWhitespace();
        if (raw[i] === ',') {
          i++;
        } else if (raw[i] === ']') {
          i++;
          break;
        } else {
          break;
        }
      }
    } else if (ch === '"') {
      readString();
    } else {
      while (i < len && !/[\s,\]}]/.test(raw[i])) i++;
    }
  };

  walk();
  return Array.from(duplicates);
}

export default function JsonFormatterValidator() {
  const { showToast, showConfirm } = useCustomUi();
  const [inputJson, setInputJson] = useState<string>('');
  const [indentation, setIndentation] = useState<IndentType>('2');
  const [copiedType, setCopiedType] = useState<'formatted' | 'minified' | null>(null);
  const [wordWrap, setWordWrap] = useState<boolean>(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Container-based nesting depth: primitive = 0, flat object/array = 1, object containing array = 2
  const computeDepth = (val: unknown): number => {
    if (val === null || typeof val !== 'object') return 0;
    const entries = Array.isArray(val) ? val : Object.values(val);
    if (entries.length === 0) return 1;
    let maxChild = 0;
    for (const item of entries) {
      const d = computeDepth(item);
      if (d > maxChild) maxChild = d;
    }
    return 1 + maxChild;
  };

  // Helper to locate error line and column from JSON.parse error
  const parseJsonWithDiagnostics = (raw: string): JsonStats => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return {
        valid: false,
        sizeBytes: 0,
        charCount: 0,
        lineCount: 0,
        type: 'empty',
        elementCount: 0,
        maxDepth: 0,
        duplicateKeys: []
      };
    }

    const lines = raw.split('\n');
    const sizeBytes = new Blob([raw]).size;

    try {
      const parsed = JSON.parse(trimmed);
      const isArray = Array.isArray(parsed);
      const isObject = parsed !== null && typeof parsed === 'object' && !isArray;
      const type: JsonStats['type'] = isArray ? 'array' : isObject ? 'object' : 'primitive';

      let elementCount = 0;
      if (isArray) elementCount = parsed.length;
      else if (isObject) elementCount = Object.keys(parsed).length;
      else elementCount = 1;

      const maxDepth = computeDepth(parsed);
      const duplicateKeys = findDuplicateJsonKeys(trimmed);

      return {
        valid: true,
        sizeBytes,
        charCount: raw.length,
        lineCount: lines.length,
        type,
        elementCount,
        maxDepth,
        duplicateKeys
      };
    } catch (err: any) {
      let message = err.message || 'Invalid JSON syntax';
      let line: number | undefined;
      let column: number | undefined;
      let snippet: string | undefined;

      // Extract line & column information if available in message (e.g., "at position 45" or "line 2 column 5")
      const posMatch = message.match(/position\s+(\d+)/i);
      const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);

      if (lineColMatch) {
        line = parseInt(lineColMatch[1], 10);
        column = parseInt(lineColMatch[2], 10);
      } else if (posMatch) {
        const pos = parseInt(posMatch[1], 10);
        let charsCounted = 0;
        for (let i = 0; i < lines.length; i++) {
          const lineLen = lines[i].length + 1; // including newline
          if (charsCounted + lineLen >= pos) {
            line = i + 1;
            column = Math.max(1, pos - charsCounted + 1);
            break;
          }
          charsCounted += lineLen;
        }
      }

      // If line is identified, extract snippet
      if (line && line <= lines.length) {
        snippet = lines[line - 1].trim();
      }

      // Friendly explanation for common pitfalls
      if (message.includes('Expected property name') || message.includes('key string')) {
        message += ' (Make sure all object keys are wrapped in double quotes "")';
      } else if (message.includes('Unexpected token \'')) {
        message += ' (JSON strictly requires double quotes "", single quotes are not permitted)';
      } else if (message.includes('Unexpected token ,') || message.includes('trailing comma')) {
        message += ' (JSON does not permit trailing commas after the last array item or object key)';
      }

      return {
        valid: false,
        error: { message, line, column, snippet },
        sizeBytes,
        charCount: raw.length,
        lineCount: lines.length,
        type: 'empty',
        elementCount: 0,
        maxDepth: 0,
        duplicateKeys: []
      };
    }
  };

  const stats = useMemo(() => parseJsonWithDiagnostics(inputJson), [inputJson]);

  // Format / Prettify Action
  const handlePrettify = () => {
    if (!inputJson.trim()) {
      showToast('Please enter or paste JSON to format', 'info');
      return;
    }
    try {
      const parsed = JSON.parse(inputJson);
      const indent = indentation === 'tab' ? '\t' : parseInt(indentation, 10);
      const formatted = JSON.stringify(parsed, null, indent);
      setInputJson(formatted);
      showToast(`JSON formatted successfully (${indentation === 'tab' ? 'Tabs' : indentation + ' spaces'})`, 'success');
    } catch {
      showToast('Cannot format invalid JSON. Please resolve the syntax error below.', 'error');
    }
  };

  // Minify Action
  const handleMinify = () => {
    if (!inputJson.trim()) {
      showToast('Please enter or paste JSON to minify', 'info');
      return;
    }
    try {
      const parsed = JSON.parse(inputJson);
      const minified = JSON.stringify(parsed);
      setInputJson(minified);
      showToast('JSON minified into a single compact line', 'success');
    } catch {
      showToast('Cannot minify invalid JSON. Please resolve the syntax error below.', 'error');
    }
  };

  // Copy Formatted
  const handleCopyFormatted = async () => {
    if (!inputJson.trim() || !stats.valid) return;
    try {
      const parsed = JSON.parse(inputJson);
      const indent = indentation === 'tab' ? '\t' : parseInt(indentation, 10);
      const formatted = JSON.stringify(parsed, null, indent);
      await navigator.clipboard.writeText(formatted);
      setCopiedType('formatted');
      showToast('Formatted JSON copied to clipboard.', 'success');
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      showToast('Fix the syntax error before copying.', 'error');
    }
  };

  // Copy Minified
  const handleCopyMinified = async () => {
    if (!inputJson.trim() || !stats.valid) return;
    try {
      const parsed = JSON.parse(inputJson);
      const minified = JSON.stringify(parsed);
      await navigator.clipboard.writeText(minified);
      setCopiedType('minified');
      showToast('Minified JSON copied to clipboard.', 'success');
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      showToast('Fix the syntax error before copying.', 'error');
    }
  };

  // Download .json
  const handleDownload = () => {
    if (!inputJson.trim() || !stats.valid) {
      showToast('Enter valid JSON before downloading.', 'info');
      return;
    }
    const blob = new Blob([inputJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `samaxon-formatted-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('JSON file downloaded.', 'success');
  };

  // Clear with confirmation if non-empty
  const handleClear = () => {
    if (!inputJson.trim()) return;
    showConfirm({
      title: 'Clear JSON Editor',
      message: 'Are you sure you want to clear the editor? All unsaved JSON text will be removed.',
      confirmText: 'Yes, Clear Editor',
      cancelText: 'Cancel',
      onConfirm: () => {
        setInputJson('');
        showToast('Editor cleared', 'info');
      }
    });
  };

  // Load Example
  const handleLoadExample = () => {
    setInputJson(SAMPLE_JSON);
    showToast('Sample JSON loaded for demonstration', 'info');
  };

  return (
    <div className="space-y-10 text-left" id="json-formatter-validator-tool">
      {/* Header & Subtitle */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 bg-[#6355E8]/10 text-[#6355E8] border border-[#6355E8]/20 text-xs font-mono uppercase tracking-wider font-bold rounded-full">
            DEVELOPER & API UTILITIES
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Runs in your browser
          </span>
        </div>

        <h2 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl text-[#1A1D24] tracking-tight">
          JSON Formatter & Validator
        </h2>

        <p className="text-sm sm:text-base text-[#5C6475] max-w-3xl leading-relaxed">
          Format, minify, and check JSON syntax right in your browser. Your data stays on your device and is not sent to a server.
        </p>
      </div>

      {/* Main Interactive Workspace Card */}
      <div className="soft-bento-card p-5 sm:p-7 space-y-6">
        {/* Editor Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E1E5EC]">
          {/* Left Toolbar Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handlePrettify}
              disabled={!inputJson.trim()}
              className="px-4 py-2 soft-pill-primary disabled:opacity-40 text-xs font-mono font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Format / Prettify</span>
            </button>

            <button
              type="button"
              onClick={handleMinify}
              disabled={!inputJson.trim()}
              className="px-3.5 py-2 soft-pill-secondary disabled:opacity-40 text-xs font-mono font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Minimize2 className="w-3.5 h-3.5 text-[#6355E8]" />
              <span>Minify</span>
            </button>

            {/* Indentation Selector */}
            <div className="flex items-center gap-1.5 bg-[#E9ECF1] px-2.5 py-1.5 rounded-xl border border-[#D5DAE4] text-xs font-mono">
              <span className="text-[#5C6475] text-[11px]">Indent:</span>
              <button
                type="button"
                onClick={() => setIndentation('2')}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  indentation === '2' ? 'soft-pill-primary' : 'text-[#5C6475] hover:text-[#1A1D24]'
                }`}
              >
                2
              </button>
              <button
                type="button"
                onClick={() => setIndentation('4')}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  indentation === '4' ? 'soft-pill-primary' : 'text-[#5C6475] hover:text-[#1A1D24]'
                }`}
              >
                4
              </button>
              <button
                type="button"
                onClick={() => setIndentation('tab')}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  indentation === 'tab' ? 'soft-pill-primary' : 'text-[#5C6475] hover:text-[#1A1D24]'
                }`}
              >
                Tab
              </button>
            </div>
          </div>

          {/* Right Toolbar Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWordWrap(!wordWrap)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all active:scale-[0.97] cursor-pointer ${
                wordWrap
                  ? 'soft-pill-primary font-bold'
                  : 'soft-pill-secondary'
              }`}
            >
              {`Wrap: ${wordWrap ? 'On' : 'Off'}`}
            </button>

            <button
              type="button"
              onClick={handleLoadExample}
              className="px-3 py-1.5 soft-pill-secondary text-xs font-mono font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <FileJson className="w-3.5 h-3.5 text-[#6355E8]" />
              <span>Load Example</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!inputJson.trim()}
              className="p-2 text-[#8E96A8] hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 rounded-xl transition-colors cursor-pointer"
              aria-label="Clear Editor"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Validation Status Banner */}
        {inputJson.trim() ? (
          stats.valid ? (
            <div className="space-y-2.5">
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-emerald-900">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-mono font-bold whitespace-nowrap">Valid JSON Syntax</span>
                  <span className="text-emerald-700 hidden sm:inline">
                    {`• ${stats.lineCount} ${stats.lineCount === 1 ? 'line' : 'lines'} • ${(stats.sizeBytes / 1024).toFixed(1)} KB`}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] text-emerald-700 whitespace-nowrap">
                  <span>{`Type: ${stats.type.charAt(0).toUpperCase() + stats.type.slice(1)}`}</span>
                  <span>{`Depth: ${stats.maxDepth}`}</span>
                </div>
              </div>
              {stats.duplicateKeys.length > 0 && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900" role="alert">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Duplicate {stats.duplicateKeys.length === 1 ? 'key' : 'keys'} found: </span>
                    <span className="font-mono">{stats.duplicateKeys.map((k) => `"${k}"`).join(', ')}</span>
                    <p className="text-amber-800 mt-0.5">
                      Formatting or minifying will keep only the last value for each repeated key.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-2 text-xs text-rose-900">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-mono font-bold text-rose-800">
                    Syntax Error Detected: {stats.error?.message}
                  </div>
                  {stats.error?.line && (
                    <div className="font-mono text-[11px] text-rose-700">
                      Location: Line <strong>{stats.error.line}</strong>{stats.error.column ? `, Column ${stats.error.column}` : ''}
                    </div>
                  )}
                  {stats.error?.snippet && (
                    <div data-lenis-prevent className="mt-1.5 p-2 bg-rose-100/70 rounded-lg font-mono text-[11px] text-rose-950 overflow-x-auto">
                      Line {stats.error.line}: {stats.error.snippet}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        ) : (
          <div className="p-3 bg-[#E9ECF1] border border-dashed border-[#D5DAE4] rounded-2xl flex items-center justify-between text-xs text-[#5C6475]">
            <span className="font-mono">Paste or type JSON below to validate and format in real time.</span>
            <span className="text-[11px] font-mono text-[#8E96A8]">Strict RFC 8259 Standard</span>
          </div>
        )}

        {/* Text Area Code Editor */}
        <div className="relative rounded-2xl border border-[#D5DAE4] overflow-hidden bg-[#E9ECF1] focus-within:border-[#6355E8] transition-colors shadow-inner">
          <div className="flex items-center justify-between px-4 py-2 bg-[#F6F7FA] text-[11px] font-mono text-[#5C6475] border-b border-[#E1E5EC]">
            <div className="flex items-center gap-2">
              <Code2 className="w-3.5 h-3.5 text-[#6355E8]" />
              <span className="font-bold text-[#1A1D24]">JSON Input / Output Buffer</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
              <span>{`Lines: ${stats.lineCount}`}</span>
              <span aria-hidden="true" className="text-[#8E96A8]">•</span>
              <span>{`Chars: ${stats.charCount}`}</span>
              <span aria-hidden="true" className="text-[#8E96A8]">•</span>
              <span>
                {stats.sizeBytes < 1024
                  ? `Size: ${stats.sizeBytes} B`
                  : `Size: ${(stats.sizeBytes / 1024).toFixed(2)} KB`}
              </span>
            </div>
          </div>

          <textarea
            data-lenis-prevent
            ref={textareaRef}
            value={inputJson}
            onChange={(e) => setInputJson(e.target.value)}
            placeholder={'{\n  "status": "ready",\n  "message": "Paste your JSON here..."\n}'}
            wrap={wordWrap ? 'soft' : 'off'}
            spellCheck={false}
            rows={14}
            aria-label="JSON input editor"
            className="w-full p-4 bg-transparent text-[#1A1D24] font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y selection:bg-[#6355E8]/20"
          />
        </div>

        {/* Actions & Export Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyFormatted}
              disabled={!inputJson.trim() || !stats.valid}
              className="px-4 py-2.5 soft-pill-secondary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-mono font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer active:scale-95"
            >
              {copiedType === 'formatted' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#6355E8]" />}
              <span>{copiedType === 'formatted' ? 'Copied Formatted!' : 'Copy Formatted'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyMinified}
              disabled={!inputJson.trim() || !stats.valid}
              className="px-4 py-2.5 soft-pill-secondary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-mono font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer active:scale-95"
            >
              {copiedType === 'minified' ? <Check className="w-4 h-4 text-emerald-600" /> : <Minimize2 className="w-4 h-4 text-[#6355E8]" />}
              <span>{copiedType === 'minified' ? 'Copied Minified!' : 'Copy Minified'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!inputJson.trim() || !stats.valid}
            className="px-5 py-2.5 soft-pill-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-mono font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Download .json</span>
          </button>
        </div>
      </div>

      {/* Real-time Payload Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#5C6475] uppercase">Payload Status</span>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${inputJson.trim() ? (stats.valid ? 'bg-emerald-500' : 'bg-rose-500') : 'bg-[#8E96A8]'}`} />
            <span className="font-mono font-bold text-sm sm:text-base text-[#1A1D24] whitespace-nowrap">
              {!inputJson.trim() ? 'Empty Buffer' : stats.valid ? 'Valid JSON' : 'Syntax Error'}
            </span>
          </div>
        </div>

        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#5C6475] uppercase">Elements / Keys</span>
          <p className="font-mono font-bold text-sm sm:text-base text-[#1A1D24]">
            {stats.valid ? `${stats.elementCount} ${stats.type === 'array' ? 'items' : 'keys'}` : '—'}
          </p>
        </div>

        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#5C6475] uppercase">Max Nesting Depth</span>
          <p className="font-mono font-bold text-sm sm:text-base text-[#1A1D24]">
            {stats.valid ? `Level ${stats.maxDepth}` : '—'}
          </p>
        </div>

        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#5C6475] uppercase">Memory Footprint</span>
          <p className="font-mono font-bold text-sm sm:text-base text-[#6355E8]">
            {stats.sizeBytes > 0 ? `${stats.sizeBytes.toLocaleString()} bytes` : '0 bytes'}
          </p>
        </div>
      </div>

      {/* Educational & Common Pitfalls Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="soft-card-elevated p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#1A1D24] uppercase tracking-wide font-mono flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#6355E8]" />
            Common JSON Syntax Pitfalls
          </h3>
          <ul className="space-y-2.5 text-xs text-[#5C6475]">
            <li className="flex items-start gap-2">
              <span className="font-bold text-rose-600 font-mono">1.</span>
              <span><strong>Trailing Commas:</strong> Unlike JavaScript objects, JSON strictly forbids a comma after the final key or array item (e.g., <code>&#123;"a": 1,&#125;</code> is invalid).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-rose-600 font-mono">2.</span>
              <span><strong>Single Quotes:</strong> All JSON keys and string values must be enclosed in double quotes (<code>"key"</code>). Single quotes (<code>'key'</code>) will trigger syntax errors.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-rose-600 font-mono">3.</span>
              <span><strong>Unquoted Object Keys:</strong> Every dictionary key in JSON must be a quoted string. Unquoted keys like <code>&#123;name: "John"&#125;</code> are not permitted.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-rose-600 font-mono">4.</span>
              <span><strong>Non-JSON Values:</strong> <code>undefined</code>, functions, and <code>NaN</code> cannot be represented in standard JSON format.</span>
            </li>
          </ul>
        </div>

        <div className="soft-card-elevated p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#1A1D24] uppercase tracking-wide font-mono flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#6355E8]" />
            Minify vs. Prettify
          </h3>
          <div className="space-y-3 text-xs text-[#5C6475] leading-relaxed">
            <p>
              <strong>Prettify (Formatting):</strong> Inserts consistent indentation (2 spaces, 4 spaces, or tabs) and line breaks to make hierarchical data human-readable for debugging, code reviews, and API documentation.
            </p>
            <p>
              <strong>Minify (Compression):</strong> Strips all non-essential whitespace, line breaks, and indentation outside of quoted string values. Minified JSON significantly reduces network payload sizes and optimizes database storage.
            </p>
            <p className="pt-2 border-t border-[#E1E5EC] text-[11px] text-[#8E96A8]">
              Formatting and minifying keep all unique keys and values intact. If an object repeats the same key name, only the last value is kept (a warning banner appears above).
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[#1A1D24]">Frequently Asked Questions</h3>
        <div className="space-y-4 text-xs text-[#5C6475]">
          <div>
            <p className="font-bold text-[#1A1D24]">Is my JSON data uploaded or stored on your servers?</p>
            <p className="mt-1">
              No. Everything runs inside your web browser. Your text is not sent over the network or saved to a server.
            </p>
          </div>
          <div>
            <p className="font-bold text-[#1A1D24]">What is the maximum JSON file size supported?</p>
            <p className="mt-1">
              Because parsing runs entirely in-memory using JavaScript’s native <code>JSON.parse()</code> and <code>JSON.stringify()</code>, it comfortably handles files up to tens of megabytes depending on your device’s available RAM.
            </p>
          </div>
          <div>
            <p className="font-bold text-[#1A1D24]">How does the validator locate syntax errors?</p>
            <p className="mt-1">
              When a syntax error occurs, our diagnostic parser calculates the exact character byte offset, computes the corresponding line and column number, and displays the exact offending line for quick remediation.
            </p>
          </div>
        </div>
      </div>

      {/* Related Tools Recommendations */}
      <div className="soft-bento-card p-6 space-y-3">
        <span className="text-xs font-mono text-[#6355E8] font-bold uppercase tracking-wider">Related Developer Tools</span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <Link
            to="/tools/api-request-builder"
            className="p-3 soft-card-elevated transition-all group"
          >
            <p className="text-xs font-bold text-[#1A1D24] group-hover:text-[#6355E8] flex items-center justify-between">
              <span>API Request Builder</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8E96A8] group-hover:translate-x-0.5 transition-transform" />
            </p>
            <p className="text-[11px] text-[#5C6475] mt-1">Build and execute HTTP REST requests with custom JSON headers.</p>
          </Link>

          <Link
            to="/tools/url-encoder-decoder"
            className="p-3 soft-card-elevated transition-all group"
          >
            <p className="text-xs font-bold text-[#1A1D24] group-hover:text-[#6355E8] flex items-center justify-between">
              <span>URL Encoder & Decoder</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8E96A8] group-hover:translate-x-0.5 transition-transform" />
            </p>
            <p className="text-[11px] text-[#5C6475] mt-1">Encode URI components and query strings safely.</p>
          </Link>

          <Link
            to="/tools/text-diff-checker"
            className="p-3 soft-card-elevated transition-all group"
          >
            <p className="text-xs font-bold text-[#1A1D24] group-hover:text-[#6355E8] flex items-center justify-between">
              <span>Text Diff Checker</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8E96A8] group-hover:translate-x-0.5 transition-transform" />
            </p>
            <p className="text-[11px] text-[#5C6475] mt-1">Compare two JSON payloads side-by-side to highlight changes.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
