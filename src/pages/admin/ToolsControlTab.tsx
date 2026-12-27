import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Wrench,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCcw,
  Layers,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  getToolsConfig,
  saveToolStatus,
  saveBulkToolStatus,
  resetToolsConfig,
  fetchToolsStatusFromServer,
  isToolPubliclyVisible,
  ToolItemConfig,
} from '../../utils/toolsConfig';
import CustomSwitch from '../../components/ui/CustomSwitch';
import { CustomTooltip } from '../../components/ui/CustomTooltip';
import SlidingPillTrack from '../../components/ui/SlidingPillTrack';
import {
  DEFAULT_TOOLS_COPY,
  fetchToolsCopyFromServer,
  getLocalToolsCopy,
  saveToolsCopyToServer,
  ToolsCopyConfig,
} from '../../utils/toolsCopyConfig';

export default function ToolsControlTab() {
  const [tools, setTools] = useState<ToolItemConfig[]>(() => getToolsConfig());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'disabled'>('all');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [undoBulkSnapshot, setUndoBulkSnapshot] = useState<{ id: string; enabled: boolean }[] | null>(null);
  const [toolCopy, setToolCopy] = useState<ToolsCopyConfig>(() => getLocalToolsCopy());
  const [savingCopy, setSavingCopy] = useState(false);

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setTools(list));
    fetchToolsCopyFromServer().then((cfg) => setToolCopy(cfg));
    const syncTools = () => setTools(getToolsConfig());
    window.addEventListener('samaxon_tools_status_updated', syncTools);
    return () => window.removeEventListener('samaxon_tools_status_updated', syncTools);
  }, []);

  const showNotice = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 3200);
  };

  const handleToggleTool = async (tool: ToolItemConfig) => {
    const nextEnabled = !tool.enabled;
    const res = await saveToolStatus(tool.id, nextEnabled);
    setTools(res.tools);
    if (!res.savedToServer) {
      showNotice(res.error || 'Updated locally, but could not sync to the server.');
      return;
    }
    if (nextEnabled && tool.requiresApiKey && !tool.apiKeyConfigured) {
      showNotice(`${tool.name} needs an API key saved below before it can go live.`);
    } else {
      showNotice(`${tool.name} is now ${nextEnabled ? 'LIVE' : 'HIDDEN'} for all visitors`);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    tools.forEach((t) => set.add(t.category));
    return Array.from(set);
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      if (selectedCategory !== 'all' && tool.category !== selectedCategory) return false;
      if (statusFilter === 'live' && !tool.enabled) return false;
      if (statusFilter === 'disabled' && tool.enabled) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.id.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.badge.toLowerCase().includes(q)
      );
    });
  }, [tools, searchQuery, selectedCategory, statusFilter]);

  const handleBulkToggle = async (targetEnabled: boolean, onlyFiltered = false) => {
    const list = onlyFiltered ? filteredTools : tools;
    if (list.length === 0) return;
    const prevSnapshot = list.map((t) => ({ id: t.id, enabled: t.enabled }));
    const res = await saveBulkToolStatus(
      list.map((t) => t.id),
      targetEnabled
    );
    setTools(res.tools);
    setUndoBulkSnapshot(prevSnapshot);
    showNotice(
      res.savedToServer
        ? `${targetEnabled ? 'Enabled' : 'Disabled'} ${list.length} tools`
        : res.error || 'Could not sync bulk change to server.'
    );
  };

  const handleUndoBulkToggle = async () => {
    if (!undoBulkSnapshot || undoBulkSnapshot.length === 0) return;
    const toEnable = undoBulkSnapshot.filter((s) => s.enabled).map((s) => s.id);
    const toDisable = undoBulkSnapshot.filter((s) => !s.enabled).map((s) => s.id);
    if (toEnable.length > 0) await saveBulkToolStatus(toEnable, true);
    if (toDisable.length > 0) await saveBulkToolStatus(toDisable, false);
    const refreshed = await fetchToolsStatusFromServer();
    setTools(refreshed);
    setUndoBulkSnapshot(null);
    showNotice('Undid previous bulk tool change.');
  };

  const handleResetAll = async () => {
    const res = await resetToolsConfig();
    setTools(res.tools);
    showNotice(
      res.savedToServer
        ? 'Restored default tool visibility (API-key tools kept paused).'
        : res.error || 'Could not sync reset to server.'
    );
  };

  const stats = useMemo(() => {
    const total = tools.length;
    const live = tools.filter(isToolPubliclyVisible).length;
    const disabled = total - live;
    return { total, live, disabled };
  }, [tools]);

  return (
    <div className="space-y-6 pb-6 text-left">
      {/* Top Executive Summary Card */}
      <div className="s3d-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-semibold text-[#5146D6] tracking-tight block">
            Tools Hub Live Switchboard
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14171F] tracking-tight font-display">
            Free Tools Visibility Control
          </h2>
          <p className="text-sm text-[#4A5264] leading-relaxed">
            Turn any tool <strong className="text-[#14171F]">ON (Live)</strong> or{' '}
            <strong className="text-[#14171F]">OFF (Hidden)</strong> in real time. Hidden tools are immediately removed from the public{' '}
            <code className="px-1.5 py-0.5 rounded-md bg-[#E9ECF1] text-[#14171F] font-mono text-xs">/tools</code> directory and show a clean maintenance notice if visited directly.
          </p>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
          <div className="px-4 py-3.5 rounded-2xl bg-[#F6F7FA] border border-white shadow-[var(--shadow-elevated)] text-center">
            <div className="text-2xl font-extrabold text-[#14171F] font-display">{stats.total}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598] mt-0.5">Total</div>
          </div>
          <div className="px-4 py-3.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981]/20 text-center">
            <div className="text-2xl font-extrabold text-[#059669] font-display">{stats.live}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#059669] mt-0.5">Live</div>
          </div>
          <div className="px-4 py-3.5 rounded-2xl bg-[#FEF2F2] border border-[#EF4444]/20 text-center">
            <div className="text-2xl font-extrabold text-[#DC2626] font-display">{stats.disabled}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#DC2626] mt-0.5">Hidden</div>
          </div>
        </div>
      </div>

      {/* Save Toast Banner */}
      {saveMessage && (
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981]/30 text-[#065F46] shadow-sm">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
            <span>{saveMessage}</span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#059669]">Synced across site</span>
        </div>
      )}

      {/* Search, Filters & Bulk Actions Bar */}
      <div className="s3d-card p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7C8598] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools by name, slug, or capability..."
              className="s3d-input w-full pl-11 pr-4 py-2.5 text-sm text-[#14171F] placeholder:text-[#7C8598]"
            />
          </div>

          {/* Zero-Glitch Status Filter Pills */}
          <SlidingPillTrack
            items={[
              { id: 'all' as const, label: `All (${stats.total})` },
              { id: 'live' as const, label: `Live (${stats.live})` },
              { id: 'disabled' as const, label: `Hidden (${stats.disabled})` },
            ]}
            activeId={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter tools by status"
            insetY={6}
            trackClassName="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#E9ECF1] shadow-[var(--shadow-recessed)] self-start md:self-auto"
            pillClassName="rounded-xl bg-white shadow-sm border border-white"
            buttonClassName="px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider"
            activeButtonClassName="text-[#14171F]"
            inactiveButtonClassName="text-[#4A5264] hover:text-[#14171F]"
          />

          {/* Bulk Controls — disabled at zero, show exact count, Undo available */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filteredTools.length === 0}
              onClick={() => handleBulkToggle(true, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-40 text-[#059669] border border-[#10B981]/25 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Enable ({filteredTools.length})</span>
            </button>
            <button
              type="button"
              disabled={filteredTools.length === 0}
              onClick={() => handleBulkToggle(false, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] disabled:opacity-40 text-[#DC2626] border border-[#EF4444]/25 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Disable ({filteredTools.length})</span>
            </button>
            {undoBulkSnapshot && (
              <button
                type="button"
                onClick={handleUndoBulkToggle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetAll}
              className="s3d-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              <span>Restore Defaults</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills — Wrap cleanly with zero right-edge clipping */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#5146D6] text-white shadow-[0_6px_14px_-4px_rgba(81,70,214,0.45)] border border-[#5146D6]'
                : 'bg-[#F6F7FA] text-[#4A5264] hover:text-[#14171F] hover:bg-[#E9ECF1] border border-slate-900/[0.06]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Categories ({stats.total})</span>
          </button>
          {categories.map((cat) => {
            const countInCat = tools.filter((t) => t.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#5146D6] text-white shadow-[0_6px_14px_-4px_rgba(81,70,214,0.45)] border border-[#5146D6]'
                    : 'bg-[#F6F7FA] text-[#4A5264] hover:text-[#14171F] hover:bg-[#E9ECF1] border border-slate-900/[0.06]'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] ${active ? 'text-white/85' : 'text-[#5B6475]'}`}>
                  ({countInCat})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tools Grid */}
      {filteredTools.length === 0 ? (
        <div className="s3d-card p-12 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#7C8598] mx-auto" />
          <div className="text-base font-bold text-[#14171F]">No tools match your current filter</div>
          <p className="text-xs text-[#7C8598]">Try clearing your search query or switching category tabs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTools.map((tool) => {
            const enabled = tool.enabled;
            const publiclyLive = isToolPubliclyVisible(tool);
            const blockedByKey = tool.requiresApiKey && !tool.apiKeyConfigured;

            return (
              <div
                key={tool.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                  publiclyLive
                    ? 's3d-card hover:-translate-y-0.5'
                    : 'bg-[#E9ECF1]/75 border-white/60 shadow-[var(--shadow-recessed)] opacity-90'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row: Category Badge + Status Pill */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9ECF1] text-[10px] font-bold uppercase tracking-wider text-[#4A5264]">
                      <span>{tool.category}</span>
                      <span className="text-[#7C8598]">•</span>
                      <span className="text-[#4F46E5]">{tool.badge}</span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        publiclyLive
                          ? 'bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25'
                          : blockedByKey
                          ? 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/30'
                          : 'bg-[#FEF2F2] text-[#DC2626] border border-[#EF4444]/25'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          publiclyLive ? 'bg-[#10B981]' : blockedByKey ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                        }`}
                      />
                      {publiclyLive ? 'LIVE' : blockedByKey ? 'KEY NEEDED' : 'HIDDEN'}
                    </span>
                  </div>

                  {/* Tool Title & Description */}
                  <div>
                    <h3 className="text-base font-bold text-[#14171F] leading-snug font-display">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-[#4A5264] mt-1.5 leading-relaxed">
                      {tool.description}
                    </p>
                    {blockedByKey && (
                      <p className="mt-2 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                        An API key is required in the <strong>API Keys</strong> section below before this tool can go live.
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Action Bar: Slug + Open Link + Switch */}
                <div className="pt-3 border-t border-[#E2E6EE] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <code className="text-[11px] font-mono text-[#7C8598] truncate">
                      /tools/{tool.id}
                    </code>
                    <CustomTooltip content="Open tool in public site">
                      <a
                        href={`/tools/${tool.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-[#7C8598] hover:text-[#4F46E5] hover:bg-[#EEF2FF] transition-colors shrink-0"
                        aria-label={`Open ${tool.name}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </CustomTooltip>
                  </div>

                  {/* Toggle Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                      {enabled ? 'On' : 'Off'}
                    </span>
                    <CustomSwitch
                      checked={enabled}
                      onChange={() => handleToggleTool(tool)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editable Tool Copy Controls (D4 — Single Source via /api/site-config/tools_copy) */}
      <div className="s3d-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EE] pb-3">
          <div>
            <h3 className="text-sm font-display font-bold text-[#14171F]">
              Editable Tool Copy (ROI Calculator &amp; Launch Readiness)
            </h3>
            <p className="text-xs text-[#5B6475] mt-0.5">
              Saved directly in existing site settings (no schema changes). Updates apply live to both tools.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToolCopy(DEFAULT_TOOLS_COPY)}
            className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">ROI Label (≤15%)</label>
            <input
              type="text"
              value={toolCopy.roiConservativeLabel}
              onChange={(e) => setToolCopy({ ...toolCopy, roiConservativeLabel: e.target.value })}
              className="s3d-input w-full px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">ROI Label (16–40%)</label>
            <input
              type="text"
              value={toolCopy.roiModerateLabel}
              onChange={(e) => setToolCopy({ ...toolCopy, roiModerateLabel: e.target.value })}
              className="s3d-input w-full px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">ROI Label (41–100%)</label>
            <input
              type="text"
              value={toolCopy.roiOptimisticLabel}
              onChange={(e) => setToolCopy({ ...toolCopy, roiOptimisticLabel: e.target.value })}
              className="s3d-input w-full px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">ROI Helper Line</label>
            <textarea
              rows={2}
              value={toolCopy.roiContextLine}
              onChange={(e) => setToolCopy({ ...toolCopy, roiContextLine: e.target.value })}
              className="s3d-input w-full px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">ROI Estimate Note</label>
            <textarea
              rows={2}
              value={toolCopy.roiDisclaimerNote}
              onChange={(e) => setToolCopy({ ...toolCopy, roiDisclaimerNote: e.target.value })}
              className="s3d-input w-full px-3 py-2"
            />
          </div>
        </div>

        <div className="text-xs">
          <label className="font-semibold text-[#4A5264] block mb-1">Launch Readiness Intro Line</label>
          <input
            type="text"
            value={toolCopy.launchReadinessIntro}
            onChange={(e) => setToolCopy({ ...toolCopy, launchReadinessIntro: e.target.value })}
            className="s3d-input w-full px-3 py-2"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            disabled={savingCopy}
            onClick={async () => {
              setSavingCopy(true);
              const res = await saveToolsCopyToServer(toolCopy);
              setToolCopy(res.config);
              setSavingCopy(false);
              showNotice(
                res.savedToServer
                  ? 'Tool copy saved to Supabase and synced live!'
                  : res.error || 'Saved locally, but could not sync to the server.'
              );
            }}
            className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {savingCopy ? 'Saving...' : 'Save Tool Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}
