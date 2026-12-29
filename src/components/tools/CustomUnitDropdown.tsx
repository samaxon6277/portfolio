'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface UnitOption {
  id: string;
  name: string;
  toBase: number;
}

interface CustomUnitDropdownProps {
  label: string;
  selectedId: string;
  options: UnitOption[];
  onSelect: (id: string) => void;
  variant?: 'dark' | 'light';
}

export default function CustomUnitDropdown({
  selectedId,
  options,
  onSelect,
}: CustomUnitDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedUnit = options.find((o) => o.id === selectedId) || options[0];

  const filteredOptions = options.filter(
    (o) =>
      o.name.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Soft-3D Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-900/[0.06] hover:border-[#6355E8]/40 text-[#171A24] transition-all cursor-pointer select-none text-left shadow-[0_4px_12px_-2px_rgba(23,26,36,0.05)]"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold uppercase bg-[#6355E8]/10 text-[#6355E8]">
            {selectedUnit?.id}
          </span>
          <span className="font-semibold text-sm text-[#171A24] truncate">
            {selectedUnit?.name}
          </span>
        </div>

        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-[#6355E8]' : 'text-[#8C95A6]'
          }`}
        />
      </button>

      {/* Soft-3D Dropdown Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 top-full mt-2 z-50 bg-white border border-slate-900/[0.08] rounded-2xl shadow-[0_24px_48px_-12px_rgba(23,26,36,0.18)] p-2.5 space-y-2"
          >
            {options.length > 5 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6355E8]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search unit..."
                  className="soft-input w-full pl-8 pr-7 py-1.5 text-xs font-medium"
                  autoFocus
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C95A6] hover:text-[#171A24]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            <div
              data-lenis-prevent
              className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar"
            >
              {filteredOptions.length === 0 ? (
                <div className="py-4 text-center text-xs text-[#8C95A6]">
                  No matching unit found
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.id === selectedId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSelect(opt.id);
                        setIsOpen(false);
                        setSearch('');
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer text-left ${
                        isSelected
                          ? 'bg-[#6355E8]/10 text-[#6355E8] font-bold'
                          : 'text-[#171A24] hover:bg-[#F6F7FA]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold ${
                            isSelected
                              ? 'bg-[#6355E8] text-white'
                              : 'bg-[#E9ECF1] text-[#5B6475]'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span>{opt.name}</span>
                      </div>

                      {isSelected && <Check className="w-3.5 h-3.5 text-[#6355E8] stroke-[2.5]" />}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
