'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  X,
  ArrowRight,
  Terminal,
  Sparkles,
  CornerDownLeft,
} from 'lucide-react';
import { getAllCatalogTools, getAllCategories } from '../../../data/toolsCatalog';
import { getToolsConfig, getVisibleToolIds } from '../../../utils/toolsConfig';
import { useScrollLock } from '../../../utils/useScrollLock';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  initialCategory = 'all',
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  useScrollLock(isOpen);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [toolsConfig, setToolsConfig] = useState(() => getToolsConfig());
  useEffect(() => {
    const sync = () => setToolsConfig(getToolsConfig());
    window.addEventListener('samaxon_tools_status_updated', sync);
    return () => window.removeEventListener('samaxon_tools_status_updated', sync);
  }, []);

  const allTools = useMemo(() => {
    const visibleIds = getVisibleToolIds(toolsConfig);
    return getAllCatalogTools().filter((t) => visibleIds.has(t.id));
  }, [toolsConfig]);
  const allCategories = useMemo(() => getAllCategories(), []);

  const filteredTools = useMemo(() => {
    let tools = allTools;
    if (selectedCategory !== 'all') {
      tools = tools.filter((t) => t.categoryId === selectedCategory);
    }
    if (!query.trim()) return tools.slice(0, 14);

    const q = query.toLowerCase().trim();
    return tools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortName.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.badge?.toLowerCase().includes(q) ||
          t.featurePills?.some((pill) => pill.toLowerCase().includes(q))
      )
      .slice(0, 16);
  }, [allTools, query, selectedCategory]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, selectedCategory]);

  useEffect(() => {
    if (isOpen) {
      setSelectedCategory(initialCategory || 'all');
      previousActiveElementRef.current = document.activeElement as HTMLElement | null;
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      if (previousActiveElementRef.current) {
        previousActiveElementRef.current.focus();
        previousActiveElementRef.current = null;
      }
    }
  }, [isOpen, initialCategory]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredTools.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(
          (prev) => (prev - 1 + (filteredTools.length || 1)) % (filteredTools.length || 1)
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredTools[selectedIndex]) {
          navigate(filteredTools[selectedIndex].route);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredTools, selectedIndex, navigate, onClose]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeItem = listRef.current.children[selectedIndex] as HTMLElement;
    if (activeItem) {
      activeItem.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const paletteNode = (
    <AnimatePresence>
      {isOpen && (
        <div
          data-lenis-prevent
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9990,
          }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 pb-6 overflow-hidden"
        >
          {/* Frosted Glass Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(23, 26, 36, 0.45)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
            }}
            className="fixed inset-0"
          />

          {/* Soft-3D Bento Dialog Container */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tool Command Palette"
            data-modal-dialog
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            style={{
              maxWidth: 'calc(100vw - 24px)',
              maxHeight: '82dvh',
              backgroundColor: '#F6F7FA',
              zIndex: 9991,
            }}
            className="relative w-full max-w-2xl bg-[#F6F7FA] rounded-3xl border border-white shadow-2xl overflow-hidden z-10 flex flex-col"
          >
            {/* Recessed Search Input Bar */}
            <div
              style={{ backgroundColor: '#FFFFFF' }}
              className="p-3.5 sm:p-4 border-b border-slate-900/[0.06] bg-white flex items-center gap-3 shrink-0"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-[#6355E8] absolute left-3.5 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tools by name or keyword..."
                  className="soft-input w-full pl-10 pr-9 py-2.5 text-sm font-medium"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear query"
                    className="absolute right-3 p-1 text-[#8C95A6] hover:text-[#171A24] rounded-md cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-2.5 py-1.5 text-[10px] font-mono font-bold bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] rounded-xl cursor-pointer shrink-0"
              >
                ESC
              </button>
            </div>

            {/* Quick Category Filter Chips */}
            <div className="px-4 py-2.5 bg-[#E9ECF1] border-b border-slate-900/[0.05] flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 rounded-full font-bold text-[11px] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#6355E8] text-white shadow-xs'
                    : 'bg-white text-[#5B6475] hover:text-[#171A24] border border-slate-900/[0.06]'
                }`}
              >
                All Tools ({allTools.length})
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-full font-bold text-[11px] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#6355E8] text-white shadow-xs'
                      : 'bg-white text-[#5B6475] hover:text-[#171A24] border border-slate-900/[0.06]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div
              ref={listRef}
              data-lenis-prevent
              data-modal-scroll
              style={{
                WebkitOverflowScrolling: 'touch',
                overscrollBehavior: 'contain',
              }}
              className="p-2.5 pb-4 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain space-y-1 sx-modal-scroll"
            >
              {filteredTools.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <Terminal className="w-8 h-8 text-[#8C95A6] mx-auto" />
                  <p className="text-sm font-bold text-[#171A24]">No matching tools found</p>
                  <p className="text-xs text-[#5B6475]">
                    Try searching for keywords like "svg", "regex", "pdf", "seo", or "invoice".
                  </p>
                </div>
              ) : (
                filteredTools.map((tool, index) => {
                  const isSelected = index === selectedIndex;
                  return (
                    <div
                      key={tool.id}
                      onClick={() => {
                        navigate(tool.route);
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-white text-[#171A24] shadow-[0_6px_16px_-4px_rgba(23,26,36,0.08)] border border-slate-900/[0.06]'
                          : 'hover:bg-white/60 text-[#5B6475]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-[#6355E8] text-white'
                              : 'bg-[#E9ECF1] text-[#6355E8]'
                          }`}
                        >
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-display font-bold text-sm text-[#171A24] truncate">
                              {tool.name}
                            </h4>
                            <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.2 rounded-full bg-[#E9ECF1] text-[#6355E8]">
                              {tool.badge || 'STUDIO'}
                            </span>
                          </div>
                          <p className="text-xs text-[#5B6475] truncate">{tool.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isSelected && (
                          <div className="hidden sm:flex items-center gap-1 text-[10px] font-mono text-[#6355E8] font-bold">
                            <span>Launch</span>
                            <CornerDownLeft className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <ArrowRight
                          className={`w-4 h-4 ${
                            isSelected ? 'text-[#6355E8]' : 'text-[#8C95A6]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div
              style={{ backgroundColor: '#FFFFFF' }}
              className="px-4 py-3 bg-white border-t border-slate-900/[0.06] flex items-center justify-between text-[11px] font-mono text-[#5B6475] shrink-0"
            >
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded-md bg-[#E9ECF1] text-[#171A24] font-bold">
                    ↑
                  </kbd>
                  <kbd className="px-1.5 py-0.5 rounded-md bg-[#E9ECF1] text-[#171A24] font-bold">
                    ↓
                  </kbd>
                  <span>to navigate</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded-md bg-[#E9ECF1] text-[#171A24] font-bold">
                    ↵
                  </kbd>
                  <span>to launch</span>
                </span>
              </div>
              <span className="text-[#059669] font-bold">Free · No Sign-Up</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(paletteNode, document.body);
  }
  return paletteNode;
};
