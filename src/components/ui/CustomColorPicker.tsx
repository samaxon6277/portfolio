'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_PRESETS = [
  '#6355E8',
  '#38BDF8',
  '#10B981',
  '#F59E0B',
  '#EF5B5B',
  '#EC4899',
  '#8B5CF6',
  '#06B6D4',
  '#171A24',
  '#5B6475',
  '#EEF0F4',
  '#FFFFFF',
];

export interface CustomColorPickerProps {
  label?: string;
  value: string;
  onChange: (hex: string) => void;
  presets?: string[];
  className?: string;
  placeholder?: string;
  allowTransparent?: boolean;
  onInvalidChange?: (isInvalid: boolean, rawValue: string) => void;
}

const HEX_PATTERN = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export default function CustomColorPicker({
  label,
  value,
  onChange,
  presets = DEFAULT_PRESETS,
  className = '',
  placeholder,
  allowTransparent = false,
  onInvalidChange,
}: CustomColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(value);
  const [isInvalid, setIsInvalid] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHexDraft(value);
    setIsInvalid(false);
    onInvalidChange?.(false, value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleHexInput = (val: string) => {
    setHexDraft(val);
    const trimmed = val.trim();
    const isTransparentOk = allowTransparent && trimmed.toLowerCase() === 'transparent';
    if (isTransparentOk || HEX_PATTERN.test(trimmed)) {
      setIsInvalid(false);
      onInvalidChange?.(false, trimmed);
      onChange(isTransparentOk ? 'transparent' : trimmed);
    } else {
      setIsInvalid(true);
      onInvalidChange?.(true, trimmed);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-[#171A24] mb-1.5 tracking-tight">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={label ? `Choose color for ${label}` : 'Choose color'}
          className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white border border-slate-900/[0.08] shadow-[0_4px_12px_-2px_rgba(23,26,36,0.06)] hover:border-[#6355E8]/40 transition-all cursor-pointer shrink-0"
        >
          <span
            className="w-6 h-6 rounded-xl border border-slate-900/15 shadow-inner block shrink-0"
            style={{ backgroundColor: value === 'transparent' ? undefined : value }}
          />
          <Palette className="w-3.5 h-3.5 text-[#6355E8]" />
        </button>

        <input
          type="text"
          value={hexDraft}
          onChange={(e) => handleHexInput(e.target.value)}
          placeholder={placeholder || value || '#000000'}
          aria-invalid={isInvalid}
          maxLength={12}
          className={`soft-input w-full px-3.5 py-2 text-xs font-mono font-bold uppercase text-[#171A24] ${
            isInvalid ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-200' : ''
          }`}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-2 z-50 w-64 p-3.5 rounded-2xl bg-white border border-slate-900/[0.08] shadow-[0_24px_48px_-12px_rgba(23,26,36,0.18)] space-y-3"
          >
            <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#5B6475] uppercase">
              <span>Soft-3D Swatches</span>
              <span className="text-[#6355E8]">{value.toUpperCase()}</span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {presets.map((preset) => {
                const isSelected = preset.toLowerCase() === value.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onChange(preset);
                      setHexDraft(preset);
                    }}
                    aria-label={`Select color ${preset}`}
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                      isSelected
                        ? 'border-[#6355E8] ring-2 ring-[#6355E8]/30'
                        : 'border-slate-900/15'
                    }`}
                    style={{ backgroundColor: preset }}
                  >
                    {isSelected && (
                      <Check
                        className={`w-3.5 h-3.5 ${
                          preset.toLowerCase() === '#ffffff' || preset.toLowerCase() === '#eef0f4'
                            ? 'text-[#171A24]'
                            : 'text-white'
                        }`}
                        strokeWidth={2.75}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
