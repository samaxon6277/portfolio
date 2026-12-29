'use client';

import React, { useState, useMemo } from 'react';
import DOMPurify from 'dompurify';
import {
  FileCode, AlertTriangle,
  Eye, Code2, Sliders, HelpCircle
} from 'lucide-react';
import ToolHeader from './common/ToolHeader';
import { CopyButton, DownloadButton, ResetButton, ClearButton, UploadButton } from './common/ToolActions';
import CustomCheckbox from '../ui/CustomCheckbox';
import CustomSlider from '../ui/CustomSlider';
import { useCustomUi } from '../../context/CustomUiContext';
import { SAMPLE_SVG_MARKUP } from '../../utils/sampleImagePreset';

interface OptimizerOptions {
  removeComments: boolean;
  removeMetadata: boolean;
  removeEditorAttributes: boolean;
  collapseEmptyGroups: boolean;
  roundNumbers: boolean;
  precision: number;
  optimizeColors: boolean;
  removeUselessAttributes: boolean;
  collapseWhitespace: boolean;
}

const DEFAULT_OPTIONS: OptimizerOptions = {
  removeComments: true,
  removeMetadata: true,
  removeEditorAttributes: true,
  collapseEmptyGroups: true,
  roundNumbers: false,
  precision: 2,
  optimizeColors: true,
  removeUselessAttributes: true,
  collapseWhitespace: true
};

function optimizeSvgString(raw: string, opts: OptimizerOptions): { optimized: string; error?: string } {
  try {
    let result = raw.trim();
    if (!result) return { optimized: '' };

    result = result.replace(/<\?xml[^>]*\?>/gi, '');
    result = result.replace(/<!DOCTYPE[^>]*>/gi, '');

    if (opts.removeComments) {
      result = result.replace(/<!--[\s\S]*?-->/g, '');
    }

    if (opts.removeMetadata) {
      result = result.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
      result = result.replace(/<rdf:RDF[\s\S]*?<\/rdf:RDF>/gi, '');
    }

    const trimmedForCheck = result.trim();
    if (!/<svg[\s>]/i.test(trimmedForCheck)) {
      return {
        optimized: '',
        error: 'This does not look like a valid SVG graphic. Please paste or upload SVG markup starting with <svg>.'
      };
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmedForCheck, 'image/svg+xml');
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      return {
        optimized: '',
        error: 'This SVG could not be read because of invalid markup. Please check for unclosed tags or typos and try again.'
      };
    }

    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.nodeName.toLowerCase() !== 'svg') {
      return {
        optimized: '',
        error: 'The root element must be <svg>. Please paste or upload a valid SVG file.'
      };
    }

    if (opts.removeUselessAttributes) {
      const uselessAttrs = ['version', 'xmlns:xlink', 'enable-background', 'xml:space', 'x', 'y'];
      uselessAttrs.forEach(attr => {
        if (svgEl.hasAttribute(attr)) {
          const val = svgEl.getAttribute(attr);
          if (attr === 'version' && (val === '1.1' || val === '1.0')) svgEl.removeAttribute(attr);
          else if (attr === 'x' && (val === '0px' || val === '0')) svgEl.removeAttribute(attr);
          else if (attr === 'y' && (val === '0px' || val === '0')) svgEl.removeAttribute(attr);
          else if (attr === 'xml:space' && val === 'preserve') svgEl.removeAttribute(attr);
          else if (attr === 'enable-background') svgEl.removeAttribute(attr);
        }
      });
    }

    // Bottom-up traversal so empty/unstyled <g> cleanup works on nested groups too
    const processElement = (el: Element) => {
      const tagName = el.tagName.toLowerCase();
      if (tagName === 'script' || tagName === 'foreignobject') {
        el.remove();
        return;
      }

      const dangerousAttrs: string[] = [];
      for (let i = 0; i < el.attributes.length; i++) {
        const attr = el.attributes[i];
        const name = attr.name.toLowerCase();
        const val = (attr.value || '').trim().toLowerCase();
        if (name.startsWith('on') || val.startsWith('javascript:') || val.startsWith('vbscript:')) {
          dangerousAttrs.push(attr.name);
        }
      }
      dangerousAttrs.forEach(a => el.removeAttribute(a));

      if (opts.removeEditorAttributes) {
        const attrsToRemove: string[] = [];
        for (let i = 0; i < el.attributes.length; i++) {
          const attr = el.attributes[i];
          const name = attr.name.toLowerCase();
          if (
            name.startsWith('inkscape:') ||
            name.startsWith('sodipodi:') ||
            name.startsWith('xmlns:inkscape') ||
            name.startsWith('xmlns:sodipodi') ||
            name === 'data-name'
          ) {
            attrsToRemove.push(attr.name);
          }
        }
        attrsToRemove.forEach(a => el.removeAttribute(a));
      }

      if (opts.roundNumbers) {
        const numericAttrs = ['d', 'points', 'viewBox', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'stroke-width'];
        numericAttrs.forEach(attrName => {
          if (el.hasAttribute(attrName)) {
            const val = el.getAttribute(attrName) || '';
            const rounded = val.replace(/(-?\d+\.\d+)/g, (match) => {
              const num = parseFloat(match);
              if (isNaN(num)) return match;
              return num.toFixed(opts.precision).replace(/\.?0+$/, '');
            });
            el.setAttribute(attrName, rounded);
          }
        });
      }

      if (opts.optimizeColors) {
        const colorAttrs = ['fill', 'stroke', 'stop-color', 'flood-color'];
        colorAttrs.forEach(attrName => {
          if (el.hasAttribute(attrName)) {
            let val = el.getAttribute(attrName) || '';
            val = val.replace(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/gi, (_, r, g, b) => {
              const hex = ((1 << 24) + (parseInt(r, 10) << 16) + (parseInt(g, 10) << 8) + parseInt(b, 10)).toString(16).slice(1);
              return `#${hex}`;
            });
            val = val.replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3');
            el.setAttribute(attrName, val);
          }
        });
      }

      // Process children first
      const children = Array.from(el.children);
      children.forEach(child => processElement(child));

      // Now prune empty <g> or unwrap unstyled <g> with no attributes
      if (opts.collapseEmptyGroups && tagName === 'g' && el.parentNode) {
        const hasText = Array.from(el.childNodes).some(
          node => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())
        );
        if (el.children.length === 0 && !hasText) {
          el.remove();
          return;
        }
        if (el.attributes.length === 0) {
          const parent = el.parentNode;
          while (el.firstChild) {
            parent.insertBefore(el.firstChild, el);
          }
          el.remove();
        }
      }
    };

    processElement(svgEl);

    const serializer = new XMLSerializer();
    let serialized = serializer.serializeToString(svgEl);

    if (opts.collapseWhitespace) {
      serialized = serialized
        .replace(/>\s+</g, '><')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }

    return { optimized: serialized };
  } catch {
    return {
      optimized: '',
      error: 'Something went wrong while cleaning this SVG. Please check that it is valid SVG code and try again.'
    };
  }
}

