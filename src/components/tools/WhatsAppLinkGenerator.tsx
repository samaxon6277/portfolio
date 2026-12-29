'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MessageSquare, QrCode, ExternalLink, Sliders, AlertTriangle
} from 'lucide-react';
import QRCode from 'qrcode';
import ToolHeader from './common/ToolHeader';
import { CopyButton, DownloadButton, ResetButton } from './common/ToolActions';
import CustomSelect from '../CustomSelect';

interface CountryCode {
  name: string;
  code: string;
  dial: string;
}

const COUNTRY_CODES: CountryCode[] = [
  { name: 'United States / Canada', code: 'US', dial: '1' },
  { name: 'United Kingdom', code: 'GB', dial: '44' },
  { name: 'India', code: 'IN', dial: '91' },
  { name: 'United Arab Emirates', code: 'AE', dial: '971' },
  { name: 'Saudi Arabia', code: 'SA', dial: '966' },
  { name: 'Germany', code: 'DE', dial: '49' },
  { name: 'France', code: 'FR', dial: '33' },
  { name: 'Australia', code: 'AU', dial: '61' },
  { name: 'Singapore', code: 'SG', dial: '65' },
  { name: 'Brazil', code: 'BR', dial: '55' },
  { name: 'Nigeria', code: 'NG', dial: '234' },
  { name: 'Pakistan', code: 'PK', dial: '92' },
  { name: 'Kenya', code: 'KE', dial: '254' },
  { name: 'South Africa', code: 'ZA', dial: '27' },
  { name: 'Custom Dial Code', code: 'XX', dial: '' }
];

