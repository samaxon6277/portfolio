'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EASING } from '../../utils/motion';
import { useScrollLock } from '../../utils/useScrollLock';

export interface CustomModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
  showCloseButton?: boolean;
}

export default function CustomModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 'lg',
  showCloseButton = true,
}: CustomModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      previouslyFocusedElement.current = document.activeElement as HTMLElement;

      setTimeout(() => {
        const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable && focusable.length > 0) {
          focusable[0].focus();
        }
      }, 50);
    } else {
      if (previouslyFocusedElement.current) {
        previouslyFocusedElement.current.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
  }[maxWidth];

  const modalNode = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASING.outQuint }}
          data-lenis-prevent
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9990,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            ref={modalRef}
            data-modal-dialog
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={EASING.springTactile}
            style={{
              maxWidth: 'calc(100vw - 20px)',
              maxHeight: '88dvh',
              backgroundColor: '#F6F7FA',
              zIndex: 9991,
            }}
            className={`w-full ${maxWidthClass} bg-[#F6F7FA] rounded-3xl shadow-2xl border border-white overflow-hidden flex flex-col`}
          >
            {/* Header */}
            <div
              style={{ backgroundColor: '#FFFFFF' }}
              className="px-5 sm:px-6 py-4 border-b border-slate-900/[0.06] flex items-center justify-between gap-4 bg-white shrink-0"
            >
              <div className="min-w-0 flex-1 text-left">
                <h3 id="custom-modal-title" className="font-display text-base font-bold text-[#171A24] truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-[#5B6475] mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-[#E9ECF1] hover:bg-[#dfe3eb] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" strokeWidth={1.85} />
                </button>
              )}
            </div>

            {/* Content Body */}
            <div
              data-lenis-prevent
              data-modal-scroll
              style={{
                WebkitOverflowScrolling: 'touch',
                overscrollBehavior: 'contain',
              }}
              className="p-5 sm:p-6 overflow-y-auto overflow-x-hidden overscroll-contain flex-1 text-[#171A24] text-xs leading-relaxed space-y-4"
            >
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div
                style={{ backgroundColor: '#FFFFFF' }}
                className="px-6 py-3.5 border-t border-slate-900/[0.06] bg-white flex items-center justify-end gap-3 shrink-0"
              >
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalNode, document.body);
  }
  return modalNode;
}
