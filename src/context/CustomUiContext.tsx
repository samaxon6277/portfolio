'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  X,
  HelpCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useScrollLock } from '../utils/useScrollLock';
import { COOKIE_BANNER_EVENT } from '../components/CookieConsent';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastUndoAction {
  label?: string;
  onUndo: () => void;
}

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  type: ToastType;
  duration?: number;
  undoAction?: ToastUndoAction;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'gold' | 'info' | 'warning';
  type?: 'danger' | 'gold' | 'info' | 'warning';
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

export interface AlertOptions {
  title: string;
  message: string;
  buttonText?: string;
  variant?: 'success' | 'error' | 'warning' | 'info';
  type?: 'success' | 'error' | 'warning' | 'info';
  onClose?: () => void;
}

export interface PromptOptions {
  title: string;
  message?: string;
  placeholder?: string;
  defaultValue?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: (val: string) => void | Promise<void>;
  onCancel?: () => void;
}

export interface CustomUiContextValue {
  showToast: (
    message: string,
    type?: ToastType,
    title?: string,
    duration?: number,
    undoAction?: ToastUndoAction
  ) => void;
  confirmDialog: (options: ConfirmOptions) => Promise<boolean>;
  showConfirm: (options: ConfirmOptions) => Promise<boolean>;
  alertModal: (options: AlertOptions) => Promise<void>;
  showAlert: (options: AlertOptions) => Promise<void>;
  promptModal: (options: PromptOptions) => Promise<string | null>;
  showPrompt: (options: PromptOptions) => Promise<string | null>;
}

const CustomUiContext = createContext<CustomUiContextValue | undefined>(undefined);

export const useCustomUi = (): CustomUiContextValue => {
  const context = useContext(CustomUiContext);
  if (!context) {
    throw new Error('useCustomUi must be used within a CustomUiProvider');
  }
  return context;
};