const DEFAULT_COUNTRY = COUNTRY_CODES.find((c) => c.code === 'IN') || COUNTRY_CODES[0];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function WhatsAppLinkGenerator() {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(DEFAULT_COUNTRY);
  const [customDial, setCustomDial] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [buttonText, setButtonText] = useState('Chat on WhatsApp');
  const [buttonTheme, setButtonTheme] = useState<'whatsapp' | 'dark' | 'indigo' | 'outline'>('whatsapp');

  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const phoneValidation = useMemo((): { fullNumber: string; error: string | null; isEmpty: boolean } => {
    const rawDial = selectedCountry.code === 'XX' ? customDial.trim() : selectedCountry.dial;
    const rawLocal = phoneNumber.trim();

    if (!rawLocal && (selectedCountry.code !== 'XX' || !rawDial)) {
      return { fullNumber: '', error: null, isEmpty: true };
    }

    if (selectedCountry.code === 'XX') {
      const dialDigits = rawDial.replace(/\D/g, '');
      if (!dialDigits || /[a-zA-Z]/.test(rawDial) || dialDigits.length > 4) {
        return { fullNumber: '', error: 'Enter a valid country dial code (1 to 4 digits, without +).', isEmpty: false };
      }
    }

    if (!rawLocal) {
      return { fullNumber: '', error: 'Enter your mobile number.', isEmpty: false };
    }

    if (/[a-zA-Z]/.test(rawLocal)) {
      return { fullNumber: '', error: 'Phone numbers can only contain digits, spaces, or hyphens.', isEmpty: false };
    }

    const dial = selectedCountry.code === 'XX' ? rawDial.replace(/\D/g, '') : selectedCountry.dial;
    let local = rawLocal.replace(/\D/g, '');
    if (local.startsWith('0')) local = local.slice(1);

    if (selectedCountry.code === 'IN' && local.length !== 10) {
      return {
        fullNumber: '',
        error: 'Enter a valid 10-digit Indian mobile number (without +91 or leading 0).',
        isEmpty: false
      };
    }

    if (local.length < 6 || local.length > 14) {
      return {
        fullNumber: '',
        error: 'Enter a valid mobile number (between 6 and 14 local digits).',
        isEmpty: false
      };
    }

    const combined = `${dial}${local}`;
    if (combined.length < 7 || combined.length > 15) {
      return {
        fullNumber: '',
        error: 'The full international number must be between 7 and 15 digits.',
        isEmpty: false
      };
    }

    return { fullNumber: combined, error: null, isEmpty: false };
  }, [selectedCountry, customDial, phoneNumber]);

  const generatedLink = useMemo(() => {
    if (!phoneValidation.fullNumber) return '';
    const base = `https://wa.me/${phoneValidation.fullNumber}`;
    if (!message.trim()) return base;
    return `${base}?text=${encodeURIComponent(message.trim())}`;
  }, [phoneValidation.fullNumber, message]);

  const isValid = Boolean(generatedLink) && !phoneValidation.error;

  useEffect(() => {
    if (qrCanvasRef.current && isValid) {
      QRCode.toCanvas(qrCanvasRef.current, generatedLink, {
        width: 240,
        margin: 2,
        color: {
          dark: buttonTheme === 'whatsapp' ? '#075E54' : '#14171F',
          light: '#ffffff'
        }
      }, (err) => {
        if (err) console.error('QR code generation failed:', err);
      });
    }
  }, [generatedLink, isValid, buttonTheme]);

  const buttonHtml = useMemo(() => {
    if (!isValid) return '';
    let style = 'background-color: #25D366; color: #ffffff;';
    if (buttonTheme === 'dark') style = 'background-color: #14171F; color: #ffffff;';
    else if (buttonTheme === 'indigo') style = 'background-color: #5146D6; color: #ffffff;';
    else if (buttonTheme === 'outline') style = 'background-color: transparent; color: #25D366; border: 2px solid #25D366;';

    return `<a href="${escapeHtml(generatedLink)}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; border-radius: 9999px; text-decoration: none; font-family: sans-serif; font-weight: bold; font-size: 14px; ${style}">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z"/></svg>
  <span>${escapeHtml(buttonText.trim() || 'Chat on WhatsApp')}</span>
</a>`;
  }, [generatedLink, isValid, buttonText, buttonTheme]);

  const handleDownloadQr = () => {
    if (!isValid || !qrCanvasRef.current) return;
    const url = qrCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-qr-${phoneValidation.fullNumber}.png`;
    a.click();
  };

  return (
    <div className="space-y-8 text-left" id="whatsapp-link-generator">
      <ToolHeader
        title="WhatsApp Link Generator"
        description="Create WhatsApp click-to-chat links (wa.me) with an optional pre-filled message, scannable QR code, and embeddable button HTML."
        icon={MessageSquare}
        categoryName="Branding & Identity"
        categorySlug="branding-identity"
        badgeText="RUNS IN BROWSER · WA.ME FORMAT"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-7 soft-bento-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#14171F] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5146D6]" />
              WhatsApp Contact Details
            </h3>
            <ResetButton
              onReset={() => {
                setSelectedCountry(DEFAULT_COUNTRY);
                setCustomDial('');
                setPhoneNumber('');
                setMessage('');
                setButtonText('Chat on WhatsApp');
              }}
              label="Clear"
            />
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-[#14171F] block">
                Destination Phone Number
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-6">
                  <CustomSelect
                    value={selectedCountry.name}
                    onChange={(val) => {
                      const c = COUNTRY_CODES.find(x => x.name === val);
                      if (c) setSelectedCountry(c);
                    }}
                    options={COUNTRY_CODES.map((c) => ({
                      value: c.name,
                      label: `${c.name} ${c.dial ? `(+${c.dial})` : ''}`,
                    }))}
                  />
                </div>

                {selectedCountry.code === 'XX' && (
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="e.g. 351"
                      value={customDial}
                      onChange={(e) => setCustomDial(e.target.value)}
                      className="w-full px-3 py-2.5 soft-input rounded-xl text-xs font-mono text-[#14171F]"
                      aria-label="Custom country dial code"
                    />
                  </div>
                )}

                <div className={selectedCountry.code === 'XX' ? 'sm:col-span-4' : 'sm:col-span-6'}>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder={selectedCountry.code === 'IN' ? 'e.g. 98765 43210' : 'Enter local number'}
                    className={`w-full px-3 py-2.5 soft-input rounded-xl text-xs font-mono text-[#14171F] placeholder:text-[#9AA3B5] ${
                      phoneValidation.error ? 'border-rose-400 ring-1 ring-rose-200' : ''
                    }`}
                  />
                </div>
              </div>

              {phoneValidation.error ? (
                <p className="text-xs text-rose-700 flex items-center gap-1.5 pt-0.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{phoneValidation.error}</span>
                </p>
              ) : phoneValidation.fullNumber ? (
                <span className="text-[11px] font-mono text-[#0F9F6E] block pt-0.5">
                  Formatted international number: +{phoneValidation.fullNumber}
                </span>
              ) : (
                <span className="text-[11px] font-sans text-[#8A94A6] block pt-0.5">
                  Enter a valid phone number to generate your WhatsApp link, button HTML, and QR code.
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <label htmlFor="message-textarea" className="font-bold text-[#14171F]">Pre-Filled Chat Message (Optional)</label>
                <span className="text-[#8A94A6]">{message.length} chars</span>
              </div>
              <textarea
                id="message-textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Hi, I saw your website and would like to ask about..."
                rows={4}
                data-lenis-prevent
                className="w-full p-3.5 soft-input rounded-xl text-xs font-mono leading-relaxed focus:outline-none text-[#14171F]"
              />
            </div>

            <div className="pt-3 border-t border-slate-200/70 space-y-3">
              <span className="text-xs font-mono font-bold text-[#14171F] uppercase block">
                Button HTML Customizer
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="cta-label-input" className="text-[11px] font-mono text-[#5A6275]">Button Label</label>
                  <input
                    id="cta-label-input"
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    className="w-full px-3 py-2 soft-input rounded-xl text-xs font-mono text-[#14171F]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-[#5A6275]">Theme Style</label>
                  <div className="grid grid-cols-4 gap-1 bg-[#E9ECF1] p-1 rounded-xl shadow-[inset_0_1px_2px_rgba(20,23,31,0.06)]">
                    {(['whatsapp', 'dark', 'indigo', 'outline'] as const).map(th => (
                      <button
                        key={th}
                        type="button"
                        onClick={() => setButtonTheme(th)}
                        className={`py-2 rounded-lg text-[10px] font-mono font-bold capitalize cursor-pointer transition-all ${
                          buttonTheme === th ? 'soft-pill-primary text-white shadow-xs' : 'text-[#5A6275] hover:text-[#14171F]'
                        }`}
                      >
                        {th}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: QR Code & Link Output */}
        <div className="lg:col-span-5 space-y-6">
          <div className="soft-bento-card p-6 space-y-4 text-center flex flex-col items-center">
            <div className="flex items-center justify-between w-full border-b border-slate-200/70 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#14171F] flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#5146D6]" />
                Scannable WhatsApp QR
              </span>
              <DownloadButton onDownload={handleDownloadQr} label="Download PNG" disabled={!isValid} />
            </div>

            <div className="p-4 soft-card-elevated rounded-2xl inline-block">
              {isValid ? (
                <canvas ref={qrCanvasRef} className="rounded-lg" />
              ) : (
                <div className="w-[240px] h-[240px] rounded-lg bg-[#F6F7FA] border border-dashed border-slate-300 flex flex-col items-center justify-center p-4 text-center text-xs text-[#8A94A6]">
                  <QrCode className="w-8 h-8 mb-2 text-[#C4CAD6]" />
                  <span>
                    {phoneValidation.error
                      ? 'Enter a valid phone number to generate the QR code.'
                      : 'Enter a phone number to preview your scannable QR code.'}
                  </span>
                </div>
              )}
            </div>

            <p className="text-[11px] font-sans text-[#5A6275] max-w-xs">
              Scan with any phone camera or WhatsApp app to open the chat window.
            </p>
          </div>

          <div className="soft-bento-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#14171F]">
                WhatsApp Direct Link
              </span>
              <div className="flex items-center gap-2">
                <CopyButton textToCopy={generatedLink} label="Copy Link" disabled={!isValid} />
                {isValid ? (
                  <a
                    href={generatedLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl soft-pill-secondary text-[#14171F] text-xs font-mono inline-flex items-center gap-1"
                    aria-label="Open chat in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-label="Open chat disabled until number is valid"
                    className="p-2 rounded-xl soft-pill-secondary text-[#14171F] opacity-40 cursor-not-allowed inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div className={`p-3 soft-input font-mono text-xs rounded-xl break-all ${isValid ? 'text-[#5146D6] font-bold' : 'text-[#8A94A6] italic'}`}>
              {isValid ? generatedLink : 'Your https://wa.me/... link appears here once you enter a valid phone number.'}
            </div>
          </div>

          <div className="soft-bento-card p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#5146D6]">
                Embeddable Button HTML
              </span>
              <CopyButton textToCopy={buttonHtml} label="Copy HTML" disabled={!isValid} />
            </div>
            {isValid ? (
              <pre data-lenis-prevent className="p-3 soft-input rounded-xl font-mono text-xs text-[#14171F] overflow-x-auto selection:bg-[#5146D6]/20">
                {buttonHtml}
              </pre>
            ) : (
              <p className="text-xs text-[#8A94A6] bg-[#F6F7FA] border border-slate-200/70 rounded-xl p-3">
                Button HTML unlocks once you enter a valid phone number.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
