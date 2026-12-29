'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Rocket,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Search,
  RotateCcw,
  Upload,
  ShieldCheck,
  FileText,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  ChecklistItem,
  ChecklistCategory,
  CheckItemStatus,
  DEFAULT_LAUNCH_CHECKLIST,
} from '../../utils/launchReadinessData';
import { useCustomUi } from '../../context/CustomUiContext';
import CustomSelect from '../ui/CustomSelect';
import CustomExportControls from '../ui/CustomExportControls';
import CustomEmptyState from '../ui/CustomEmptyState';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';
import {
  fetchToolsCopyFromServer,
  getLocalToolsCopy,
  TOOLS_COPY_UPDATED_EVENT,
} from '../../utils/toolsCopyConfig';

const STORAGE_KEY = 'samaxon_launch_readiness_checklist_v2';
const SOURCE_URL_KEY = 'samaxon_launch_readiness_source_url_v2';
const AUTO_CHECKED_IDS = new Set([
  'sec-https',
  'seo-title',
  'seo-desc',
  'seo-h1',
  'seo-canonical',
  'seo-alt',
  'a11y-lang',
]);

// Unified meta thresholds matching SEO Audit and OG Preview Designer (C13, C32)
const TITLE_MIN = 30;
const TITLE_MAX = 60;
const DESC_MIN = 120;
const DESC_MAX = 160;

function validateTargetUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: 'Enter a website address first (for example, example.com).' };
  if (/\s/.test(trimmed)) return { ok: false, error: 'Website addresses cannot contain spaces.' };
  const target = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(target);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { ok: false, error: 'Enter a valid domain name such as https://example.com.' };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, error: 'Enter a valid website address beginning with https:// or http://.' };
  }
}

