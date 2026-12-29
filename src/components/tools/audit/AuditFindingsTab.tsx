'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, AlertTriangle, CheckCircle2, XCircle, 
  Info, ChevronDown, ChevronUp, Copy, Check, Terminal, 
  Wrench, ArrowRight, Sparkles
} from 'lucide-react';
import { AuditFinding, AuditSeverity } from '../../../utils/auditEngine/types';
import CustomSelect from '../../ui/CustomSelect';
import { EASING } from '../../../utils/motion';

interface AuditFindingsTabProps {
  findings: AuditFinding[];
  onRequestFix: (issueTitle: string) => void;
}

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  { value: 'performance', label: 'Performance & Vitals' },
  { value: 'javascript', label: 'JavaScript & Bundles' },
  { value: 'images', label: 'Images & Media' },
  { value: 'fonts', label: 'Fonts & Typography' },
  { value: 'network', label: 'Network & Resources' },
  { value: 'seo', label: 'SEO & Crawlability' },
  { value: 'accessibility', label: 'Accessibility (WCAG)' },
  { value: 'security', label: 'Security & Headers' },
  { value: 'code', label: 'Code & Markup' }
];

const SORT_OPTIONS = [
  { value: 'severity-desc', label: 'Sort: Severity (High to Low)' },
  { value: 'severity-asc', label: 'Sort: Severity (Low to High)' },
  { value: 'category', label: 'Sort: Category (A-Z)' },
  { value: 'title', label: 'Sort: Title (A-Z)' }
];

