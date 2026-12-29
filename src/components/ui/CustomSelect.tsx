'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface SelectOption<T = string> {
  value: T;
  label: string;
  description?: string;
  sublabel?: string;
  badge?: string;
  group?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface CustomSelectProps<T = string> {
  id?: string;
  label?: string;
  options: (string | SelectOption<T>)[];
  value: T;
  onChange: (value: T) => void;
  placeholder?: string;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  dark?: boolean;
  error?: string;
  className?: string;
  required?: boolean;
  description?: string;
}

interface DropdownGeometry {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  openUpward: boolean;
}

export default function CustomSelect<T = string>({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  searchable = false,
  clearable = false,
  disabled = false,
  error,
  className = '',
  required = false,
  description,
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [geometry, setGeometry] = useState<DropdownGeometry | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const portalMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Normalize string | SelectOption<T> into SelectOption<T>[]
  const normalizedOptions: SelectOption<T>[] = React.useMemo(() => {
    return options.map((opt) =>
      typeof opt === 'string'
        ? ({ value: opt as unknown as T, label: opt } as SelectOption<T>)
        : opt
    );
  }, [options]);

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  const filteredOptions = searchable
    ? normalizedOptions.filter(
        (opt) =>
          opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (opt.description && opt.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (opt.sublabel && opt.sublabel.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (opt.group && opt.group.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : normalizedOptions;

  // Group options if any have a group property
  const groupedOptions = React.useMemo(() => {
    const groups: Record<string, SelectOption<T>[]> = {};
    filteredOptions.forEach((opt) => {
      const groupName = opt.group || '';
      if (!groups[groupName]) groups[groupName] = [];
      groups[groupName].push(opt);
    });
    return groups;
  }, [filteredOptions]);

  const updateDropdownGeometry = useCallback(() => {
    if (!triggerRef.current || typeof window === 'undefined') return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const spaceBelow = viewportHeight - rect.bottom - 20;
    const spaceAbove = rect.top - 20;
    const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;
    const available = openUpward ? spaceAbove - 12 : spaceBelow - 12;
    const maxHeight = Math.max(150, Math.min(320, available));

    const clampedWidth = Math.min(Math.max(rect.width, 180), viewportWidth - 16);
    const clampedLeft = Math.max(8, Math.min(rect.left, viewportWidth - clampedWidth - 8));

    setGeometry({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: clampedLeft,
      width: clampedWidth,
      maxHeight,
      openUpward,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updateDropdownGeometry();

    const handleScrollOrResize = (e: Event) => {
      // If user scrolls inside the dropdown list itself, just keep geometry synced
      if (portalMenuRef.current && e.target instanceof Node && portalMenuRef.current.contains(e.target)) {
        return;
      }
      updateDropdownGeometry();
    };

    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    window.addEventListener('scroll', handleScrollOrResize, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, { capture: true });
    };
  }, [isOpen, updateDropdownGeometry]);

  useEffect(() => {
    const handlePointerDownOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      const inTrigger = containerRef.current?.contains(target);
      const inPortal = portalMenuRef.current?.contains(target);
      if (!inTrigger && !inPortal) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
    };
  }, []);

  useEffect(() => {
    if (isOpen && searchable) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
    if (isOpen) {
      const currentIdx = filteredOptions.findIndex((opt) => opt.value === value);
      setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
    }
  }, [isOpen, searchable, value, filteredOptions.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        updateDropdownGeometry();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        break;
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(1, filteredOptions.length));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(
          (prev) =>
            (prev - 1 + Math.max(1, filteredOptions.length)) % Math.max(1, filteredOptions.length)
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
          const opt = filteredOptions[activeIndex];
          if (!opt.disabled) {
            onChange(opt.value);
            setIsOpen(false);
            setSearchQuery('');
          }
        }
        break;
    }
  };

  const toggleOpen = () => {
    if (disabled) return;
    if (!isOpen) {
      updateDropdownGeometry();
      setIsOpen(true);
    } else {
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <div
      className={`w-full text-left relative ${isOpen ? 'z-50' : 'z-10'} ${className}`}
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#171A24] tracking-tight mb-1.5"
        >
          {label} {required && <span className="text-[#5146D6]">*</span>}
        </label>
      )}

      {description && !label && (
        <p className="text-xs text-[#5B6475] mb-1.5">{description}</p>
      )}

      {/* Tactile Soft-3D Trigger Button */}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={toggleOpen}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-[14px] text-left text-xs font-semibold transition-all duration-150 active:scale-[0.99] flex items-center justify-between gap-2 cursor-pointer select-none ${
          disabled
            ? 'bg-[#E9ECF1]/60 text-[#8C96A8] border border-slate-900/5 cursor-not-allowed opacity-60'
            : error
            ? 'bg-white border border-rose-400 text-[#171A24] shadow-[0_0_0_3px_rgba(244,63,94,0.12)]'
            : isOpen
            ? 'bg-white border border-[#5146D6] text-[#171A24] shadow-[0_0_0_3.5px_rgba(81,70,214,0.14),0_10px_24px_-6px_rgba(23,26,36,0.06)]'
            : 'bg-[#E9ECF1] hover:bg-[#F6F7FA] border border-slate-900/[0.06] hover:border-[#5146D6]/30 text-[#171A24] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.05),0_1px_0_0_rgba(255,255,255,0.85)]'
        }`}
      >
        <div className="min-w-0 flex-1 flex items-center gap-2 truncate">
          {selectedOption ? (
            <>
              {selectedOption.icon && (
                <span className="shrink-0 text-[#5146D6]">{selectedOption.icon}</span>
              )}
              <span className="text-[#171A24] font-semibold truncate">{selectedOption.label}</span>
              {selectedOption.badge && (
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold uppercase rounded-full badge-tint-indigo">
                  {selectedOption.badge}
                </span>
              )}
            </>
          ) : (
            <span className="text-[#8C96A8] font-normal">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange('' as unknown as T);
              }}
              className="p-0.5 rounded-full hover:bg-slate-200/70 text-[#8C96A8] hover:text-[#171A24] transition-colors"
              aria-label="Clear selection"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-[#5B6475] transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-[#5146D6]' : ''
            }`}
            strokeWidth={1.75}
          />
        </div>
      </button>

      {/* Portaled 100% Opaque #FFFFFF Floating Elevated Dropdown Menu (Never clipped or bled-through inside modals) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && geometry && (
              <motion.div
                ref={portalMenuRef}
                initial={{ opacity: 0, y: geometry.openUpward ? 4 : -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: geometry.openUpward ? 4 : -4, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'fixed',
                  top: geometry.openUpward ? undefined : `${geometry.top}px`,
                  bottom: geometry.openUpward
                    ? `${window.innerHeight - geometry.top}px`
                    : undefined,
                  left: `${geometry.left}px`,
                  width: `${geometry.width}px`,
                  backgroundColor: '#FFFFFF',
                  transformOrigin: geometry.openUpward ? 'bottom center' : 'top center',
                  zIndex: 9995,
                }}
                data-lenis-prevent
                className="rounded-[18px] bg-[#FFFFFF] border border-slate-900/[0.10] shadow-[0_24px_48px_-10px_rgba(23,26,36,0.22),0_6px_16px_-3px_rgba(23,26,36,0.10)] overflow-hidden will-change-[transform,opacity]"
                role="listbox"
              >
                {/* Optional Search Bar */}
                {(searchable || normalizedOptions.length > 8) && (
                  <div className="p-2.5 border-b border-slate-900/[0.06] bg-[#F6F7FA] flex items-center gap-2">
                    <Search
                      className="w-3.5 h-3.5 text-[#8C96A8] ml-1.5 shrink-0"
                      strokeWidth={1.75}
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter options..."
                      className="w-full text-xs bg-transparent border-none shadow-none focus:ring-0 focus:shadow-none text-[#171A24] placeholder-[#8C96A8] outline-none py-1 px-1"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-[#8C96A8] hover:text-[#171A24] p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    )}
                  </div>
                )}

                {/* Options List */}
                <div
                  data-lenis-prevent
                  style={{ maxHeight: `${geometry.maxHeight}px` }}
                  className="overflow-y-auto overscroll-contain touch-pan-y p-1.5 pb-3 scroll-pb-3 space-y-0.5 bg-[#FFFFFF]"
                >
                  {filteredOptions.length === 0 ? (
                    <div className="py-6 px-3 text-center text-xs text-[#8C96A8] bg-[#FFFFFF]">
                      No matching options found
                    </div>
                  ) : (
                    Object.entries(groupedOptions).map(([groupName, groupOpts]) => (
                      <div key={groupName || 'default'} className="space-y-0.5 bg-[#FFFFFF]">
                        {groupName && (
                          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C96A8]">
                            {groupName}
                          </div>
                        )}
                        {groupOpts.map((opt) => {
                          const isSelected = opt.value === value;
                          const flatIdx = filteredOptions.findIndex((o) => o.value === opt.value);
                          const isFocused = flatIdx === activeIndex;
                          const helperText = opt.description || opt.sublabel;

                          return (
                            <button
                              key={String(opt.value)}
                              type="button"
                              disabled={opt.disabled}
                              onClick={() => {
                                if (!opt.disabled) {
                                  onChange(opt.value);
                                  setIsOpen(false);
                                  setSearchQuery('');
                                }
                              }}
                              role="option"
                              aria-selected={isSelected}
                              className={`w-full px-3 py-2.5 rounded-[12px] text-left transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer ${
                                opt.disabled
                                  ? 'opacity-40 cursor-not-allowed bg-[#FFFFFF]'
                                  : isSelected
                                  ? 'bg-[#EDEBFD] text-[#3B2FD9] font-semibold'
                                  : isFocused
                                  ? 'bg-[#F1F3F8] text-[#171A24]'
                                  : 'bg-[#FFFFFF] text-[#171A24] hover:bg-[#F6F7FA]'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  {opt.icon && (
                                    <span
                                      className={
                                        isSelected ? 'text-[#5146D6]' : 'text-[#5B6475]'
                                      }
                                    >
                                      {opt.icon}
                                    </span>
                                  )}
                                  <span className="text-xs font-semibold break-words leading-snug">
                                    {opt.label}
                                  </span>
                                  {opt.badge && (
                                    <span
                                      className={`px-2 py-0.5 text-[10px] font-mono font-semibold uppercase rounded-full shrink-0 ${
                                        isSelected
                                          ? 'bg-[#5146D6] text-white'
                                          : 'bg-[#E9ECF1] text-[#5B6475]'
                                      }`}
                                    >
                                      {opt.badge}
                                    </span>
                                  )}
                                </div>
                                {helperText && (
                                  <p
                                    className={`text-[11px] truncate mt-0.5 ${
                                      isSelected ? 'text-[#3B2FD9]/80' : 'text-[#5B6475]'
                                    }`}
                                  >
                                    {helperText}
                                  </p>
                                )}
                              </div>

                              {isSelected && (
                                <Check
                                  className="w-4 h-4 text-[#5146D6] shrink-0"
                                  strokeWidth={2.25}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Error or Helper Text */}
      {error && <p className="mt-1.5 text-[11px] font-medium text-rose-600">{error}</p>}
      {description && label && !error && (
        <p className="mt-1.5 text-[11px] text-[#5B6475]">{description}</p>
      )}
    </div>
  );
}
