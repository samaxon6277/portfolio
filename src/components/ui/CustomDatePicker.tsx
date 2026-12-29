'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CustomSelect from './CustomSelect';

export interface CustomDatePickerProps {
  id?: string;
  value: string; // yyyy-mm-dd or yyyy-mm-ddTHH:mm when withTime
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  withTime?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const pad = (n: number) => String(n).padStart(2, '0');
const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function parseValue(value: string): { date: Date | null; hour: number; minute: number } {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!m) return { date: null, hour: 9, minute: 0 };
  return {
    date: new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])),
    hour: m[4] ? Number(m[4]) : 9,
    minute: m[5] ? Number(m[5]) : 0,
  };
}

export default function CustomDatePicker({
  id, value, onChange, min, max, withTime = false,
  placeholder = 'Select date', className = '', ariaLabel, disabled = false,
}: CustomDatePickerProps) {
  const parsed = useMemo(() => parseValue(value), [value]);
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => (parsed.date ?? new Date()).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (parsed.date ?? new Date()).getMonth());
  const [geometry, setGeometry] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const todayISO = toISODate(new Date());
  const selectedISO = parsed.date ? toISODate(parsed.date) : '';

  const updateGeometry = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuH = withTime ? 430 : 360;
    const openUpward = window.innerHeight - rect.bottom < menuH && rect.top > menuH;
    const width = 300;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setGeometry({ top: openUpward ? rect.top - 6 : rect.bottom + 6, left, openUpward });
  }, [withTime]);

  useEffect(() => {
    if (!isOpen) return;
    updateGeometry();
    const onScroll = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) return;
      updateGeometry();
    };
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [isOpen, updateGeometry]);

  useEffect(() => {
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node | null;
      if (!t) return;
      if (!containerRef.current?.contains(t) && !menuRef.current?.contains(t)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, []);

  const emit = (dateISO: string, hour = parsed.hour, minute = parsed.minute) => {
    onChange(withTime ? `${dateISO}T${pad(hour)}:${pad(minute)}` : dateISO);
  };

  const pickDay = (iso: string) => {
    emit(iso);
    if (!withTime) setIsOpen(false);
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) list.push(`${viewYear}-${pad(viewMonth + 1)}-${pad(d)}`);
    return list;
  }, [viewYear, viewMonth]);

  const display = parsed.date
    ? `${parsed.date.getDate()} ${MONTHS[parsed.date.getMonth()].slice(0, 3)} ${parsed.date.getFullYear()}${
        withTime ? `, ${pad(parsed.hour)}:${pad(parsed.minute)}` : ''
      }`
    : '';

  const yearOptions = useMemo(() => {
    const now = new Date().getFullYear();
    const years: { value: string; label: string }[] = [];
    for (let y = now + 10; y >= now - 100; y--) years.push({ value: String(y), label: String(y) });
    return years;
  }, []);

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel || placeholder}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => {
          if (disabled) return;
          if (!isOpen) {
            const base = parsed.date ?? new Date();
            setViewYear(base.getFullYear());
            setViewMonth(base.getMonth());
            updateGeometry();
          }
          setIsOpen((v) => !v);
        }}
        onKeyDown={(e) => { if (e.key === 'Escape') setIsOpen(false); }}
        className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-[14px] text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer select-none transition-[background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.99] ${
          disabled
            ? 'bg-[#E9ECF1]/60 text-[#8C96A8] border border-slate-900/5 cursor-not-allowed opacity-60'
            : isOpen
            ? 'bg-white border border-[#5146D6] text-[#171A24] shadow-[0_0_0_3.5px_rgba(81,70,214,0.14)]'
            : 'bg-[#E9ECF1] hover:bg-[#F6F7FA] border border-slate-900/[0.06] hover:border-[#5146D6]/30 text-[#171A24] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.05),0_1px_0_0_rgba(255,255,255,0.85)]'
        }`}
      >
        <span className={display ? 'text-[#171A24] font-semibold' : 'text-[#8C96A8] font-normal'}>
          {display || placeholder}
        </span>
        <Calendar className={`w-4 h-4 shrink-0 ${isOpen ? 'text-[#5146D6]' : 'text-[#5B6475]'}`} strokeWidth={1.75} />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && geometry && (
              <motion.div
                ref={menuRef}
                role="dialog"
                aria-label="Choose date"
                initial={{ opacity: 0, y: geometry.openUpward ? 4 : -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: geometry.openUpward ? 4 : -4, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'fixed',
                  top: geometry.openUpward ? undefined : `${geometry.top}px`,
                  bottom: geometry.openUpward ? `${window.innerHeight - geometry.top}px` : undefined,
                  left: `${geometry.left}px`,
                  width: '300px',
                  maxWidth: 'calc(100vw - 16px)',
                  backgroundColor: '#FFFFFF',
                  transformOrigin: geometry.openUpward ? 'bottom center' : 'top center',
                  zIndex: 9995,
                }}
                data-lenis-prevent
                className="rounded-[18px] bg-white border border-slate-900/[0.10] shadow-[0_24px_48px_-10px_rgba(23,26,36,0.22),0_6px_16px_-3px_rgba(23,26,36,0.10)] p-3.5"
                onKeyDown={(e) => { if (e.key === 'Escape') setIsOpen(false); }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)}
                    className="w-8 h-8 rounded-full bg-[#E9ECF1] hover:bg-[#EDEBFD] text-[#5146D6] flex items-center justify-center cursor-pointer transition-colors">
                    <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                  </button>
                  <div className="flex items-center gap-1.5 flex-1 justify-center">
                    <CustomSelect
                      value={String(viewMonth)}
                      onChange={(v) => setViewMonth(Number(v))}
                      options={MONTHS.map((m, i) => ({ value: String(i), label: m }))}
                      className="!w-auto min-w-[118px]"
                    />
                    <CustomSelect
                      value={String(viewYear)}
                      onChange={(v) => setViewYear(Number(v))}
                      options={yearOptions}
                      searchable
                      className="!w-auto min-w-[86px]"
                    />
                  </div>
                  <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)}
                    className="w-8 h-8 rounded-full bg-[#E9ECF1] hover:bg-[#EDEBFD] text-[#5146D6] flex items-center justify-center cursor-pointer transition-colors">
                    <ChevronRight className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-0.5 mb-1">
                  {DAYS.map((d) => (
                    <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-[#8C96A8] py-1">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-0.5" role="grid">
                  {cells.map((iso, i) =>
                    iso === null ? (
                      <div key={`empty-${i}`} />
                    ) : (
                      (() => {
                        const dayNum = Number(iso.slice(8));
                        const isSelected = iso === selectedISO;
                        const isToday = iso === todayISO;
                        const outOfRange = (min && iso < min) || (max && iso > max);
                        return (
                          <button
                            key={iso}
                            type="button"
                            disabled={Boolean(outOfRange)}
                            aria-label={iso}
                            aria-pressed={isSelected}
                            onClick={() => pickDay(iso)}
                            className={`h-9 rounded-[10px] text-xs font-semibold flex items-center justify-center transition-[background-color,color,transform] duration-100 ${
                              outOfRange
                                ? 'text-[#C3C9D6] cursor-not-allowed'
                                : isSelected
                                ? 'bg-[linear-gradient(135deg,#6C60EB,#5146D6)] text-white shadow-[0_6px_14px_-4px_rgba(81,70,214,0.5)] cursor-pointer'
                                : isToday
                                ? 'bg-[#EDEBFD] text-[#3B2FD9] ring-1 ring-[#5146D6]/40 hover:bg-[#E2DEFC] cursor-pointer'
                                : 'text-[#171A24] hover:bg-[#F1F3F8] active:scale-95 cursor-pointer'
                            }`}
                          >
                            {dayNum}
                          </button>
                        );
                      })()
                    )
                  )}
                </div>

                {withTime && (
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-900/[0.06]">
                    <Clock className="w-4 h-4 text-[#5146D6] shrink-0" strokeWidth={1.75} />
                    <CustomSelect
                      value={String(parsed.hour)}
                      onChange={(v) => emit(selectedISO || todayISO, Number(v), parsed.minute)}
                      options={Array.from({ length: 24 }, (_, h) => ({ value: String(h), label: pad(h) }))}
                      className="flex-1"
                    />
                    <span className="font-bold text-[#5B6475]">:</span>
                    <CustomSelect
                      value={String(parsed.minute)}
                      onChange={(v) => emit(selectedISO || todayISO, parsed.hour, Number(v))}
                      options={Array.from({ length: 12 }, (_, i) => i * 5).concat(
                        [0,5,10,15,20,25,30,35,40,45,50,55].includes(parsed.minute) ? [] : [parsed.minute]
                      ).sort((a, b) => a - b).map((m) => ({ value: String(m), label: pad(m) }))}
                      className="flex-1"
                    />
                    <button type="button" onClick={() => setIsOpen(false)}
                      className="px-3.5 py-2 rounded-[12px] bg-[linear-gradient(135deg,#6C60EB,#5146D6)] text-white text-xs font-bold cursor-pointer active:scale-95 transition-transform">
                      Done
                    </button>
                  </div>
                )}

                <div className="flex justify-between mt-3 pt-2.5 border-t border-slate-900/[0.06]">
                  <button type="button" onClick={() => { onChange(''); setIsOpen(false); }}
                    className="text-xs font-semibold text-[#5B6475] hover:text-[#171A24] cursor-pointer px-2 py-1">
                    Clear
                  </button>
                  <button type="button" onClick={() => pickDay(todayISO)}
                    className="text-xs font-bold text-[#5146D6] hover:text-[#3B2FD9] cursor-pointer px-2 py-1">
                    Today
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