export const AuditFindingsTab: React.FC<AuditFindingsTabProps> = ({
  findings = [],
  onRequestFix
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'severity-desc' | 'severity-asc' | 'category' | 'title'>('severity-desc');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);
  const [copiedEvidenceId, setCopiedEvidenceId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    findings.forEach(f => { all[f.id] = true; });
    setExpandedIds(all);
  };

  const collapseAll = () => {
    setExpandedIds({});
  };

  const copyFixSnippet = (id: string, snippet: string) => {
    navigator.clipboard.writeText(snippet);
    setCopiedSnippetId(id);
    setTimeout(() => setCopiedSnippetId(null), 2000);
  };

  const copyEvidence = (id: string, evidence: string) => {
    navigator.clipboard.writeText(evidence);
    setCopiedEvidenceId(id);
    setTimeout(() => setCopiedEvidenceId(null), 2000);
  };

  const normalizeSeverityGroup = (finding: AuditFinding): 'critical' | 'warning' | 'passed' | 'info' => {
    if (finding.severity === 'critical' || (finding.severity === 'high' && finding.status === 'fail')) return 'critical';
    if (finding.severity === 'warning' || finding.status === 'warn' || finding.severity === 'medium' || finding.severity === 'low') return 'warning';
    if (finding.severity === 'passed' || finding.status === 'pass') return 'passed';
    return 'info';
  };

  const severityWeight = (sev: AuditSeverity) => {
    switch (sev) {
      case 'critical': return 5;
      case 'high': return 4;
      case 'warning':
      case 'medium': return 3;
      case 'low': return 2;
      case 'info': return 1;
      case 'passed': return 0;
      default: return 0;
    }
  };

  const filteredAndSortedFindings = useMemo(() => {
    return findings
      .filter(finding => {
        if (selectedCategory !== 'all' && finding.category !== selectedCategory) {
          return false;
        }

        if (selectedSeverity !== 'all') {
          const group = normalizeSeverityGroup(finding);
          if (group !== selectedSeverity) return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const codeBlock = finding.fixSnippet || finding.suggestedFix?.code || '';
          const matchTitle = finding.title.toLowerCase().includes(q);
          const matchDesc = finding.description.toLowerCase().includes(q);
          const matchRec = finding.recommendation?.toLowerCase().includes(q);
          const matchEv = finding.evidence?.toLowerCase().includes(q);
          const matchFix = codeBlock.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchRec && !matchEv && !matchFix) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'severity-desc') {
          return severityWeight(b.severity) - severityWeight(a.severity);
        }
        if (sortBy === 'severity-asc') {
          return severityWeight(a.severity) - severityWeight(b.severity);
        }
        if (sortBy === 'category') {
          return a.category.localeCompare(b.category);
        }
        return a.title.localeCompare(b.title);
      });
  }, [findings, selectedCategory, selectedSeverity, searchQuery, sortBy]);

  const counts = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let passed = 0;
    let info = 0;
    findings.forEach(f => {
      const g = normalizeSeverityGroup(f);
      if (g === 'critical') critical++;
      else if (g === 'warning') warning++;
      else if (g === 'passed') passed++;
      else info++;
    });
    return {
      all: findings.length,
      critical,
      warning,
      passed,
      info
    };
  }, [findings]);

  return (
    <div className="space-y-6 text-left">
      {/* Header & Filter Bar in Soft-3D Bento */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              Actionable Findings &amp; Technical Remediation
            </h3>
            <p className="text-xs sm:text-sm text-[#5A6475]">
              Every detected issue includes observed evidence, business impact, and copy-ready code fixes.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={expandAll}
              className="soft-pill-secondary px-3.5 py-2 rounded-xl text-xs font-medium text-[#1A202C] cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="soft-pill-secondary px-3.5 py-2 rounded-xl text-xs font-medium text-[#1A202C] cursor-pointer"
            >
              Collapse All
            </button>
          </div>
        </div>

        {/* Severity Count Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'critical', label: `Critical (${counts.critical})` },
            { id: 'warning', label: `Warnings (${counts.warning})` },
            { id: 'passed', label: `Passed (${counts.passed})` },
            { id: 'info', label: `Info (${counts.info})` }
          ].map(tab => {
            const isActive = selectedSeverity === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedSeverity(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'soft-pill-primary text-white'
                    : 'soft-inset-well text-[#5A6475] hover:text-[#1A202C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search, CustomSelect Category & CustomSelect Sort Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#7C8798] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search findings by title, evidence, or fix..."
              aria-label="Search audit findings"
              className="w-full pl-11 pr-4 py-3 soft-input text-xs text-[#1A202C] placeholder:text-[#7C8798]"
            />
          </div>

          <div className="md:col-span-4">
            <CustomSelect
              options={CATEGORY_OPTIONS}
              value={selectedCategory}
              onChange={(val) => setSelectedCategory(val)}
              placeholder="Filter by category"
            />
          </div>

          <div className="md:col-span-3">
            <CustomSelect
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={(val) => setSortBy(val as any)}
              placeholder="Sort findings"
            />
          </div>
        </div>
      </div>

      {/* Expandable Soft-3D Findings Accordion List */}
      <div className="space-y-3">
        {filteredAndSortedFindings.length > 0 ? (
          filteredAndSortedFindings.map(finding => {
            const isExpanded = !!expandedIds[finding.id];
            const group = normalizeSeverityGroup(finding);
            const isCritical = group === 'critical';
            const isWarning = group === 'warning';
            const isPassed = group === 'passed';
            const fixCode = finding.fixSnippet || finding.suggestedFix?.code;

            const badgeStyle = isCritical
              ? 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
              : isWarning
              ? 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/30'
              : isPassed
              ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25'
              : 'bg-[#EFF6FF] text-[#2563EB] border-[#38BDF8]/30';

            return (
              <div
                key={finding.id}
                className="soft-card-elevated rounded-2xl overflow-hidden transition-all"
              >
                {/* Clickable Header Bar */}
                <div
                  onClick={() => toggleExpand(finding.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-900/[0.015] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {isCritical && <XCircle className="w-5 h-5 text-[#EF5B5B] shrink-0 mt-0.5" />}
                    {isWarning && <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />}
                    {isPassed && <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />}
                    {!isCritical && !isWarning && !isPassed && <Info className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" />}

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-sm text-[#1A202C]">
                          {finding.title}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${badgeStyle}`}>
                          {finding.severity}
                        </span>
                        <span className="text-[10px] font-mono uppercase text-[#5146D6] font-semibold bg-[#5146D6]/10 px-2.5 py-0.5 rounded-full">
                          {finding.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6475] leading-relaxed">
                        {finding.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions Right */}
                  <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                    {!isPassed && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRequestFix(finding.title);
                        }}
                        className="soft-pill-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Fix With SamaXon</span>
                      </button>
                    )}

                    <div className="w-8 h-8 rounded-xl bg-[#E9ECF1] flex items-center justify-center text-[#5A6475]">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Smooth Animated Accordion Details Body */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.26, ease: EASING.outQuint }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 sm:p-6 bg-[#F6F7FA] border-t border-slate-900/[0.06] space-y-4 text-xs">
                        {/* How to Fix & Impact */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {finding.recommendation && (
                            <div className="p-4 soft-card-elevated rounded-xl space-y-1">
                              <span className="font-mono font-bold uppercase text-[10px] text-[#5146D6] block">
                                How to Fix (Remediation Guidance):
                              </span>
                              <p className="text-[#1A202C] leading-relaxed">
                                {finding.recommendation}
                              </p>
                            </div>
                          )}

                          {(finding.impact || finding.technicalExplanation) && (
                            <div className="p-4 soft-card-elevated rounded-xl space-y-1">
                              <span className="font-mono font-bold uppercase text-[10px] text-[#7C8798] block">
                                Why It Matters (Technical &amp; Business Impact):
                              </span>
                              <p className="text-[#1A202C] leading-relaxed">
                                {finding.technicalExplanation || `Impact Level: ${finding.impact}`}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Evidence Snippet */}
                        {finding.evidence && (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold uppercase text-[10px] text-[#5A6475]">
                                Observed Technical Evidence:
                              </span>
                              <button
                                type="button"
                                onClick={() => copyEvidence(finding.id, finding.evidence!)}
                                className="inline-flex items-center gap-1 text-[11px] font-mono text-[#5146D6] font-semibold hover:underline cursor-pointer"
                              >
                                {copiedEvidenceId === finding.id ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedEvidenceId === finding.id ? 'Copied' : 'Copy Evidence'}</span>
                              </button>
                            </div>
                            <pre className="p-3.5 soft-inset-well rounded-xl font-mono text-[11px] text-[#1A202C] overflow-x-auto whitespace-pre-wrap max-h-40">
                              {finding.evidence}
                            </pre>
                          </div>
                        )}

                        {/* Developer Fix Snippet */}
                        {fixCode && (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold uppercase text-[10px] text-[#059669] flex items-center gap-1.5">
                                <Terminal className="w-3.5 h-3.5" />
                                Ready-to-Use Code Fix Snippet:
                              </span>
                              <button
                                type="button"
                                onClick={() => copyFixSnippet(finding.id, fixCode)}
                                className="inline-flex items-center gap-1 text-[11px] font-mono text-[#059669] font-semibold hover:underline cursor-pointer"
                              >
                                {copiedSnippetId === finding.id ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedSnippetId === finding.id ? 'Copied Snippet' : 'Copy Fix Code'}</span>
                              </button>
                            </div>
                            <pre className="p-4 bg-[#1A202C] text-[#A7F3D0] rounded-xl font-mono text-[11px] overflow-x-auto whitespace-pre-wrap">
                              {fixCode}
                            </pre>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        ) : (
          <div className="p-10 text-center text-xs text-[#5A6475] soft-bento-card space-y-3">
            <p className="font-bold text-sm text-[#1A202C]">No findings matched your current search or filter.</p>
            <p>
              {searchQuery.trim()
                ? `No results for "${searchQuery.trim()}". Try a different term or reset filters.`
                : 'Try switching back to All Categories and All severities.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedSeverity('all');
              }}
              className="soft-pill-secondary px-4 py-2 text-xs font-bold text-[#1A202C] cursor-pointer"
            >
              Clear Search &amp; Filters
            </button>
          </div>
        )}
      </div>

      {/* Bottom Lead Conversion Banner */}
      <div className="soft-bento-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5146D6]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Done-For-You Engineering Sprint</span>
          </div>
          <h4 className="font-display font-bold text-base sm:text-lg text-[#1A202C]">
            Send these findings directly to SamaXon for a 48-hour remediation plan
          </h4>
        </div>
        <button
          type="button"
          onClick={() => onRequestFix('Complete Technical Audit Remediation')}
          className="soft-pill-primary px-5 py-3 rounded-2xl text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <span>Request Fix &amp; 48h Action Plan</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
