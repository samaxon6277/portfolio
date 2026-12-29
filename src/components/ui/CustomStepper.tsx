'use client';

import React from 'react';
import { Check } from 'lucide-react';

export interface StepItem {
  id: string | number;
  label: string;
  description?: string;
}

export interface CustomStepperProps {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
  allowStepClick?: boolean;
  className?: string;
}

export default function CustomStepper({
  steps,
  currentStep,
  onStepClick,
  allowStepClick = false,
  className = ''
}: CustomStepperProps) {
  return (
    <div className={`w-full ${className}`}>
      {/* Desktop & Tablet View */}
      <div className="hidden md:flex items-center justify-between relative">
        {/* Background recessed track line */}
        <div className="absolute left-6 right-6 top-4.5 -translate-y-1/2 h-1.5 rounded-full bg-[#E9ECF1] shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)] -z-0" />
        {/* Active progress fill */}
        <div
          className="absolute left-6 top-4.5 -translate-y-1/2 h-1.5 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] transition-all duration-300 -z-0"
          style={{
            width: `${Math.max(0, Math.min(100, (currentStep / Math.max(1, steps.length - 1)) * 100))}%`
          }}
        />

        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;
          const canClick = allowStepClick && (isCompleted || isCurrent);

          return (
            <button
              key={step.id}
              type="button"
              disabled={!canClick}
              onClick={() => canClick && onStepClick?.(idx)}
              className={`flex flex-col items-center group relative z-10 transition-transform ${
                canClick ? 'cursor-pointer hover:scale-105' : 'cursor-default'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all duration-200 ${
                  isCompleted
                    ? 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.35)] ring-4 ring-[#F6F7FA]'
                    : isCurrent
                    ? 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_10px_22px_-6px_rgba(99,85,232,0.38)] ring-4 ring-[#6355E8]/15'
                    : 'bg-white border border-slate-900/[0.08] text-[#8C96A8] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] ring-4 ring-[#F6F7FA]'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" strokeWidth={2.5} /> : idx + 1}
              </div>
              <div className="text-center mt-2.5 max-w-[120px]">
                <span
                  className={`block text-xs font-semibold truncate ${
                    isCurrent
                      ? 'text-[#171A24]'
                      : isCompleted
                      ? 'text-[#5B6475]'
                      : 'text-[#8C96A8]'
                  }`}
                >
                  {step.label}
                </span>
                {step.description && (
                  <span className="block text-[11px] text-[#8C96A8] truncate mt-0.5">
                    {step.description}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mobile Compact View */}
      <div className="flex md:hidden items-center justify-between bg-white border border-slate-900/[0.06] rounded-[18px] p-3.5 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white font-mono text-xs font-bold flex items-center justify-center shadow-[0_6px_14px_-3px_rgba(99,85,232,0.35)]">
            {currentStep + 1}
          </div>
          <div className="text-left">
            <div className="text-[11px] font-mono uppercase text-[#8C96A8]">
              Step {currentStep + 1} of {steps.length}
            </div>
            <div className="text-xs font-bold text-[#171A24]">
              {steps[currentStep]?.label}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentStep
                  ? 'w-6 bg-[#6355E8]'
                  : idx < currentStep
                  ? 'w-2.5 bg-[#10B981]'
                  : 'w-2 bg-[#E9ECF1]'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
