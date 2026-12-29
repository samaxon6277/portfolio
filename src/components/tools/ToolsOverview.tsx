'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Lock,
  Zap,
  Search,
  LayoutGrid,
  Cpu,
  Terminal,
  X,
  Sparkles,
} from 'lucide-react';
import { TOOL_CATEGORIES, getAllCatalogTools } from '../../data/toolsCatalog';
import {
  getToolsConfig,
  getVisibleToolIds,
  fetchToolsStatusFromServer,
  ToolItemConfig,
} from '../../utils/toolsConfig';
import { CategoryCard } from './CategoryCard';
import { ToolCard } from './common/ToolCard';
import { CommandPalette } from './common/CommandPalette';
import SlidingPillTrack from '../ui/SlidingPillTrack';
import PageHeroBanner from '../ui/PageHeroBanner';

interface ToolsOverviewProps {
  onSelectTool?: (toolId: any) => void;
  breadcrumbNode?: React.ReactNode;
}

export default function ToolsOverview({ onSelectTool, breadcrumbNode }: ToolsOverviewProps) {
  const [toolsConfig, setToolsConfig] = useState<ToolItemConfig[]>(getToolsConfig());
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'tools' | 'categories'>('tools');
  // Default to the short placeholder so mobile never shows the clipped
  // long text, even before hydration; desktop upgrades after mount.
  const [isMobileViewport, setIsMobileViewport] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setToolsConfig(list));
    const handleUpdate = () => {
      setToolsConfig(getToolsConfig());
    };
    window.addEventListener('samaxon_tools_status_updated', handleUpdate);
    return () => window.removeEventListener('samaxon_tools_status_updated', handleUpdate);
  }, []);

  // Global Keyboard Listener for Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const visibleIds = useMemo(() => getVisibleToolIds(toolsConfig), [toolsConfig]);

  const allTools = useMemo(
    () => getAllCatalogTools().filter((tool) => visibleIds.has(tool.id)),
    [visibleIds]
  );

  const filteredTools = useMemo(() => {
    const rawQuery = searchQuery.toLowerCase().trim();
    if (!rawQuery && selectedCategory === 'all') return allTools;

    const terms = rawQuery.split(/\s+/).filter(Boolean);
    const matchesTerm = (text: string, term: string) => {
      const lower = text.toLowerCase();
      if (term.length <= 4) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(lower);
      }
      return lower.includes(term);
    };

    return allTools.filter((tool) => {
      if (selectedCategory !== 'all' && tool.categoryId !== selectedCategory) {
        return false;
      }
      if (terms.length > 0) {
        const haystack = [
          tool.name,
          tool.shortName,
          tool.description,
          tool.badge || '',
          ...(tool.featurePills || []),
        ].join(' ');
        return terms.every((term) => matchesTerm(haystack, term));
      }
      return true;
    });
  }, [allTools, selectedCategory, searchQuery]);

  const toolCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    TOOL_CATEGORIES.forEach((category) => {
      counts[category.id] = category.toolIds.filter((toolId) => visibleIds.has(toolId)).length;
    });
    return counts;
  }, [visibleIds]);

  const activeCategoryObj = useMemo(() => {
    if (selectedCategory === 'all') return null;
    return TOOL_CATEGORIES.find((c) => c.id === selectedCategory);
  }, [selectedCategory]);

  const viewModeItems = useMemo(
    () => [
      {
        id: 'tools' as const,
        label: `All Tools (${allTools.length})`,
        icon: <Cpu className="w-3.5 h-3.5 text-current" strokeWidth={1.85} />,
      },
      {
        id: 'categories' as const,
        label: `Categories (${TOOL_CATEGORIES.length})`,
        icon: <LayoutGrid className="w-3.5 h-3.5 text-current" strokeWidth={1.85} />,
      },
    ],
    [allTools.length]
  );

  const categoryTabItems = useMemo(
    () => [
      {
        id: 'all',
        label: 'All Tools',
        badge: (
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 inline-flex items-center justify-center leading-none ${
              selectedCategory === 'all'
                ? 'bg-[#5146D6]/12 text-[#5146D6] font-bold'
                : 'bg-white/75 text-[#5B6475]'
            }`}
          >
            {allTools.length}
          </span>
        ),
      },
      ...TOOL_CATEGORIES.map((cat) => {
        const count = toolCounts[cat.id] ?? cat.toolIds.length;
        const isActive = selectedCategory === cat.id;
        return {
          id: cat.id,
          label: cat.name,
          badge: (
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 inline-flex items-center justify-center leading-none ${
                isActive
                  ? 'bg-[#5146D6]/12 text-[#5146D6] font-bold'
                  : 'bg-white/75 text-[#5B6475]'
              }`}
            >
              {count}
            </span>
          ),
        };
      }),
    ],
    [allTools.length, toolCounts, selectedCategory]
  );

  return (
    <div className="text-left text-[#171A24]" id="tools-overview-workspace">
      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        initialCategory={selectedCategory}
      />

      {/* Edge-to-Edge Deep-Blue Tools Hub Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-7xl" innerClassName="lg:px-8 space-y-6">
        {breadcrumbNode && (
          <div className="pb-4 border-b border-white/[0.12]">{breadcrumbNode}</div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.12] text-white font-mono text-[11px] font-bold uppercase tracking-wider border border-white/[0.18]">
                <span className="w-5 h-5 rounded-full bg-white text-[#0B1940] inline-flex items-center justify-center shrink-0">
                  <Sparkles className="w-3 h-3" strokeWidth={2.2} />
                </span>
                <span>{`${allTools.length} Free Online Tools`}</span>
              </span>
              <span className="text-blue-100/80 text-xs hidden sm:inline font-medium">
                No Sign-Up Required · Free to Use
              </span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
              Free Web, SEO &amp; Utility Tools
            </h1>

            <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
              Practical utilities for founders, designers, and developers — image tools, PDF helpers, SEO and speed checks, and everyday calculators. File tools run inside your browser; website checks send the address to our server to fetch the public page.
            </p>
          </div>

          {/* View Mode Switcher (Single search bar lives in filter panel below) */}
          <div className="flex items-center min-w-0 max-w-full overflow-x-auto scrollbar-none pb-0.5">
            <SlidingPillTrack
              items={viewModeItems}
              activeId={viewMode}
              onChange={setViewMode}
              ariaLabel="Tools hub view mode"
              insetY={6}
              trackClassName="inline-flex rounded-full bg-white/[0.12] border border-white/[0.18] p-1.5 text-xs font-bold self-start sm:self-auto min-w-max"
              pillClassName="rounded-full bg-white shadow-[0_6px_14px_-4px_rgba(6,19,46,0.3)]"
              buttonClassName="px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold"
              activeButtonClassName="text-[#0B1940]"
              inactiveButtonClassName="text-white/80 hover:text-white"
            />
          </div>
        </div>
      </PageHeroBanner>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8 sm:space-y-10">
      {/* Primary Discovery Section */}
      {viewMode === 'tools' ? (
        <div className="space-y-6">
          {/* Controls Bar: Live Search & Zero-Glitch Sliding Category Filter Bar */}
          <div className="soft-bento-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              {/* Recessed live search input */}
              <div className="relative flex-1 max-w-lg">
                <Search className="w-4 h-4 text-[#5146D6] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isMobileViewport ? 'Search tools…' : `Filter ${allTools.length} tools by name, feature, or keyword...`}
                  aria-label={`Filter ${allTools.length} tools by name, feature, or keyword`}
                  className="soft-input w-full !pl-11 !pr-9 py-2.5 text-sm font-medium"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C95A6] hover:text-[#171A24] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Results count & reset */}
              <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
                <span className="text-[#4B5565] whitespace-nowrap">
                  <span>{`Showing ${filteredTools.length} of ${allTools.length} tools`}</span>
                </span>
                {(selectedCategory !== 'all' || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="text-xs text-[#5146D6] hover:underline cursor-pointer font-bold"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Bar — wraps cleanly on desktop/tablet, scrollable with fade hint on mobile */}
            <div className="relative">
              <div
                role="tablist"
                aria-label="Filter tools by category"
                className="p-1.5 rounded-[20px] bg-[#E9ECF1] shadow-[inset_0_2px_4px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.85)] flex items-center flex-wrap gap-1.5"
              >
                {categoryTabItems.map((item) => {
                  const isActive = selectedCategory === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(item.id)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 inline-flex items-center gap-2 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#171A24] shadow-[0_4px_12px_-2px_rgba(23,26,36,0.1)] border border-slate-900/[0.06]'
                          : 'text-[#4B5565] hover:text-[#171A24] hover:bg-white/60'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.badge}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Category Banner if filtered */}
          {activeCategoryObj && (
            <div className="soft-card-elevated p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-mono font-bold text-[#5146D6] uppercase text-[10px] tracking-wider block">
                  Category Filter Active
                </span>
                <h2 className="font-display font-bold text-base text-[#171A24]">
                  {activeCategoryObj.name}
                </h2>
                <p className="text-[#5B6475] mt-0.5">{activeCategoryObj.shortDescription}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="soft-pill-secondary self-start sm:self-center px-3.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                Show All Categories
              </button>
            </div>
          )}

          {/* Tool Cards Grid */}
          {filteredTools.length === 0 ? (
            <div className="soft-bento-card p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-900/[0.06] shadow-xs flex items-center justify-center mx-auto">
                <Terminal className="w-6 h-6 text-[#5146D6]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-[#171A24]">
                  No matching tools found
                </h3>
                <p className="text-xs text-[#5B6475] max-w-sm mx-auto">
                  No browser tools matched your filter "{searchQuery}". Try a different keyword or
                  reset filters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="soft-pill-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                Show All Tools
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onClick={() => {
                    onSelectTool?.(tool.id);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Categories View */
        <section aria-label="Tool Categories" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {TOOL_CATEGORIES.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                availableToolCount={toolCounts[category.id] ?? category.toolIds.length}
              />
            ))}
          </div>
        </section>
      )}

      {/* Supporting Architecture & Client-Side Sandbox Guarantee */}
      <section
        aria-label="Client-Side Privacy Guarantee"
        className="soft-bento-card p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white text-[#5146D6] flex items-center justify-center border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)] shrink-0">
              <Lock className="w-5 h-5" strokeWidth={1.85} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-display text-[#171A24]">
                Honest Privacy Handling
              </h3>
              <p className="text-xs text-[#5B6475] leading-relaxed">
                File and text tools run directly inside your browser. Website checks send the public address to our server to analyze it. Where saved snapshots or progress exist (Analyzer, Launch Readiness), they stay in your browser and can be cleared anytime.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white text-[#10B981] flex items-center justify-center border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)] shrink-0">
              <Zap className="w-5 h-5" strokeWidth={1.85} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-display text-[#171A24]">
                Fast &amp; Straightforward
              </h3>
              <p className="text-xs text-[#5B6475] leading-relaxed">
                Open any tool and start immediately with clear outputs, plain-language error messages, and direct downloads.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white text-[#0284C7] flex items-center justify-center border border-slate-900/[0.06] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.06)] shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.85} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-display text-[#171A24]">
                No Logins or Paywalls
              </h3>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                {`Open access to all ${allTools.length} live free tools with no watermarks and no accounts required.`}
              </p>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
