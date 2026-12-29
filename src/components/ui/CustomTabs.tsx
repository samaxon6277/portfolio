'use client';

import React from 'react';
import { useSlidingPill, SlidingPillIndicator } from './SlidingPillTrack';

export interface TabOption<T = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface CustomTabsProps<T = string> {
  tabs: TabOption<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  variant?: 'pills' | 'underline' | 'boxed';
  className?: string;
}

export default function CustomTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  variant = 'pills',
  className = '',
}: CustomTabsProps<T>) {
  const { trackRef, registerItem, pill } = useSlidingPill<T>(activeTab, [tabs.length, variant]);

  if (variant === 'underline') {
    return (
      <div
        data-lenis-prevent
        className={`border-b border-slate-900/[0.08] overflow-x-auto scrollbar-none ${className}`}
      >
        <div ref={trackRef} role="tablist" className="relative flex items-center gap-6 min-w-max">
          {/* Locked bottom horizontal sliding underline indicator */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-[#5146D6] z-0 will-change-[transform,width]"
            style={{
              width: `${pill.width}px`,
              opacity: pill.visible ? 1 : 0,
              transform: `translate3d(${pill.left}px, 0, 0)`,
              transition: pill.ready
                ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
          />

          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={registerItem(tab.id)}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={tab.disabled}
                onClick={() => onChange(tab.id)}
                className={`pb-3 relative z-10 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                  tab.disabled
                    ? 'text-[#8C96A8]/50 cursor-not-allowed'
                    : isActive
                    ? 'text-[#171A24]'
                    : 'text-[#5B6475] hover:text-[#171A24]'
                }`}
              >
                {tab.icon && <span className="w-3.5 h-3.5">{tab.icon}</span>}
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold tabular-nums ${
                      isActive
                        ? 'bg-[#5146D6]/12 text-[#5146D6]'
                        : 'bg-[#E9ECF1] text-[#5B6475]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      role="tablist"
      data-lenis-prevent
      className={`relative p-1.5 bg-[#E9ECF1] rounded-full inline-flex items-center gap-1.5 border border-white/90 shadow-[inset_0_2px_4px_rgba(23,26,36,0.06),0_1px_0_rgba(255,255,255,0.9)] overflow-x-auto scrollbar-none ${className}`}
    >
      <SlidingPillIndicator
        pill={pill}
        insetY={6}
        className="rounded-full bg-white shadow-[0_4px_12px_-2px_rgba(23,26,36,0.10),inset_0_1.5px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06]"
      />

      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={registerItem(tab.id)}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={`relative z-10 px-4 py-2 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap select-none ${
              tab.disabled
                ? 'text-[#8C96A8]/50 cursor-not-allowed'
                : isActive
                ? 'text-[#171A24] font-bold'
                : 'text-[#5B6475] hover:text-[#171A24]'
            }`}
          >
            {tab.icon && (
              <span className={`w-3.5 h-3.5 ${isActive ? 'text-[#5146D6]' : 'text-[#5B6475]'}`}>
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold tabular-nums ${
                  isActive
                    ? 'bg-[#5146D6]/12 text-[#5146D6]'
                    : 'bg-white/75 text-[#5B6475]'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