export default function WebsiteLaunchReadinessChecker() {
  const { showToast, showConfirm } = useCustomUi();

  // C29: Always opens clean at 0 unless the visitor saved their own progress in this browser
  const [items, setItems] = useState<ChecklistItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === DEFAULT_LAUNCH_CHECKLIST.length) {
          return parsed;
        }
      }
    } catch {}
    return DEFAULT_LAUNCH_CHECKLIST.map((item) => ({ ...item, status: 'not_checked', evidence: undefined, notes: undefined }));
  });

  const [evidencedForUrl, setEvidencedForUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(SOURCE_URL_KEY) || '';
    } catch {
      return '';
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNotesId, setExpandedNotesId] = useState<string | null>(null);

  const [probeUrl, setProbeUrl] = useState('');
  const [isProbing, setIsProbing] = useState(false);
  const [probeError, setProbeError] = useState('');
  const [introLine, setIntroLine] = useState<string>(() => getLocalToolsCopy().launchReadinessIntro);

  useEffect(() => {
    const syncCopy = () => setIntroLine(getLocalToolsCopy().launchReadinessIntro);
    window.addEventListener(TOOLS_COPY_UPDATED_EVENT, syncCopy);
    fetchToolsCopyFromServer().then((cfg) => setIntroLine(cfg.launchReadinessIntro)).catch(() => {});
    return () => window.removeEventListener(TOOLS_COPY_UPDATED_EVENT, syncCopy);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    try {
      if (evidencedForUrl) {
        localStorage.setItem(SOURCE_URL_KEY, evidencedForUrl);
      } else {
        localStorage.removeItem(SOURCE_URL_KEY);
      }
    } catch {}
  }, [evidencedForUrl]);

  // C33: Transparent metrics formula
  const metrics = useMemo(() => {
    const total = items.length;
    const passed = items.filter((i) => i.status === 'passed').length;
    const failed = items.filter((i) => i.status === 'failed').length;
    const needsReview = items.filter((i) => i.status === 'needs_review').length;
    const notChecked = items.filter((i) => i.status === 'not_checked').length;
    const notApplicable = items.filter((i) => i.status === 'not_applicable').length;
    const reviewed = passed + failed + needsReview + notApplicable;
    const applicableEvaluated = passed + failed + needsReview;
    const completionPercent = total > 0 ? Math.round((reviewed / total) * 100) : 0;
    const criticalPending = items.filter(
      (i) =>
        (i.priority === 'critical' || i.priority === 'high') &&
        (i.status === 'failed' || i.status === 'needs_review')
    ).length;

    return {
      total,
      passed,
      failed,
      needsReview,
      notChecked,
      notApplicable,
      reviewed,
      completionPercent,
      criticalPending,
      score: applicableEvaluated > 0 ? Math.round((passed / applicableEvaluated) * 100) : 0,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && item.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          (item.notes && item.notes.toLowerCase().includes(q)) ||
          item.suggestedFix.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, selectedCategory, selectedStatus, searchQuery]);

  const handleUpdateStatus = (id: string, newStatus: CheckItemStatus) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)));
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, notes } : item)));
  };

  const handleUpdateEvidence = (id: string, evidence: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, evidence } : item)));
  };

  const clearAutoEvidence = () => {
    setEvidencedForUrl('');
    setItems((prev) =>
      prev.map((item) =>
        AUTO_CHECKED_IDS.has(item.id)
          ? { ...item, status: 'not_checked', evidence: undefined }
          : item
      )
    );
  };

  const handleReset = () => {
    showConfirm({
      title: 'Reset Launch Checklist?',
      message:
        'This will clear all check statuses, notes, and saved browser progress back to 0 checked. This cannot be undone.',
      confirmText: 'Reset Checklist',
      cancelText: 'Keep Progress',
      onConfirm: () => {
        setItems(
          DEFAULT_LAUNCH_CHECKLIST.map((item) => ({
            ...item,
            status: 'not_checked',
            evidence: undefined,
            notes: undefined,
          }))
        );
        setEvidencedForUrl('');
        setProbeError('');
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(SOURCE_URL_KEY);
        } catch {}
        showToast('Checklist reset to 0 checked.', 'info');
      },
    });
  };

  const handleQuickProbe = async (e: React.FormEvent) => {
    e.preventDefault();
    const validated = validateTargetUrl(probeUrl);
    if (validated.ok === false || !('url' in validated)) {
      setProbeError('error' in validated ? validated.error : 'Please enter a valid website address.');
      return;
    }

    const target = validated.url;
    setProbeError('');
    setIsProbing(true);

    try {
      const res = await fetch('/api/tools/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'We could not check that website right now. Please try again in a moment.'
      );
      if (!parsed.ok || !parsed.data || parsed.data.success === false) {
        setProbeError(parsed.error || 'We could not reach that website right now.');
        return;
      }

      const data = parsed.data;
      const meta = data.meta || data.data?.meta;
      const hostLabel = data.hostname || new URL(target).hostname;
      if (!meta) {
        setProbeError('We reached the address, but could not read its page details.');
        return;
      }

      // C31: Replace auto-checked evidence cleanly for the newly checked site
      setEvidencedForUrl(hostLabel);
      setItems((prev) =>
        prev.map((item) => {
          if (item.id === 'sec-https') {
            const isHttps = Boolean(meta.technical?.isHttps);
            return {
              ...item,
              status: isHttps ? 'passed' : 'failed',
              evidence: `[${hostLabel}] Protocol: ${isHttps ? 'HTTPS active' : 'HTTP only (not secure)'}`,
            };
          }
          if (item.id === 'seo-title') {
            const titleText = String(meta.title || '').trim();
            const len = titleText.length;
            const status: CheckItemStatus =
              len === 0 ? 'failed' : len >= TITLE_MIN && len <= TITLE_MAX ? 'passed' : 'needs_review';
            const note =
              len === 0
                ? 'Missing page title.'
                : len < TITLE_MIN
                ? `Too short (${len} chars — recommended ${TITLE_MIN}–${TITLE_MAX}).`
                : len > TITLE_MAX
                ? `Long (${len} chars — recommended ${TITLE_MIN}–${TITLE_MAX}).`
                : `Good length (${len} chars).`;
            return {
              ...item,
              status,
              evidence: `[${hostLabel}] "${titleText || 'Missing'}" — ${note}`,
            };
          }
          if (item.id === 'seo-desc') {
            const descText = String(meta.metaDescription || '').trim();
            const len = descText.length;
            const status: CheckItemStatus =
              len === 0 ? 'failed' : len >= DESC_MIN && len <= DESC_MAX ? 'passed' : 'needs_review';
            const note =
              len === 0
                ? 'No meta description tag found.'
                : len < DESC_MIN
                ? `Short (${len} chars — recommended ${DESC_MIN}–${DESC_MAX}).`
                : len > DESC_MAX
                ? `Long (${len} chars — recommended ${DESC_MIN}–${DESC_MAX}).`
                : `Good length (${len} chars).`;
            return {
              ...item,
              status,
              evidence: `[${hostLabel}] ${note}`,
            };
          }
          if (item.id === 'seo-h1') {
            const h1Count = meta.headings?.h1?.length || 0;
            return {
              ...item,
              status: h1Count === 1 ? 'passed' : 'failed',
              evidence: `[${hostLabel}] Found ${h1Count} main heading ${h1Count === 1 ? 'tag' : 'tags'} (H1).`,
            };
          }
          if (item.id === 'seo-canonical') {
            return {
              ...item,
              status: meta.canonicalUrl ? 'passed' : 'needs_review',
              evidence: meta.canonicalUrl
                ? `[${hostLabel}] Canonical link found: ${meta.canonicalUrl}`
                : `[${hostLabel}] No canonical link tag found in the initial HTML.`,
            };
          }
          if (item.id === 'seo-alt') {
            const missing = meta.images?.missingAlt || 0;
            const total = meta.images?.total || 0;
            // C32: 0 images is Not Applicable, never a vacuous Pass
            if (total === 0) {
              return {
                ...item,
                status: 'not_applicable',
                evidence: `[${hostLabel}] 0 images found in the initial HTML (not applicable).`,
              };
            }
            return {
              ...item,
              status: missing === 0 ? 'passed' : 'failed',
              evidence: `[${hostLabel}] ${total} ${total === 1 ? 'image' : 'images'} found; ${missing} missing description text (alt).`,
            };
          }
          if (item.id === 'a11y-lang') {
            return {
              ...item,
              status: meta.technical?.hasLang ? 'passed' : 'failed',
              evidence: meta.technical?.hasLang
                ? `[${hostLabel}] Page declares a language on the <html> tag.`
                : `[${hostLabel}] Missing language attribute on the <html> tag.`,
            };
          }
          return item;
        })
      );

      showToast(`Updated 7 automated checks using ${hostLabel}. Review the rest manually.`, 'success');
    } catch (err: unknown) {
      setProbeError(
        toFriendlyErrorMessage(
          err,
          'We could not reach that website right now. Please check the address and try again.'
        )
      );
    } finally {
      setIsProbing(false);
    }
  };

  const generateMarkdownReport = () => {
    let md = `# Website Launch Readiness Report\n`;
    md += `**Date:** ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}\n`;
    if (evidencedForUrl) md += `**Auto-checked Site:** ${evidencedForUrl}\n`;
    md += `**Completed:** ${metrics.reviewed} of ${metrics.total} items (${metrics.completionPercent}%)\n`;
    md += `**Status Breakdown:** Passed: ${metrics.passed} | Failed: ${metrics.failed} | Review: ${metrics.needsReview} | N/A: ${metrics.notApplicable} | Unchecked: ${metrics.notChecked}\n\n`;
    md += `---\n\n`;

    const categories: ChecklistCategory[] = [
      'Core Functionality',
      'Responsive Design',
      'SEO',
      'Performance',
      'Accessibility',
      'Security',
      'Analytics & Operations',
      'Legal & Content',
    ];

    categories.forEach((cat) => {
      const catItems = items.filter((i) => i.category === cat);
      md += `## ${cat}\n\n`;
      catItems.forEach((item) => {
        const statusIcon =
          item.status === 'passed'
            ? 'PASS'
            : item.status === 'failed'
            ? 'FAIL'
            : item.status === 'needs_review'
            ? 'REVIEW'
            : item.status === 'not_applicable'
            ? 'N/A'
            : 'UNCHECKED';
        md += `### [${statusIcon}] ${item.title} (${item.priority.toUpperCase()})\n`;
        md += `- **Requirement:** ${item.description}\n`;
        if (item.evidence) md += `- **Check Result:** ${item.evidence}\n`;
        if (item.notes) md += `- **Notes:** ${item.notes}\n`;
        md += `- **Suggested Fix:** ${item.suggestedFix}\n\n`;
      });
    });

    md += `---\n*Generated locally in your browser with SamaXon Launch Readiness Checklist.*\n`;
    return md;
  };

  const handleExportJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(
        JSON.stringify(
          {
            exportDate: new Date().toISOString(),
            autoCheckedSite: evidencedForUrl || null,
            metrics,
            items,
          },
          null,
          2
        )
      );
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `website-launch-readiness-${Date.now()}.json`);
    dlAnchor.click();
    showToast('Checklist JSON downloaded.', 'success');
  };

  const handleExportMarkdown = () => {
    const blob = new Blob([generateMarkdownReport()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `launch-readiness-report-${Date.now()}.md`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Markdown report downloaded.', 'success');
  };

  const handleExportTxt = () => {
    const textContent = generateMarkdownReport().replace(/#/g, '').replace(/\*\*/g, '');
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `launch-readiness-report-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Text report downloaded.', 'success');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const importedItems = parsed.items || parsed;
        if (Array.isArray(importedItems) && importedItems.length > 0) {
          setItems(importedItems);
          if (typeof parsed.autoCheckedSite === 'string') setEvidencedForUrl(parsed.autoCheckedSite);
          showToast(`Imported ${importedItems.length} checklist items.`, 'success');
        } else {
          showToast('That file does not contain a valid checklist.', 'error');
        }
      } catch {
        showToast('Could not read that JSON file. Please pick a valid export.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const categoriesList = [
    'All',
    'Core Functionality',
    'Responsive Design',
    'SEO',
    'Performance',
    'Accessibility',
    'Security',
    'Analytics & Operations',
    'Legal & Content',
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in text-[#151821]" id="launch-readiness-tool">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-[32px] soft-bento-card relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5146D6]/10 border border-[#5146D6]/20 text-[#5146D6] text-xs font-mono font-bold uppercase tracking-wider">
              <Rocket className="w-3.5 h-3.5" />
              <span>Pre-Launch Checklist</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="px-3.5 py-2 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#5146D6]" />
                <span>Import JSON</span>
                <input type="file" accept=".json" onChange={handleImportJson} className="sr-only" />
              </label>
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                aria-label="Reset all checklist items"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                <span>Reset Progress</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#5A6275] max-w-3xl leading-relaxed">
            {introLine} ({DEFAULT_LAUNCH_CHECKLIST.length} checks covering pages, mobile layout, search basics, speed, accessibility, security, and legal details.)
          </p>

          {/* C34: Honest storage and export statement */}
          <div className="pt-2 flex flex-wrap items-center gap-4 text-[11px] text-[#5A6275]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5146D6] shrink-0" />
              Saved only in this browser. Checking a URL sends that address to our server to read the page HTML (nothing is stored on our server).
            </span>
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              Practical checklist only — not legal or security certification.
            </span>
          </div>
        </div>
      </div>

      {/* Optional Automated Check Bar */}
      <div className="p-4 sm:p-5 rounded-2xl soft-card-elevated space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-[#5146D6]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#151821]">
              Auto-Check 7 Basic SEO &amp; Security Items (Optional)
            </h3>
          </div>
          <span className="text-[11px] text-[#687082]">
            Reads initial HTML only; remaining {DEFAULT_LAUNCH_CHECKLIST.length - 7} items need a manual check.
          </span>
        </div>

        <form onSubmit={handleQuickProbe} noValidate className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={probeUrl}
              onChange={(e) => {
                setProbeUrl(e.target.value);
                // C31: Always clear stale errors immediately on change
                if (probeError) setProbeError('');
              }}
              placeholder="e.g. https://yourbrand.com"
              className="w-full h-11 px-4 text-xs soft-input rounded-xl focus:outline-none"
              disabled={isProbing}
              aria-invalid={Boolean(probeError)}
            />
          </div>
          <button
            type="submit"
            disabled={isProbing || !probeUrl.trim()}
            className="h-11 px-6 rounded-xl soft-pill-primary text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shrink-0"
          >
            {isProbing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                <span>Fetch Evidence</span>
              </>
            )}
          </button>
        </form>

        <p className="text-[11px] text-[#687082]">
          Rules used: Title {TITLE_MIN}–{TITLE_MAX} chars (Pass), Meta description {DESC_MIN}–{DESC_MAX} chars (Pass), outside those ranges = Review, missing = Fail. 0 images = N/A.
        </p>

        {evidencedForUrl && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#5146D6]/8 border border-[#5146D6]/20 text-xs text-[#3730A3]">
            <span>
              Auto-check results currently attached from <strong>{evidencedForUrl}</strong>.
            </span>
            <button
              type="button"
              onClick={clearAutoEvidence}
              className="underline font-bold cursor-pointer"
            >
              Clear auto-check results
            </button>
          </div>
        )}

        {probeError && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-600 font-medium" role="alert">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{probeError}</span>
            </span>
          </div>
        )}
      </div>

      {/* Metrics Dashboard */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-2xl soft-card-elevated space-y-1">
            <span className="text-[11px] text-[#5A6275] font-bold uppercase tracking-wider">Completed</span>
            <div className="text-2xl font-bold font-display text-[#151821]">{metrics.completionPercent}%</div>
            <div className="w-full h-1.5 bg-[#E9ECF1] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#5146D6] transition-all duration-300"
                style={{ width: `${metrics.completionPercent}%` }}
              />
            </div>
            <span className="text-[10px] text-[#6B7280] block">
              {metrics.reviewed} of {metrics.total} reviewed
            </span>
          </div>

          <div className="p-4 rounded-2xl soft-card-elevated space-y-1">
            <span className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Passed
            </span>
            <div className="text-2xl font-bold font-display text-emerald-700">{metrics.passed}</div>
            <span className="text-[10px] text-[#6B7280] block">Marked ready</span>
          </div>

          <div className="p-4 rounded-2xl soft-card-elevated space-y-1">
            <span className="text-[11px] text-rose-700 font-bold uppercase tracking-wider flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5 text-rose-600" /> Failed
            </span>
            <div className="text-2xl font-bold font-display text-rose-700">{metrics.failed}</div>
            <span className="text-[10px] text-rose-600 font-semibold block">Needs fix</span>
          </div>

          <div className="p-4 rounded-2xl soft-card-elevated space-y-1">
            <span className="text-[11px] text-amber-700 font-bold uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-amber-600" /> Review
            </span>
            <div className="text-2xl font-bold font-display text-amber-700">{metrics.needsReview}</div>
            <span className="text-[10px] text-[#6B7280] block">Check closer</span>
          </div>

          <div className="p-4 rounded-2xl soft-card-elevated space-y-1">
            <span className="text-[11px] text-[#5A6275] font-bold uppercase tracking-wider">N/A</span>
            <div className="text-2xl font-bold font-display text-[#5A6275]">{metrics.notApplicable}</div>
            <span className="text-[10px] text-[#6B7280] block">Does not apply</span>
          </div>

          <div className="p-4 rounded-2xl soft-card-elevated space-y-1">
            <span className="text-[11px] text-[#5A6275] font-bold uppercase tracking-wider">Unchecked</span>
            <div className="text-2xl font-bold font-display text-[#8E96A8]">{metrics.notChecked}</div>
            <span className="text-[10px] text-[#6B7280] block">Not checked yet</span>
          </div>
        </div>

        {/* C33: Plain-language formula */}
        <p className="text-[11px] text-[#687082]">
          How progress works: <strong className="text-[#151821]">Completed %</strong> counts every item marked Pass, Fail, Review, or N/A divided by {metrics.total} total items. Items marked N/A do not count toward pass or fail counts.
        </p>
      </div>

      {/* Critical Pending Alert */}
      {metrics.criticalPending > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold">
                {metrics.criticalPending} high-priority {metrics.criticalPending === 1 ? 'item needs' : 'items need'} attention
              </p>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Review failed and review-flagged items before launching your site to visitors.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedStatus('failed')}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold shrink-0 hover:bg-rose-700 transition-colors cursor-pointer"
          >
            View Failed Items
          </button>
        </div>
      )}

      {/* Filter & Export Controls */}
      <div className="space-y-4">
        {/* C19/A19: Wrapping category pills so every category is visible without hidden scroll */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categoriesList.map((cat) => {
            const count = cat === 'All' ? items.length : items.filter((i) => i.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'soft-pill-primary text-white'
                    : 'soft-pill-secondary text-[#5A6275] hover:text-[#151821]'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#E9ECF1] text-[#5A6275]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 soft-card-elevated p-3.5 rounded-2xl">
          <div className="flex flex-1 flex-wrap items-center gap-3 min-w-0">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E96A8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search checklist items..."
                className="w-full h-9 pl-9 pr-4 text-xs soft-input rounded-xl focus:outline-none"
              />
            </div>

            <div className="w-44 shrink-0">
              <CustomSelect
                value={selectedStatus}
                onChange={setSelectedStatus}
                options={[
                  { value: 'All', label: 'All Statuses' },
                  { value: 'passed', label: 'Passed' },
                  { value: 'failed', label: 'Failed' },
                  { value: 'needs_review', label: 'Needs Review' },
                  { value: 'not_checked', label: 'Unchecked' },
                  { value: 'not_applicable', label: 'Not Applicable' },
                ]}
              />
            </div>
          </div>

          <CustomExportControls
            onExportJson={handleExportJson}
            onExportMarkdown={handleExportMarkdown}
            onExportTxt={handleExportTxt}
            onPrint={() => window.print()}
            copyText={generateMarkdownReport()}
            copyLabel="Copy Report"
          />
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3" id="checklist-items-container">
        {filteredItems.length === 0 ? (
          <CustomEmptyState
            title="No checklist items match your filters"
            description="Try clearing your search keyword or switching category and status filters."
            actionText="Clear Filters"
            onAction={() => {
              setSelectedCategory('All');
              setSelectedStatus('All');
              setSearchQuery('');
            }}
          />
        ) : (
          filteredItems.map((item) => {
            const isNotesExpanded = expandedNotesId === item.id;
            const isAutoSupported = AUTO_CHECKED_IDS.has(item.id);
            return (
              <div
                key={item.id}
                className={`w-full max-w-full overflow-hidden p-4 sm:p-5 rounded-2xl soft-card-elevated border transition-all duration-200 space-y-3.5 ${
                  item.status === 'passed'
                    ? 'border-emerald-200 bg-emerald-50/15'
                    : item.status === 'failed'
                    ? 'border-rose-300 bg-rose-50/20'
                    : item.status === 'needs_review'
                    ? 'border-amber-300 bg-amber-50/15'
                    : 'border-white/90 hover:border-[#5146D6]/30'
                }`}
              >
                {/* Clean full-width 2-row layout: readable text + badges on top, dedicated status buttons below */}
                <div className="flex flex-col gap-3 min-w-0">
                  <div className="space-y-1.5 w-full min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-mono uppercase tracking-wider text-[#5A6275] font-bold">
                        {item.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase whitespace-nowrap ${
                          item.priority === 'critical'
                            ? 'bg-rose-100 text-rose-800'
                            : item.priority === 'high'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#E9ECF1] text-[#5A6275]'
                        }`}
                      >
                        {item.priority} Priority
                      </span>
                      {!isAutoSupported && item.status === 'not_checked' && (
                        <span className="text-[10.5px] text-[#687082] bg-[#F1F3F7] px-2 py-0.5 rounded-full font-medium whitespace-nowrap">
                          Check manually
                        </span>
                      )}
                    </div>

                    <h4 className="font-display text-[15px] sm:text-base font-bold text-[#151821] leading-snug break-words">
                      {item.title}
                    </h4>

                    <p className="text-[13px] text-[#5A6275] leading-relaxed break-words">
                      {item.description}
                    </p>
                  </div>

                  {/* Dedicated Status Buttons Bar */}
                  <div className="grid grid-cols-4 sm:inline-flex sm:flex-wrap items-center gap-1.5 soft-input p-1 rounded-xl w-full sm:w-fit">
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(item.id, 'passed')}
                      className={`justify-center px-2 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                        item.status === 'passed'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-[#5A6275] hover:text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Pass</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(item.id, 'failed')}
                      className={`justify-center px-2 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                        item.status === 'failed'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'text-[#5A6275] hover:text-rose-700 hover:bg-rose-50'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Fail</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(item.id, 'needs_review')}
                      className={`justify-center px-2 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                        item.status === 'needs_review'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'text-[#5A6275] hover:text-amber-700 hover:bg-amber-50'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Review</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(item.id, 'not_applicable')}
                      className={`justify-center px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        item.status === 'not_applicable'
                          ? 'bg-[#151821] text-white'
                          : 'text-[#687082] hover:text-[#151821]'
                      }`}
                    >
                      N/A
                    </button>
                  </div>
                </div>

                {/* Suggested Fix */}
                <div className="p-3 rounded-xl soft-input flex items-start gap-2.5 min-w-0">
                  <AlertCircle className="w-4 h-4 text-[#5146D6] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#5A6275] leading-relaxed flex-1 min-w-0 break-words">
                    <strong className="text-[#151821] font-bold">How to check / fix: </strong>
                    {item.suggestedFix}
                  </div>
                </div>

                {/* Result & Notes */}
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 max-w-full">
                      {item.evidence ? (
                        <span className="inline-block text-[11px] font-mono text-[#5A6275] soft-input px-2.5 py-1 rounded break-words max-w-full">
                          Result: {item.evidence}
                        </span>
                      ) : !isAutoSupported ? (
                        <span className="text-[11px] text-[#687082]">
                          Not checked automatically — check manually and mark status.
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedNotesId(isNotesExpanded ? null : item.id)}
                      className="text-xs font-bold text-[#5146D6] hover:text-[#151821] transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>
                        {isNotesExpanded ? 'Hide Notes' : item.notes ? 'Edit Notes' : '+ Add Notes'}
                      </span>
                    </button>
                  </div>

                  {isNotesExpanded && (
                    <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-in">
                      <div>
                        <label className="block text-[11px] font-bold text-[#151821] mb-1">
                          Your Notes
                        </label>
                        <textarea
                          value={item.notes || ''}
                          onChange={(e) => handleUpdateNotes(item.id, e.target.value)}
                          placeholder="e.g. Checked on phone and laptop; form submits correctly."
                          rows={2}
                          className="w-full p-2.5 text-xs soft-input rounded-xl focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#151821] mb-1">
                          Check Details / Link
                        </label>
                        <textarea
                          value={item.evidence || ''}
                          onChange={(e) => handleUpdateEvidence(item.id, e.target.value)}
                          placeholder="e.g. Confirmed SSL padlock active in browser."
                          rows={2}
                          className="w-full p-2.5 text-xs soft-input rounded-xl focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