export default function SvgOptimizer() {
  const { showToast } = useCustomUi();
  const [svgInput, setSvgInput] = useState<string>('');
  const [options, setOptions] = useState<OptimizerOptions>(DEFAULT_OPTIONS);
  const [activeView, setActiveView] = useState<'preview' | 'code'>('preview');
  const [dragOver, setDragOver] = useState(false);

  const { optimized, error } = useMemo(() => {
    if (!svgInput.trim()) return { optimized: '', error: undefined };
    return optimizeSvgString(svgInput, options);
  }, [svgInput, options]);

  const hasValidOutput = Boolean(optimized.trim()) && !error;

  const originalBytes = useMemo(() => (svgInput.trim() ? new Blob([svgInput]).size : 0), [svgInput]);
  const optimizedBytes = useMemo(() => (hasValidOutput ? new Blob([optimized]).size : 0), [hasValidOutput, optimized]);
  const byteDelta = hasValidOutput ? originalBytes - optimizedBytes : 0;
  const savedBytes = Math.max(0, byteDelta);
  const percentSaved = hasValidOutput && originalBytes > 0 && savedBytes > 0
    ? ((savedBytes / originalBytes) * 100).toFixed(1)
    : '0';

  const sanitizedOriginalPreview = useMemo(() => {
    if (!svgInput.trim() || error) return '';
    return DOMPurify.sanitize(svgInput, { USE_PROFILES: { svg: true, svgFilters: true } });
  }, [svgInput, error]);

  const sanitizedOptimizedPreview = useMemo(() => {
    if (!hasValidOutput) return '';
    return DOMPurify.sanitize(optimized, { USE_PROFILES: { svg: true, svgFilters: true } });
  }, [hasValidOutput, optimized]);

  const handleFileUpload = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
      showToast('Please upload a valid .svg vector file.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) setSvgInput(content);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleDownload = () => {
    if (!hasValidOutput) return;
    const blob = new Blob([optimized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optimized-vector.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 text-left" id="svg-optimizer">
      <ToolHeader
        title="SVG Optimizer"
        description="Clean and shrink SVG files in your browser by removing comments, editor metadata, extra whitespace, and unused groups. Coordinate rounding is optional and off by default."
        icon={FileCode}
        categoryName="Development & QA"
        categorySlug="development-qa"
        badgeText="RUNS IN BROWSER · FILES NOT UPLOADED"
      />

      {/* Top Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#8C95A6] uppercase">Original Size</span>
          <p className="font-mono font-bold text-sm sm:text-base text-[#171A24]">
            {originalBytes > 0 ? `${originalBytes.toLocaleString()} B` : '0 B'}
          </p>
        </div>

        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#8C95A6] uppercase">Optimized Size</span>
          <p className="font-mono font-bold text-sm sm:text-base text-[#171A24]">
            {hasValidOutput ? `${optimizedBytes.toLocaleString()} B` : '—'}
          </p>
        </div>

        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#8C95A6] uppercase">Bytes Saved</span>
          <p className={`font-mono font-bold text-sm sm:text-base ${
            !hasValidOutput ? 'text-[#5B6475]' : savedBytes > 0 ? 'text-[#0F9F6E]' : byteDelta < 0 ? 'text-amber-600' : 'text-[#5B6475]'
          }`}>
            {!hasValidOutput
              ? '—'
              : savedBytes > 0
                ? `${savedBytes.toLocaleString()} B saved`
                : byteDelta < 0
                  ? `${Math.abs(byteDelta).toLocaleString()} B larger`
                  : '0 B (already compact)'}
          </p>
        </div>

        <div className="soft-card-elevated p-4 space-y-1">
          <span className="text-[11px] font-mono text-[#8C95A6] uppercase">Reduction Ratio</span>
          <p className="font-mono font-bold text-sm sm:text-base text-[#6355E8]">
            {!hasValidOutput ? '—' : byteDelta < 0 ? 'Already compact' : `${percentSaved}% saved`}
          </p>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input & Options */}
        <div className="lg:col-span-6 space-y-6">
          {/* File Upload / Paste Box */}
          <div className="soft-card-elevated p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E7EE] pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#171A24]">
                Source SVG Input
              </span>
              <div className="flex items-center gap-2">
                <UploadButton onFileSelect={handleFileUpload} accept=".svg,image/svg+xml" label="Upload SVG" />
                <ClearButton onClear={() => setSvgInput('')} disabled={!svgInput} />
              </div>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-4 text-center transition-colors ${
                dragOver ? 'border-[#6355E8] bg-[#EEEBFF]/40' : 'border-[#DDE2EA] bg-[#F6F7FA]'
              }`}
            >
              <textarea
                value={svgInput}
                onChange={(e) => setSvgInput(e.target.value)}
                placeholder="Paste SVG code starting with <svg>, or drag and drop an .svg file..."
                rows={10}
                spellCheck={false}
                data-lenis-prevent
                className="w-full soft-input font-mono text-xs p-3.5 rounded-xl resize-y text-[#171A24] leading-relaxed"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                <p className="text-[11px] font-mono text-[#8C95A6]">
                  Accepts valid SVG markup or dropped .svg files. Scripts and unsafe attributes are stripped.
                </p>
                <button
                  type="button"
                  onClick={() => setSvgInput(SAMPLE_SVG_MARKUP)}
                  className="px-3 py-1 rounded-full bg-white hover:bg-[#EEEBFF] border border-slate-200 text-[11px] font-semibold text-[#5146D6] transition-colors cursor-pointer"
                >
                  Try Sample SVG
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
                <AlertTriangle className="w-4 h-4 text-[#EF5B5B] shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Invalid SVG:</strong> {error}
                </div>
              </div>
            )}
          </div>

          {/* Supported Optimization Controls */}
          <div className="soft-card-elevated p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3E7EE] pb-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#171A24] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#6355E8]" />
                Optimization Options
              </h3>
              <ResetButton onReset={() => setOptions(DEFAULT_OPTIONS)} label="Reset Options" />
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE]">
                <CustomCheckbox
                  checked={options.removeComments}
                  onChange={(checked) => setOptions(o => ({ ...o, removeComments: checked }))}
                  label="Remove Comments (<!-- -->)"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE]">
                <CustomCheckbox
                  checked={options.removeMetadata}
                  onChange={(checked) => setOptions(o => ({ ...o, removeMetadata: checked }))}
                  label="Remove Metadata & RDF Blocks"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE]">
                <CustomCheckbox
                  checked={options.removeEditorAttributes}
                  onChange={(checked) => setOptions(o => ({ ...o, removeEditorAttributes: checked }))}
                  label="Remove Illustrator & Inkscape Attributes"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE]">
                <CustomCheckbox
                  checked={options.collapseEmptyGroups}
                  onChange={(checked) => setOptions(o => ({ ...o, collapseEmptyGroups: checked }))}
                  label="Remove Empty & Unstyled Groups (<g>)"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE]">
                <CustomCheckbox
                  checked={options.optimizeColors}
                  onChange={(checked) => setOptions(o => ({ ...o, optimizeColors: checked }))}
                  label="Shorten Color Codes (#ffffff → #fff)"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE]">
                <CustomCheckbox
                  checked={options.collapseWhitespace}
                  onChange={(checked) => setOptions(o => ({ ...o, collapseWhitespace: checked }))}
                  label="Collapse Extra Whitespace"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#F6F7FA] border border-[#E3E7EE] space-y-3">
                <CustomCheckbox
                  checked={options.roundNumbers}
                  onChange={(checked) => setOptions(o => ({ ...o, roundNumbers: checked }))}
                  label="Round Coordinates (may slightly alter shapes)"
                />
                {options.roundNumbers ? (
                  <CustomSlider
                    label="Decimal Precision"
                    value={options.precision}
                    min={0}
                    max={4}
                    step={1}
                    unit=" decimals"
                    onChange={(val) => setOptions(o => ({ ...o, precision: val }))}
                  />
                ) : (
                  <p className="text-[11px] font-sans text-[#5B6475]">
                    Off by default so exact path coordinates stay unchanged.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Output, Visual Comparison & Code */}
        <div className="lg:col-span-6 space-y-6">
          <div className="soft-card-elevated p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E7EE] pb-3">
              <div className="flex items-center gap-1 bg-[#E9ECF1] p-1 rounded-xl border border-[#DDE2EA]">
                <button
                  type="button"
                  onClick={() => setActiveView('preview')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    activeView === 'preview' ? 'bg-white text-[#6355E8] shadow-2xs' : 'text-[#5B6475]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 inline mr-1" />
                  Visual Preview
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('code')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    activeView === 'code' ? 'bg-white text-[#6355E8] shadow-2xs' : 'text-[#5B6475]'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5 inline mr-1" />
                  Optimized Code
                </button>
              </div>

              <div className="flex items-center gap-2">
                <CopyButton textToCopy={optimized} label="Copy SVG" disabled={!hasValidOutput} />
                <DownloadButton onDownload={handleDownload} label="Download .svg" disabled={!hasValidOutput} />
              </div>
            </div>

            {activeView === 'preview' ? (
              <div className="space-y-4">
                <div className="text-xs font-sans text-[#5B6475]">
                  {options.roundNumbers
                    ? 'Compare original and optimized previews closely — coordinate rounding can slightly shift fine curves.'
                    : 'Compare original and cleaned previews side by side. With coordinate rounding off, shape geometry stays unchanged.'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-[#8C95A6] uppercase">Original Graphic</span>
                    <div className="h-[220px] bg-[#F6F7FA] border border-[#E3E7EE] rounded-2xl p-4 flex items-center justify-center overflow-hidden">
                      {error ? (
                        <span className="text-xs font-sans text-red-700 text-center">Cannot preview invalid SVG markup.</span>
                      ) : sanitizedOriginalPreview ? (
                        <div
                          className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:max-w-full [&>svg]:max-h-full"
                          dangerouslySetInnerHTML={{ __html: sanitizedOriginalPreview }}
                        />
                      ) : (
                        <span className="text-xs font-sans text-[#8C95A6] text-center">Upload an .svg file or paste SVG code to preview</span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-[#0F9F6E] uppercase font-bold">Optimized Graphic</span>
                    <div className="h-[220px] bg-[#F6F7FA] border border-[#10B981]/30 rounded-2xl p-4 flex items-center justify-center overflow-hidden">
                      {error ? (
                        <span className="text-xs font-sans text-red-700 text-center">Fix the SVG input to see the cleaned output.</span>
                      ) : sanitizedOptimizedPreview ? (
                        <div
                          className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:max-w-full [&>svg]:max-h-full"
                          dangerouslySetInnerHTML={{ __html: sanitizedOptimizedPreview }}
                        />
                      ) : (
                        <span className="text-xs font-sans text-[#8C95A6] text-center">Optimized preview appears here</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <textarea
                  readOnly
                  value={hasValidOutput ? optimized : ''}
                  placeholder={error ? 'Fix the SVG input to generate optimized code.' : 'Optimized SVG code appears here...'}
                  rows={14}
                  data-lenis-prevent
                  className="w-full soft-input font-mono text-xs p-3.5 rounded-xl resize-y text-[#171A24] leading-relaxed"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* How it Works & Technical Notes */}
      <div className="soft-card-elevated p-6 space-y-3">
        <h3 className="text-xs font-bold font-mono text-[#171A24] uppercase tracking-wider flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#6355E8]" />
          How SamaXon SVG Optimizer Works
        </h3>
        <p className="text-xs text-[#5B6475] leading-relaxed">
          Design apps like Illustrator, Figma, and Inkscape often include extra comments, metadata, editor-specific attributes, and empty groups inside exported SVG files. This tool cleans that extra markup directly in your browser and removes unsafe scripts. Coordinate rounding is switched off by default so exact shapes remain intact; turn it on only when you want smaller files and have checked the visual preview.
        </p>
      </div>
    </div>
  );
}
