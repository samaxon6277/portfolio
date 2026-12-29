'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export const TOP_PROGRESS_START_EVENT = 'samaxon:top-progress-start';
export const TOP_PROGRESS_DONE_EVENT = 'samaxon:top-progress-done';

export function triggerTopProgressStart() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TOP_PROGRESS_START_EVENT));
  }
}

export function triggerTopProgressDone() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TOP_PROGRESS_DONE_EVENT));
  }
}

/**
 * YouTube / Linear-style 2.5px Top Hairline Route & Async Progress Bar
 * - Fixed at top: 0 across the viewport (z-[9999], pointer-events: none)
 * - Soft Indigo-to-Sky gradient (#5146D6 -> #5298FA) with a glowing leading tip
 * - Smoothly crawls 0% -> 82%, then snaps to 100% and fades out in 180ms
 */
export const TopRouteProgress: React.FC = () => {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const prevPathRef = useRef(location.pathname);
  const trickleTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (trickleTimerRef.current) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (finishTimerRef.current) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  };

  const startBar = () => {
    clearTimers();
    setVisible(true);
    setProgress(18);

    trickleTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 82) return 82;
        const step = (82 - prev) * 0.28;
        return Math.min(82, prev + Math.max(3, step));
      });
    }, 90);
  };

  const completeBar = () => {
    if (trickleTimerRef.current) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    setProgress(100);
    finishTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      finishTimerRef.current = window.setTimeout(() => {
        setProgress(0);
      }, 180);
    }, 150);
  };

  // Automatically animate on route pathname change
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      startBar();
      const settle = window.setTimeout(() => {
        completeBar();
      }, 180);
      return () => window.clearTimeout(settle);
    }
  }, [location.pathname]);

  // Listen to global start/done events from Suspense fallbacks, Website Analyzer scans, and Supabase syncs
  useEffect(() => {
    const onStart = () => startBar();
    const onDone = () => completeBar();
    window.addEventListener(TOP_PROGRESS_START_EVENT, onStart);
    window.addEventListener(TOP_PROGRESS_DONE_EVENT, onDone);
    return () => {
      clearTimers();
      window.removeEventListener(TOP_PROGRESS_START_EVENT, onStart);
      window.removeEventListener(TOP_PROGRESS_DONE_EVENT, onDone);
    };
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[9999] pointer-events-none overflow-hidden"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        className="h-full w-full origin-left relative"
        style={{
          background: 'linear-gradient(90deg, #5146D6 0%, #7C6FF6 55%, #5298FA 100%)',
          transform: `scaleX(${Math.max(0, Math.min(100, progress)) / 100})`,
          transition:
            progress === 0
              ? 'none'
              : progress === 100
              ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        {/* Delicate glowing leading tip */}
        <span
          className="absolute right-0 top-0 bottom-0 w-24"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(82, 152, 250, 0.95))',
            boxShadow: '0 0 10px rgba(99, 85, 232, 0.75), 0 0 4px rgba(82, 152, 250, 0.9)',
          }}
        />
      </div>
    </div>
  );
};

export default TopRouteProgress;