export const CustomUiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [cookieBarVisible, setCookieBarVisible] = useState<boolean>(() =>
    typeof window !== 'undefined' ? Boolean((window as any).__samaxonCookieBannerVisible) : false
  );

  useEffect(() => {
    const handleCookieChange = (e: Event) => {
      const detail = (e as CustomEvent<{ visible?: boolean }>).detail;
      setCookieBarVisible(Boolean(detail?.visible));
    };
    window.addEventListener(COOKIE_BANNER_EVENT, handleCookieChange);
    return () => window.removeEventListener(COOKIE_BANNER_EVENT, handleCookieChange);
  }, []);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    options: ConfirmOptions;
  } | null>(null);
  const confirmResolverRef = useRef<((val: boolean) => void) | null>(null);

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    options: AlertOptions;
  } | null>(null);
  const alertResolverRef = useRef<(() => void) | null>(null);

  const [promptState, setPromptState] = useState<{
    isOpen: boolean;
    options: PromptOptions;
    value: string;
  } | null>(null);
  const promptResolverRef = useRef<((val: string | null) => void) | null>(null);

  useScrollLock(Boolean(confirmState?.isOpen || alertState?.isOpen || promptState?.isOpen));

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      type: ToastType = 'info',
      title?: string,
      duration = 4500,
      undoAction?: ToastUndoAction
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const resolvedDuration = undoAction && duration < 5000 ? 5000 : duration;
      setToasts((prev) => [
        ...prev,
        { id, title, message, type, duration: resolvedDuration, undoAction },
      ]);

      if (resolvedDuration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, resolvedDuration);
      }
    },
    [removeToast]
  );

  // Browser-default validation bubbles are banned site-wide: intercept every
  // native `invalid` event, show a custom toast + ring, focus the field.
  useEffect(() => {
    let lastShown = 0;
    const onInvalid = (e: Event) => {
      e.preventDefault();
      const el = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (!el || typeof el.focus !== 'function') return;
      el.classList.add('sx-invalid-field');
      const clear = () => el.classList.remove('sx-invalid-field');
      el.addEventListener('input', clear, { once: true });
      el.addEventListener('change', clear, { once: true });
      const now = Date.now();
      if (now - lastShown > 1200) {
        lastShown = now;
        const label =
          el.getAttribute('aria-label') ||
          el.getAttribute('placeholder') ||
          (el.id ? document.querySelector(`label[for="${el.id}"]`)?.textContent?.replace('*', '').trim() : '') ||
          'This field';
        const validity = (el as HTMLInputElement).validity;
        const message = validity?.valueMissing
          ? `${label} is required. Please fill it in.`
          : validity?.typeMismatch
          ? `${label} doesn't look right. Please check it.`
          : `Please check ${label}.`;
        showToast(message, 'error', 'One small thing');
        setTimeout(() => { try { el.focus({ preventScroll: false }); } catch { el.focus(); } }, 60);
      }
    };
    document.addEventListener('invalid', onInvalid, true);
    return () => document.removeEventListener('invalid', onInvalid, true);
  }, [showToast]);

  const confirmDialog = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmState({ isOpen: true, options });
    });
  }, []);

  const handleConfirmClose = (result: boolean) => {
    const currentOpts = confirmState?.options;
    setConfirmState(null);
    if (result && currentOpts?.onConfirm) {
      currentOpts.onConfirm();
    } else if (!result && currentOpts?.onCancel) {
      currentOpts.onCancel();
    }
    if (confirmResolverRef.current) {
      confirmResolverRef.current(result);
      confirmResolverRef.current = null;
    }
  };

  const alertModal = useCallback((options: AlertOptions): Promise<void> => {
    return new Promise((resolve) => {
      alertResolverRef.current = resolve;
      setAlertState({
        isOpen: true,
        options: {
          ...options,
          variant: options.variant || options.type || 'info',
        },
      });
    });
  }, []);

  const handleAlertClose = () => {
    const currentOpts = alertState?.options;
    setAlertState(null);
    if (currentOpts?.onClose) {
      currentOpts.onClose();
    }
    if (alertResolverRef.current) {
      alertResolverRef.current();
      alertResolverRef.current = null;
    }
  };

  const promptModal = useCallback((options: PromptOptions): Promise<string | null> => {
    return new Promise((resolve) => {
      promptResolverRef.current = resolve;
      setPromptState({
        isOpen: true,
        options,
        value: options.defaultValue || '',
      });
    });
  }, []);

  const handlePromptClose = (result: string | null) => {
    const currentOpts = promptState?.options;
    setPromptState(null);
    if (result !== null && currentOpts?.onConfirm) {
      currentOpts.onConfirm(result);
    } else if (result === null && currentOpts?.onCancel) {
      currentOpts.onCancel();
    }
    if (promptResolverRef.current) {
      promptResolverRef.current(result);
      promptResolverRef.current = null;
    }
  };

  return (
    <CustomUiContext.Provider
      value={{
        showToast,
        confirmDialog,
        showConfirm: confirmDialog,
        alertModal,
        showAlert: alertModal,
        promptModal,
        showPrompt: promptModal,
      }}
    >
      {children}

      {/* 1. GLOBAL TOAST NOTIFICATION STACK (Bottom-left on desktop, clear of top navbar, right tabs & bottom-right Ask Desk pill) */}
      <div
        aria-live="polite"
        style={{ marginBottom: cookieBarVisible ? '5.5rem' : 'env(safe-area-inset-bottom, 0px)' }}
        className="fixed bottom-4 sm:bottom-6 left-4 right-4 sm:right-auto sm:left-6 sm:w-full sm:max-w-sm z-[9999] flex flex-col gap-2.5 pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const iconMap = {
              success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" strokeWidth={2} />,
              error: <XCircle className="w-5 h-5 text-rose-500 shrink-0" strokeWidth={2} />,
              warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" strokeWidth={2} />,
              info: <Sparkles className="w-5 h-5 text-[#5146D6] shrink-0" strokeWidth={2} />,
            };

            const accentPillMap = {
              success: 'bg-emerald-50 border-emerald-200/80',
              error: 'bg-rose-50 border-rose-200/80',
              warning: 'bg-amber-50 border-amber-200/80',
              info: 'bg-[#5146D6]/10 border-[#5146D6]/20',
            };

            const progressBarColorMap = {
              success: 'bg-[#10B981]',
              error: 'bg-[#EF5B5B]',
              warning: 'bg-[#F59E0B]',
              info: 'bg-[#5146D6]',
            };

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden pointer-events-auto flex items-start gap-3.5 p-4 rounded-[18px] bg-white border border-slate-900/[0.08] text-[#171A24] shadow-[0_18px_36px_-8px_rgba(23,26,36,0.12),0_4px_10px_-2px_rgba(23,26,36,0.05),inset_0_1px_0_0_rgba(255,255,255,1)]"
              >
                <div className={`w-9 h-9 rounded-[12px] border flex items-center justify-center shrink-0 ${accentPillMap[toast.type]}`}>
                  {iconMap[toast.type]}
                </div>
                <div className="flex-1 min-w-0 text-left pt-0.5">
                  {toast.title && (
                    <h5 className="text-xs font-bold text-[#171A24] tracking-tight mb-0.5">
                      {toast.title}
                    </h5>
                  )}
                  <p className="text-xs text-[#5B6475] leading-relaxed break-words">
                    {toast.message}
                  </p>
                  {toast.undoAction && (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          toast.undoAction?.onUndo();
                          removeToast(toast.id);
                        }}
                        className="px-3.5 py-1 rounded-full text-[11px] font-semibold text-[#3B2FD9] bg-[#5146D6]/10 hover:bg-[#5146D6]/16 border border-[#5146D6]/20 transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] active:scale-[0.97] cursor-pointer"
                      >
                        {toast.undoAction.label || 'Undo'}
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="w-7 h-7 rounded-full bg-[#E9ECF1]/70 hover:bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Close notification"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.85} />
                </button>
                {toast.duration && toast.duration > 0 && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left' }}
                    className={`absolute bottom-0 left-0 right-0 h-[2.5px] ${progressBarColorMap[toast.type]}`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 2. CUSTOM CONFIRMATION MODAL (Tactile Soft-3D Bento Dialog with Destructive Safety Separation) */}
      <AnimatePresence>
        {confirmState?.isOpen && (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/25 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md bg-[#F6F7FA] rounded-[24px] shadow-[0_24px_48px_-12px_rgba(23,26,36,0.16),0_4px_12px_-2px_rgba(23,26,36,0.06),inset_0_1.5px_0_0_rgba(255,255,255,0.95)] border border-white/90 overflow-hidden text-left"
              role="alertdialog"
              aria-modal="true"
            >
              <div className="p-6 space-y-4 bg-white">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 ${
                      confirmState.options.variant === 'danger'
                        ? 'bg-rose-50 text-rose-600 border border-rose-200/80'
                        : 'bg-[#5146D6]/10 text-[#5146D6] border border-[#5146D6]/20'
                    }`}
                  >
                    {confirmState.options.variant === 'danger' ? (
                      <Trash2 className="w-5 h-5" strokeWidth={1.85} />
                    ) : (
                      <HelpCircle className="w-5 h-5" strokeWidth={1.85} />
                    )}
                  </div>
                  <div className="space-y-1 flex-1">
                    <h3 className="font-display text-base font-bold text-[#171A24]">
                      {confirmState.options.title}
                    </h3>
                    <p className="text-xs text-[#5B6475] leading-relaxed">
                      {confirmState.options.message}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#F6F7FA] border-t border-slate-900/[0.06] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleConfirmClose(false)}
                  className="mr-auto min-h-[42px] px-5 py-2.5 rounded-full text-xs font-semibold text-[#5B6475] bg-white hover:bg-[#FAFBFD] border border-slate-900/[0.08] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.04)] transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] active:scale-[0.97] cursor-pointer"
                >
                  {confirmState.options.cancelText || 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmClose(true)}
                  className={`min-h-[42px] px-5 py-2.5 rounded-full text-xs font-semibold transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] active:scale-[0.97] cursor-pointer ${
                    confirmState.options.variant === 'danger'
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-[0_8px_18px_-4px_rgba(225,29,72,0.3)]'
                      : 'bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)]'
                  }`}
                >
                  {confirmState.options.confirmText || 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. CUSTOM ALERT MODAL */}
      <AnimatePresence>
        {alertState?.isOpen && (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/25 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-[#F6F7FA] rounded-[24px] shadow-[0_24px_48px_-12px_rgba(23,26,36,0.16),0_4px_12px_-2px_rgba(23,26,36,0.06),inset_0_1.5px_0_0_rgba(255,255,255,0.95)] border border-white/90 overflow-hidden text-left"
              role="alertdialog"
              aria-modal="true"
            >
              <div className="p-6 space-y-4 bg-white">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 ${
                      alertState.options.variant === 'error'
                        ? 'bg-rose-50 text-rose-600 border border-rose-200/80'
                        : alertState.options.variant === 'warning'
                        ? 'bg-amber-50 text-amber-600 border border-amber-200/80'
                        : alertState.options.variant === 'success'
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/80'
                        : 'bg-[#5146D6]/10 text-[#5146D6] border border-[#5146D6]/20'
                    }`}
                  >
                    {alertState.options.variant === 'error' ? (
                      <XCircle className="w-5 h-5" strokeWidth={1.85} />
                    ) : alertState.options.variant === 'warning' ? (
                      <AlertTriangle className="w-5 h-5" strokeWidth={1.85} />
                    ) : alertState.options.variant === 'success' ? (
                      <CheckCircle2 className="w-5 h-5" strokeWidth={1.85} />
                    ) : (
                      <Info className="w-5 h-5" strokeWidth={1.85} />
                    )}
                  </div>
                  <div className="space-y-1 flex-1">
                    <h3 className="font-display text-base font-bold text-[#171A24]">
                      {alertState.options.title}
                    </h3>
                    <p className="text-xs text-[#5B6475] leading-relaxed whitespace-pre-line">
                      {alertState.options.message}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#F6F7FA] border-t border-slate-900/[0.06] flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleAlertClose}
                  className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)]"
                >
                  {alertState.options.buttonText || 'Understood'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. CUSTOM PROMPT MODAL */}
      <AnimatePresence>
        {promptState?.isOpen && (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/25 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-[#F6F7FA] rounded-[24px] shadow-[0_24px_48px_-12px_rgba(23,26,36,0.16),0_4px_12px_-2px_rgba(23,26,36,0.06),inset_0_1.5px_0_0_rgba(255,255,255,0.95)] border border-white/90 overflow-hidden text-left"
              role="dialog"
              aria-modal="true"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePromptClose(promptState.value);
                }}
              >
                <div className="p-6 space-y-4 bg-white">
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[#171A24]">
                      {promptState.options.title}
                    </h3>
                    {promptState.options.message && (
                      <p className="text-xs text-[#5B6475] leading-relaxed">
                        {promptState.options.message}
                      </p>
                    )}
                  </div>

                  <input
                    type="text"
                    autoFocus
                    value={promptState.value}
                    onChange={(e) =>
                      setPromptState((prev) =>
                        prev ? { ...prev, value: e.target.value } : null
                      )
                    }
                    placeholder={promptState.options.placeholder || 'Enter value...'}
                    className="w-full px-3.5 py-2.5 rounded-[14px] text-xs font-medium bg-[#E9ECF1] border border-slate-900/[0.06] focus:bg-white focus:border-[#5146D6] outline-none text-[#171A24]"
                  />
                </div>

                <div className="px-6 py-4 bg-[#F6F7FA] border-t border-slate-900/[0.06] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePromptClose(null)}
                    className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#5B6475] bg-white hover:bg-[#FAFBFD] border border-slate-900/[0.08] transition-colors cursor-pointer"
                  >
                    {promptState.options.cancelText || 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[linear-gradient(180deg,#6C60EB_0%,#5146D6_100%)] hover:brightness-110 text-white transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer shadow-[0_10px_22px_-6px_rgba(23,26,36,0.25)]"
                  >
                    {promptState.options.confirmText || 'Save'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </CustomUiContext.Provider>
  );
};
