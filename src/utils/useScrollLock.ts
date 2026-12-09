import { useEffect } from 'react';

let activeLockCount = 0;
let savedHtmlOverflow = '';
let savedHtmlOverscroll = '';
let savedBodyOverflow = '';
let savedBodyOverscroll = '';

function findScrollableModalAncestor(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof HTMLElement)) return null;
  let el: HTMLElement | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute('data-modal-scroll')) {
      return el;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollableY =
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      el.scrollHeight > el.clientHeight + 1;
    if (isScrollableY) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

let touchStartY = 0;

function handleTouchStart(e: TouchEvent) {
  if (e.touches.length === 1) {
    touchStartY = e.touches[0].clientY;
  }
}

function handleTouchMove(e: TouchEvent) {
  if (activeLockCount <= 0) return;
  if (e.touches.length > 1) return;

  const scrollableEl = findScrollableModalAncestor(e.target);
  if (!scrollableEl) {
    // Touching backdrop, sticky header, or non-scrollable area -> prevent background page from scrolling
    if (e.cancelable) {
      e.preventDefault();
    }
    return;
  }

  // If the modal scroll container's content currently fits without scrolling, block touchmove bleed to background
  if (scrollableEl.scrollHeight <= scrollableEl.clientHeight + 1) {
    if (e.cancelable) {
      e.preventDefault();
    }
    return;
  }

  // Prevent rubber-band scroll bleed when user pulls past top or bottom of inner modal scroll container
  const currentY = e.touches[0].clientY;
  const deltaY = currentY - touchStartY;
  const atTop = scrollableEl.scrollTop <= 0;
  const atBottom =
    Math.ceil(scrollableEl.scrollTop + scrollableEl.clientHeight) >= scrollableEl.scrollHeight;

  if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
    if (e.cancelable) {
      e.preventDefault();
    }
  }
}

function engageBodyScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (activeLockCount === 0) {
    const htmlStyle = document.documentElement.style;
    const bodyStyle = document.body.style;

    savedHtmlOverflow = htmlStyle.overflow;
    savedHtmlOverscroll = htmlStyle.overscrollBehavior;
    savedBodyOverflow = bodyStyle.overflow;
    savedBodyOverscroll = bodyStyle.overscrollBehavior;

    // Pause Lenis smooth scroll if present
    const maybeLenis = (window as unknown as { __samaxonLenis?: { stop?: () => void } })
      .__samaxonLenis;
    maybeLenis?.stop?.();

    htmlStyle.overflow = 'hidden';
    htmlStyle.overscrollBehavior = 'none';
    bodyStyle.overflow = 'hidden';
    bodyStyle.overscrollBehavior = 'none';

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
  }

  activeLockCount += 1;
}

function releaseBodyScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeLockCount <= 0) return;

  activeLockCount -= 1;

  if (activeLockCount === 0) {
    document.removeEventListener('touchstart', handleTouchStart);
    document.removeEventListener('touchmove', handleTouchMove);

    const htmlStyle = document.documentElement.style;
    const bodyStyle = document.body.style;

    htmlStyle.overflow = savedHtmlOverflow;
    htmlStyle.overscrollBehavior = savedHtmlOverscroll;
    bodyStyle.overflow = savedBodyOverflow;
    bodyStyle.overscrollBehavior = savedBodyOverscroll;

    const maybeLenis = (window as unknown as { __samaxonLenis?: { start?: () => void } })
      .__samaxonLenis;
    maybeLenis?.start?.();
  }
}

/**
 * Bulletproof iOS + Android + Desktop background scroll lock for modals, bottom sheets, and drawers.
 * Locks `<html>` and `<body>` overflow without shifting `document.body` via `position: fixed`,
 * preventing any scroll-jump glitch while blocking touch-bleed on backdrops and overscroll boundaries.
 */
export function useScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;
    engageBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [isLocked]);
}

export default useScrollLock;
