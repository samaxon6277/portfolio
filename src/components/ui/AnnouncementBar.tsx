'use client';

import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';
import {
  AnnouncementBarConfig,
  ANNOUNCEMENT_UPDATED_EVENT,
  fetchAnnouncementConfig,
  getAnnouncementConfig,
} from '../../utils/announcementConfig';

export default function AnnouncementBar() {
  const [config, setConfig] = useState<AnnouncementBarConfig>(() => getAnnouncementConfig());
  const [dismissedText, setDismissedText] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAnnouncementConfig().then((remote) => setConfig(remote));

    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<AnnouncementBarConfig>;
      const next = custom.detail || getAnnouncementConfig();
      setConfig(next);
      // Re-show if text changed or toggled back on
      setDismissedText(null);
    };

    window.addEventListener(ANNOUNCEMENT_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(ANNOUNCEMENT_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const visible = Boolean(config.enabled && config.text.trim() && dismissedText !== config.text);

  useEffect(() => {
    const updateOffset = () => {
      const h = visible && barRef.current ? Math.ceil(barRef.current.getBoundingClientRect().height) : 0;
      document.documentElement.style.setProperty('--sx-announcement-h', `${h}px`);
    };
    updateOffset();
    window.addEventListener('resize', updateOffset, { passive: true });
    return () => {
      window.removeEventListener('resize', updateOffset);
      document.documentElement.style.setProperty('--sx-announcement-h', '0px');
    };
  }, [visible, config.text, config.linkLabel]);

  if (!visible) return null;

  const isExternal = /^https?:\/\//i.test(config.linkUrl || '');
  const hasLink = Boolean(config.linkLabel?.trim() && config.linkUrl?.trim());

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Site announcement"
      id="samaxon-announcement-bar"
      style={{
        backgroundColor: config.bgColor || '#0C2560',
        color: config.textColor || '#FFFFFF',
      }}
      className="fixed top-0 inset-x-0 z-[55] w-full px-3 sm:px-6 py-2 text-center shadow-sm"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 sm:gap-3 pr-7 relative min-h-[22px]">
        <p className="text-[12px] sm:text-[13px] font-semibold leading-snug tracking-tight">
          {config.text}
        </p>

        {hasLink &&
          (isExternal ? (
            <a
              href={config.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: config.textColor || '#FFFFFF' }}
              className="shrink-0 inline-flex items-center gap-1 text-[11.5px] sm:text-[12px] font-bold underline underline-offset-2 hover:opacity-85 whitespace-nowrap"
            >
              <span>{config.linkLabel}</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          ) : (
            <Link
              to={config.linkUrl}
              style={{ color: config.textColor || '#FFFFFF' }}
              className="shrink-0 inline-flex items-center gap-1 text-[11.5px] sm:text-[12px] font-bold underline underline-offset-2 hover:opacity-85 whitespace-nowrap"
            >
              <span>{config.linkLabel}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ))}

        {config.dismissible && (
          <button
            type="button"
            onClick={() => setDismissedText(config.text)}
            aria-label="Dismiss announcement"
            style={{ color: config.textColor || '#FFFFFF' }}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
