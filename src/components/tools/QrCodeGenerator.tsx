import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  QrCode, Download, Copy, Check, RefreshCw, Upload,
  Trash2, AlertTriangle, ShieldCheck,
  Globe, Mail, Phone, MessageSquare, Wifi, UserCheck,
  FileText, Calendar
} from 'lucide-react';
import CustomSelect from '../CustomSelect';
import CustomSlider from '../ui/CustomSlider';
import CustomColorPicker from '../ui/CustomColorPicker';
import FormField from '../ui/FormField';
import CustomInput from '../ui/CustomInput';
import CustomTextarea from '../ui/CustomTextarea';
import CustomCheckbox from '../ui/CustomCheckbox';
import CustomBadge from '../ui/CustomBadge';
import { useCustomUi } from '../../context/CustomUiContext';

export type QrContentType =
  | 'url'
  | 'text'
  | 'email'
  | 'phone'
  | 'whatsapp'
  | 'wifi'
  | 'vcard'
  | 'sms'
  | 'event';

export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

const FOREGROUND_COLORS = [
  { name: 'Deep Slate Ink', hex: '#171A24' },
  { name: 'Electric Indigo', hex: '#6355E8' },
  { name: 'Sky Cyan', hex: '#0284C7' },
  { name: 'Emerald Mint', hex: '#059669' },
  { name: 'Navy Midnight', hex: '#0F172A' },
  { name: 'Deep Charcoal', hex: '#262626' }
];

const BACKGROUND_COLORS = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Soft Cloud', hex: '#F6F7FA' },
  { name: 'Cool Mist', hex: '#EEF0F4' },
  { name: 'Deep Slate Ink', hex: '#171A24' }
];

const HEX_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getLuminance(hex: string): number {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) cleanHex = cleanHex.split('').map(x => x + x).join('');
  if (cleanHex.length !== 6) return 0.5;
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
  const a = [r, g, b].map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

function isValidWebUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return (u.protocol === 'http:' || u.protocol === 'https:') && Boolean(u.hostname);
  } catch {
    return false;
  }
}

function validatePhoneDigits(raw: string): { digits: string; valid: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { digits: '', valid: false };
  // Reject alphabetic characters mixed into phone numbers
  if (/[a-zA-Z]/.test(trimmed)) return { digits: '', valid: false };
  const digits = trimmed.replace(/\D/g, '');
  return { digits, valid: digits.length >= 7 && digits.length <= 15 };
}

export default function QrCodeGenerator() {
  const { showToast } = useCustomUi();
  const [contentType, setContentType] = useState<QrContentType>('url');

  // All fields start blank so visitors never accidentally download someone else's data
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const [phoneNumber, setPhoneNumber] = useState('');

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappText, setWhatsappText] = useState('');

  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  const [vcardName, setVcardName] = useState('');
  const [vcardOrg, setVcardOrg] = useState('');
  const [vcardTitle, setVcardTitle] = useState('');
  const [vcardPhone, setVcardPhone] = useState('');
  const [vcardEmail, setVcardEmail] = useState('');
  const [vcardUrl, setVcardUrl] = useState('');

  const [smsNumber, setSmsNumber] = useState('');
  const [smsMessage, setSmsMessage] = useState('');

  const [eventTitle, setEventTitle] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventStartDate, setEventStartDate] = useState('');
  const [eventEndDate, setEventEndDate] = useState('');

  // QR Customization
  const [fgColor, setFgColor] = useState('#171A24');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [fgInvalid, setFgInvalid] = useState(false);
  const [bgInvalid, setBgInvalid] = useState(false);
  const [qrSize, setQrSize] = useState<number>(1024);
  const [errorCorrection, setErrorCorrection] = useState<QrErrorCorrection>('H');
  const [marginModules, setMarginModules] = useState<number>(2);

  // Logo Overlay
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoScalePercent, setLogoScalePercent] = useState<number>(20);

  // Outputs
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvgString, setQrSvgString] = useState<string>('');
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [isRendering, setIsRendering] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);

  // Compute validated QR content string & plain-language error
  const { payload: rawQrPayload, error: validationError, isEmpty } = useMemo((): {
    payload: string;
    error: string | null;
    isEmpty: boolean;
  } => {
    switch (contentType) {
      case 'url': {
        const trimmed = url.trim();
        if (!trimmed) return { payload: '', error: null, isEmpty: true };
        if (!isValidWebUrl(trimmed)) {
          return {
            payload: '',
            error: 'Enter a full web address starting with https:// or http:// (for example https://example.com).',
            isEmpty: false
          };
        }
        return { payload: trimmed, error: null, isEmpty: false };
      }
      case 'text': {
        const trimmed = text.trim();
        if (!trimmed) return { payload: '', error: null, isEmpty: true };
        return { payload: trimmed, error: null, isEmpty: false };
      }
      case 'email': {
        const trimmed = emailTo.trim();
        if (!trimmed && !emailSubject.trim() && !emailBody.trim()) {
          return { payload: '', error: null, isEmpty: true };
        }
        if (!trimmed || !EMAIL_PATTERN.test(trimmed)) {
          return {
            payload: '',
            error: 'Enter a valid recipient email address (for example name@example.com).',
            isEmpty: false
          };
        }
        const params = new URLSearchParams();
        if (emailSubject.trim()) params.append('subject', emailSubject.trim());
        if (emailBody.trim()) params.append('body', emailBody.trim());
        const query = params.toString();
        return { payload: `mailto:${trimmed}${query ? `?${query}` : ''}`, error: null, isEmpty: false };
      }
      case 'phone': {
        if (!phoneNumber.trim()) return { payload: '', error: null, isEmpty: true };
        const check = validatePhoneDigits(phoneNumber);
        if (!check.valid) {
          return {
            payload: '',
            error: 'Enter a valid phone number with 7 to 15 digits (no letters).',
            isEmpty: false
          };
        }
        const prefix = phoneNumber.trim().startsWith('+') ? '+' : '';
        return { payload: `tel:${prefix}${check.digits}`, error: null, isEmpty: false };
      }
      case 'whatsapp': {
        if (!whatsappNumber.trim() && !whatsappText.trim()) {
          return { payload: '', error: null, isEmpty: true };
        }
        const check = validatePhoneDigits(whatsappNumber);
        if (!check.valid) {
          return {
            payload: '',
            error: 'Enter a valid WhatsApp number including country code (7 to 15 digits, no letters).',
            isEmpty: false
          };
        }
        const encodedMsg = encodeURIComponent(whatsappText.trim());
        return {
          payload: `https://wa.me/${check.digits}${encodedMsg ? `?text=${encodedMsg}` : ''}`,
          error: null,
          isEmpty: false
        };
      }
      case 'wifi': {
        const ssid = wifiSsid.trim();
        if (!ssid && !wifiPassword) return { payload: '', error: null, isEmpty: true };
        if (!ssid) {
          return { payload: '', error: 'Enter the Wi-Fi network name (SSID).', isEmpty: false };
        }
        if (wifiEncryption !== 'nopass' && !wifiPassword) {
          return {
            payload: '',
            error: 'Enter the Wi-Fi password, or switch security to "No Password".',
            isEmpty: false
          };
        }
        const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
        return {
          payload: `WIFI:S:${esc(ssid)};T:${wifiEncryption};P:${wifiEncryption === 'nopass' ? '' : esc(wifiPassword)};H:${wifiHidden ? 'true' : 'false'};;`,
          error: null,
          isEmpty: false
        };
      }
      case 'vcard': {
        if (!vcardName.trim() && !vcardPhone.trim() && !vcardEmail.trim() && !vcardOrg.trim() && !vcardUrl.trim()) {
          return { payload: '', error: null, isEmpty: true };
        }
        if (!vcardName.trim()) {
          return { payload: '', error: 'Enter a full name for the contact card.', isEmpty: false };
        }
        if (vcardPhone.trim() && !validatePhoneDigits(vcardPhone).valid) {
          return { payload: '', error: 'Enter a valid phone number (7 to 15 digits, no letters).', isEmpty: false };
        }
        if (vcardEmail.trim() && !EMAIL_PATTERN.test(vcardEmail.trim())) {
          return { payload: '', error: 'Enter a valid email address for the contact card.', isEmpty: false };
        }
        if (vcardUrl.trim() && !isValidWebUrl(vcardUrl)) {
          return { payload: '', error: 'Enter a valid website URL starting with https:// or http://.', isEmpty: false };
        }
        const lines = [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:;${vcardName.trim()};;;`,
          `FN:${vcardName.trim()}`
        ];
        if (vcardOrg.trim()) lines.push(`ORG:${vcardOrg.trim()}`);
        if (vcardTitle.trim()) lines.push(`TITLE:${vcardTitle.trim()}`);
        if (vcardPhone.trim()) lines.push(`TEL:${vcardPhone.trim()}`);
        if (vcardEmail.trim()) lines.push(`EMAIL:${vcardEmail.trim()}`);
        if (vcardUrl.trim()) lines.push(`URL:${vcardUrl.trim()}`);
        lines.push('END:VCARD');
        return { payload: lines.join('\n'), error: null, isEmpty: false };
      }
      case 'sms': {
        if (!smsNumber.trim() && !smsMessage.trim()) return { payload: '', error: null, isEmpty: true };
        const check = validatePhoneDigits(smsNumber);
        if (!check.valid) {
          return { payload: '', error: 'Enter a valid recipient phone number (7 to 15 digits, no letters).', isEmpty: false };
        }
        const prefix = smsNumber.trim().startsWith('+') ? '+' : '';
        return { payload: `smsto:${prefix}${check.digits}:${smsMessage.trim()}`, error: null, isEmpty: false };
      }
      case 'event': {
        if (!eventTitle.trim() && !eventStartDate) return { payload: '', error: null, isEmpty: true };
        if (!eventTitle.trim() || !eventStartDate) {
          return { payload: '', error: 'Enter both an event title and a start date & time.', isEmpty: false };
        }
        const formatCalDate = (d: string) => d.replace(/[-:]/g, '') + '00Z';
        const lines = [
          'BEGIN:VEVENT',
          `SUMMARY:${eventTitle.trim()}`
        ];
        if (eventLocation.trim()) lines.push(`LOCATION:${eventLocation.trim()}`);
        lines.push(`DTSTART:${formatCalDate(eventStartDate)}`);
        if (eventEndDate) lines.push(`DTEND:${formatCalDate(eventEndDate)}`);
        lines.push('END:VEVENT');
        return { payload: lines.join('\n'), error: null, isEmpty: false };
      }
      default:
        return { payload: '', error: null, isEmpty: true };
    }
  }, [
    contentType, url, text, emailTo, emailSubject, emailBody,
    phoneNumber, whatsappNumber, whatsappText, wifiSsid, wifiPassword,
    wifiEncryption, wifiHidden, vcardName, vcardOrg, vcardTitle,
    vcardPhone, vcardEmail, vcardUrl, smsNumber, smsMessage,
    eventTitle, eventLocation, eventStartDate, eventEndDate
  ]);

  const colorsValid = !fgInvalid && !bgInvalid && HEX_PATTERN.test(fgColor) && HEX_PATTERN.test(bgColor);
  const canExport = Boolean(rawQrPayload) && !validationError && colorsValid && Boolean(qrDataUrl);

  const contrastRatio = useMemo(() => {
    if (!colorsValid) return null;
    return getContrastRatio(fgColor, bgColor);
  }, [fgColor, bgColor, colorsValid]);

  const hasLowContrast = contrastRatio !== null && contrastRatio < 4.0;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image (PNG or JPG).', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Logo image must be under 2 MB.', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      setLogoFile(file);
      setLogoDataUrl(loadEvt.target?.result as string);
      setErrorCorrection('H');
      showToast('Logo added. Error correction switched to High (H) for better scanning.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoDataUrl(null);
    if (logoInputRef.current) logoInputRef.current.value = '';
    showToast('Center logo removed.', 'info');
  };

  useEffect(() => {
    let isCancelled = false;

    if (!rawQrPayload || validationError || !colorsValid) {
      setQrDataUrl('');
      setQrSvgString('');
      setIsRendering(false);
      return;
    }

    const generate = async () => {
      setIsRendering(true);
      try {
        const svg = await QRCode.toString(rawQrPayload, {
          type: 'svg',
          errorCorrectionLevel: errorCorrection,
          margin: marginModules,
          color: { dark: fgColor, light: bgColor }
        });
        if (!isCancelled) setQrSvgString(svg);

        const renderCanvas = document.createElement('canvas');
        renderCanvas.width = qrSize;
        renderCanvas.height = qrSize;

        await QRCode.toCanvas(renderCanvas, rawQrPayload, {
          width: qrSize,
          margin: marginModules,
          errorCorrectionLevel: errorCorrection,
          color: { dark: fgColor, light: bgColor }
        });

        if (logoDataUrl) {
          const ctx = renderCanvas.getContext('2d');
          if (ctx) {
            await new Promise<void>((resolve) => {
              const logoImg = new Image();
              logoImg.crossOrigin = 'anonymous';
              logoImg.onload = () => {
                const logoSize = (qrSize * logoScalePercent) / 100;
                const logoX = (qrSize - logoSize) / 2;
                const logoY = (qrSize - logoSize) / 2;
                ctx.fillStyle = bgColor;
                const padding = logoSize * 0.12;
                const r = logoSize * 0.18;
                ctx.beginPath();
                ctx.roundRect(logoX - padding, logoY - padding, logoSize + padding * 2, logoSize + padding * 2, r);
                ctx.fill();
                ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
                resolve();
              };
              logoImg.onerror = () => resolve();
              logoImg.src = logoDataUrl;
            });
          }
        }

        const finalDataUrl = renderCanvas.toDataURL('image/png');
        if (!isCancelled) setQrDataUrl(finalDataUrl);
      } catch (err) {
        console.error('QR rendering error:', err);
        if (!isCancelled) {
          setQrDataUrl('');
          setQrSvgString('');
        }
      } finally {
        if (!isCancelled) setIsRendering(false);
      }
    };

    generate();
    return () => { isCancelled = true; };
  }, [rawQrPayload, validationError, colorsValid, fgColor, bgColor, qrSize, errorCorrection, marginModules, logoDataUrl, logoScalePercent]);

  const handleDownloadPng = () => {
    if (!canExport) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `samaxon-qrcode-${contentType}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('QR code PNG downloaded.', 'success');
  };

  const handleDownloadSvg = () => {
    if (!canExport || !qrSvgString) return;
    const blob = new Blob([qrSvgString], { type: 'image/svg+xml;charset=utf-8' });
    const urlObj = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = urlObj;
    a.download = `samaxon-qrcode-${contentType}-${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(urlObj);
    showToast('QR code SVG downloaded.', 'success');
  };

  const handleCopyRawPayload = () => {
    if (!canExport) return;
    navigator.clipboard.writeText(rawQrPayload);
    setCopiedPayload(true);
    showToast('QR text content copied.', 'success');
    setTimeout(() => setCopiedPayload(false), 2500);
  };

  const handleReset = () => {
    setContentType('url');
    setUrl('');
    setText('');
    setEmailTo('');
    setEmailSubject('');
    setEmailBody('');
    setPhoneNumber('');
    setWhatsappNumber('');
    setWhatsappText('');
    setWifiSsid('');
    setWifiPassword('');
    setWifiEncryption('WPA');
    setWifiHidden(false);
    setVcardName('');
    setVcardOrg('');
    setVcardTitle('');
    setVcardPhone('');
    setVcardEmail('');
    setVcardUrl('');
    setSmsNumber('');
    setSmsMessage('');
    setEventTitle('');
    setEventLocation('');
    setEventStartDate('');
    setEventEndDate('');
    setFgColor('#171A24');
    setBgColor('#FFFFFF');
    setQrSize(1024);
    setErrorCorrection('H');
    setMarginModules(2);
    setLogoFile(null);
    setLogoDataUrl(null);
    showToast('QR fields cleared.', 'info');
  };

  return (
    <div className="space-y-10 text-left" id="qr-code-generator-tool">
      {/* Header */}
      <div className="soft-bento-card p-8 sm:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#6355E8]/[0.06] rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <CustomBadge variant="indigo" size="md" icon={<QrCode className="w-3 h-3" />}>
              Vector &amp; Print QR Codes
            </CustomBadge>
            <span className="text-[10px] font-mono text-[#6355E8] font-bold uppercase tracking-wider">
              Runs in browser · Files not uploaded
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#171A24]">
            Custom High-Resolution <span className="text-[#6355E8]">QR Code</span> Generator
          </h2>

          <p className="text-sm sm:text-base text-[#5B6475] leading-relaxed font-normal">
            Create static QR codes for websites, WhatsApp, Wi-Fi networks, contact cards, phone numbers, emails, text, SMS, and calendar events. Customize colors, margins, and an optional center logo, then download PNG or SVG.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 soft-card-elevated p-6 sm:p-8 space-y-7">
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">Content Type</span>
              <h3 className="font-display text-lg font-bold text-[#171A24]">Choose What the QR Opens</h3>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="soft-pill-secondary px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          </div>

          {/* Content Type Buttons */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {[
              { id: 'url', label: 'Website URL', icon: Globe },
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
              { id: 'vcard', label: 'Contact Card', icon: UserCheck },
              { id: 'wifi', label: 'Wi-Fi Access', icon: Wifi },
              { id: 'phone', label: 'Phone Call', icon: Phone },
              { id: 'email', label: 'Email', icon: Mail },
              { id: 'text', label: 'Plain Text', icon: FileText },
              { id: 'sms', label: 'SMS Text', icon: MessageSquare },
              { id: 'event', label: 'Calendar Event', icon: Calendar }
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = contentType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setContentType(item.id as QrContentType)}
                  className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'soft-pill-primary text-white border-transparent shadow-sm'
                      : 'bg-[#F6F7FA] border-slate-900/[0.06] text-[#171A24] hover:border-[#6355E8]/40'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#5B6475]'}`} />
                  <span className="text-[10px] font-bold truncate max-w-full">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Content Form */}
          <div className="p-5 bg-[#F6F7FA] border border-slate-900/[0.06] rounded-2xl space-y-4">
            {contentType === 'url' && (
              <FormField label="Destination Website URL" description="Enter the full web address starting with https://" required>
                <CustomInput
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="e.g. https://example.com"
                  startIcon={<Globe className="w-4 h-4" />}
                />
              </FormField>
            )}

            {contentType === 'whatsapp' && (
              <div className="space-y-4">
                <FormField label="WhatsApp Phone Number (with Country Code)" description="Example: 919876543210 (digits only)" required>
                  <CustomInput
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="e.g. 919876543210"
                    startIcon={<MessageSquare className="w-4 h-4" />}
                  />
                </FormField>
                <FormField label="Pre-Filled Message (Optional)" description="Message that opens automatically in WhatsApp chat">
                  <CustomTextarea
                    value={whatsappText}
                    onChange={(e) => setWhatsappText(e.target.value)}
                    rows={2}
                    placeholder="e.g. Hi, I would like to learn more."
                  />
                </FormField>
              </div>
            )}

            {contentType === 'vcard' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField label="Full Name" required>
                    <CustomInput value={vcardName} onChange={(e) => setVcardName(e.target.value)} placeholder="e.g. Jane Doe" />
                  </FormField>
                  <FormField label="Company / Organization">
                    <CustomInput value={vcardOrg} onChange={(e) => setVcardOrg(e.target.value)} placeholder="e.g. Your Company" />
                  </FormField>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField label="Job Title">
                    <CustomInput value={vcardTitle} onChange={(e) => setVcardTitle(e.target.value)} placeholder="e.g. Founder" />
                  </FormField>
                  <FormField label="Mobile / Direct Phone">
                    <CustomInput type="tel" value={vcardPhone} onChange={(e) => setVcardPhone(e.target.value)} placeholder="e.g. +91 98765 43210" />
                  </FormField>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField label="Email Address">
                    <CustomInput type="email" value={vcardEmail} onChange={(e) => setVcardEmail(e.target.value)} placeholder="e.g. yourname@example.com" />
                  </FormField>
                  <FormField label="Website URL">
                    <CustomInput type="url" value={vcardUrl} onChange={(e) => setVcardUrl(e.target.value)} placeholder="e.g. https://example.com" />
                  </FormField>
                </div>
              </div>
            )}

            {contentType === 'wifi' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField label="Network Name (SSID)" required>
                    <CustomInput value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} placeholder="e.g. Guest-WiFi" startIcon={<Wifi className="w-4 h-4" />} />
                  </FormField>
                  <FormField label="Password" required={wifiEncryption !== 'nopass'}>
                    <CustomInput
                      type="text"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      disabled={wifiEncryption === 'nopass'}
                      placeholder={wifiEncryption === 'nopass' ? 'Not needed for open network' : 'Enter network password'}
                    />
                  </FormField>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <FormField label="Security Type">
                    <CustomSelect
                      value={wifiEncryption}
                      onChange={(val) => setWifiEncryption(val as 'WPA' | 'WEP' | 'nopass')}
                      options={[
                        { value: 'WPA', label: 'WPA / WPA2 / WPA3' },
                        { value: 'WEP', label: 'WEP (Legacy)' },
                        { value: 'nopass', label: 'No Password (Open)' }
                      ]}
                    />
                  </FormField>
                  <div className="flex items-center pt-5">
                    <CustomCheckbox
                      id="wifi-hidden-toggle"
                      checked={wifiHidden}
                      onChange={setWifiHidden}
                      label="Hidden Network"
                      description="Network does not broadcast its name"
                    />
                  </div>
                </div>
              </div>
            )}

            {contentType === 'phone' && (
              <FormField label="Phone Number to Dial" description="Opens the phone dialer when scanned" required>
                <CustomInput type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="e.g. +91 98765 43210" startIcon={<Phone className="w-4 h-4" />} />
              </FormField>
            )}

            {contentType === 'email' && (
              <div className="space-y-3">
                <FormField label="Recipient Email Address" required>
                  <CustomInput type="email" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} placeholder="e.g. yourname@example.com" startIcon={<Mail className="w-4 h-4" />} />
                </FormField>
                <FormField label="Email Subject (Optional)">
                  <CustomInput value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="e.g. Hello" />
                </FormField>
                <FormField label="Email Message (Optional)">
                  <CustomTextarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={2} placeholder="Write an optional starting message..." />
                </FormField>
              </div>
            )}

            {contentType === 'text' && (
              <FormField label="Plain Text Content" description="Notes, codes, instructions, or any short text" required>
                <CustomTextarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Type the text you want inside the QR code..." />
              </FormField>
            )}

            {contentType === 'sms' && (
              <div className="space-y-3">
                <FormField label="Recipient Phone Number" required>
                  <CustomInput type="tel" value={smsNumber} onChange={(e) => setSmsNumber(e.target.value)} placeholder="e.g. +91 98765 43210" />
                </FormField>
                <FormField label="Pre-Filled SMS Message (Optional)">
                  <CustomTextarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} rows={2} placeholder="Write an optional SMS message..." />
                </FormField>
              </div>
            )}

            {contentType === 'event' && (
              <div className="space-y-3">
                <FormField label="Event Title" required>
                  <CustomInput value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="e.g. Product Launch Meetup" />
                </FormField>
                <FormField label="Event Location (Optional)">
                  <CustomInput value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} placeholder="e.g. Venue address or video link" />
                </FormField>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField label="Start Date & Time" required>
                    <CustomInput type="datetime-local" value={eventStartDate} onChange={(e) => setEventStartDate(e.target.value)} />
                  </FormField>
                  <FormField label="End Date & Time (Optional)">
                    <CustomInput type="datetime-local" value={eventEndDate} onChange={(e) => setEventEndDate(e.target.value)} />
                  </FormField>
                </div>
              </div>
            )}

            {validationError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {/* Color Controls */}
          <div className="space-y-4 pt-2">
            <h4 className="font-display text-sm font-bold text-[#171A24] uppercase tracking-wider">
              Color Palette &amp; Contrast
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <CustomColorPicker
                  label="Pattern Color"
                  value={fgColor}
                  onChange={setFgColor}
                  placeholder="#171A24"
                  onInvalidChange={(invalid) => setFgInvalid(invalid)}
                  presets={FOREGROUND_COLORS.map(c => c.hex)}
                />
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {FOREGROUND_COLORS.map(c => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setFgColor(c.hex)}
                      className="w-6 h-6 rounded-lg border border-slate-900/15 transition-transform hover:scale-110 cursor-pointer"
                      style={{ backgroundColor: c.hex }}
                      aria-label={c.name}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <CustomColorPicker
                  label="Background Color"
                  value={bgColor}
                  onChange={setBgColor}
                  placeholder="#FFFFFF"
                  onInvalidChange={(invalid) => setBgInvalid(invalid)}
                  presets={BACKGROUND_COLORS.map(c => c.hex)}
                />
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {BACKGROUND_COLORS.map(c => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setBgColor(c.hex)}
                      className="w-6 h-6 rounded-lg border border-slate-900/15 transition-transform hover:scale-110 cursor-pointer"
                      style={{ backgroundColor: c.hex }}
                      aria-label={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>

            {!colorsValid && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Enter valid hex colors (for example #171A24 and #FFFFFF).</span>
              </div>
            )}

            {hasLowContrast && contrastRatio !== null && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-800 flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Low contrast ({contrastRatio.toFixed(1)}:1). Dark patterns on a light background scan more reliably.</span>
              </div>
            )}
          </div>

          {/* Unclipped Technical Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-3 gap-4 pt-2 border-t border-slate-900/[0.06]">
            <FormField label="Error Recovery" description="Helps scan if scratched or logo added">
              <CustomSelect
                value={errorCorrection}
                onChange={(val) => setErrorCorrection(val as QrErrorCorrection)}
                options={[
                  { value: 'L', label: 'Low (7%)', sublabel: 'Simplest pattern' },
                  { value: 'M', label: 'Medium (15%)', sublabel: 'Everyday use' },
                  { value: 'Q', label: 'Quartile (25%)', sublabel: 'Print & stickers' },
                  { value: 'H', label: 'High (30%)', sublabel: 'Best with logo' }
                ]}
              />
            </FormField>

            <FormField label="Quiet Border" description="Blank space around the QR code">
              <CustomSelect
                value={String(marginModules)}
                onChange={(val) => setMarginModules(Number(val))}
                options={[
                  { value: '0', label: '0 modules' },
                  { value: '1', label: '1 module' },
                  { value: '2', label: '2 modules' },
                  { value: '4', label: '4 modules' }
                ]}
              />
            </FormField>

            <FormField label="PNG Size" description="Pixel size for PNG download">
              <CustomSelect
                value={String(qrSize)}
                onChange={(val) => setQrSize(Number(val))}
                options={[
                  { value: '512', label: '512 × 512 px' },
                  { value: '1024', label: '1024 × 1024 px' },
                  { value: '2048', label: '2048 × 2048 px' }
                ]}
              />
            </FormField>
          </div>

          {/* Optional Center Logo Upload */}
          <div className="p-4 bg-[#F6F7FA] border border-slate-900/[0.06] rounded-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-[#171A24] block">Add Center Brand Logo (Optional)</span>
                <span className="text-[11px] text-[#5B6475]">Places your logo in the middle of the QR code</span>
              </div>

              {logoDataUrl ? (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove Logo</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="soft-pill-primary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Logo</span>
                </button>
              )}
            </div>

            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleLogoUpload}
              className="sr-only"
            />

            {logoDataUrl && (
              <div className="space-y-3 pt-2 border-t border-slate-900/[0.06]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl border border-slate-900/[0.08] p-1 bg-white flex items-center justify-center shrink-0">
                    <img src={logoDataUrl} alt="Logo Preview" className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="text-xs text-[#5B6475]">
                    <p className="font-semibold text-[#171A24]">{logoFile?.name}</p>
                    <p className="text-[10px]">Scale: {logoScalePercent}% (Recommended 15%–22%)</p>
                  </div>
                </div>

                <CustomSlider
                  min={12}
                  max={28}
                  step={1}
                  value={logoScalePercent}
                  onChange={setLogoScalePercent}
                  label="Center Logo Size"
                  unit="%"
                  minLabel="12% Subtle"
                  maxLabel="28% Larger"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Preview & Downloads */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          <div className="soft-card-elevated p-6 sm:p-8 space-y-6 text-center">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">
                Live Preview
              </span>
              <h3 className="font-display text-lg font-bold text-[#171A24]">
                Scannable QR Code
              </h3>
            </div>

            <div
              className="p-6 sm:p-8 rounded-3xl border border-slate-900/[0.08] flex items-center justify-center shadow-inner relative transition-all duration-300"
              style={{ backgroundColor: colorsValid ? bgColor : '#F6F7FA' }}
            >
              {canExport ? (
                <div className="relative max-w-[260px] sm:max-w-[280px] w-full aspect-square flex items-center justify-center">
                  <img
                    src={qrDataUrl}
                    alt="Generated QR Code"
                    className="w-full h-full object-contain drop-shadow-md rounded-lg"
                  />
                  {isRendering && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center rounded-lg">
                      <RefreshCw className="w-6 h-6 text-[#6355E8] animate-spin" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-56 h-56 flex flex-col items-center justify-center gap-2 text-[#5B6475] text-xs px-4">
                  <QrCode className="w-10 h-10 text-[#C4CAD6]" />
                  <span>
                    {validationError
                      ? 'Fix the highlighted field on the left to generate your QR code.'
                      : !colorsValid
                        ? 'Enter valid hex colors to preview your QR code.'
                        : isEmpty
                          ? 'Enter your details on the left to generate a QR code.'
                          : 'Preparing preview...'}
                  </span>
                </div>
              )}
            </div>

            <div className="p-3.5 bg-[#F6F7FA] border border-slate-900/[0.06] rounded-2xl flex items-start gap-2.5 text-left text-xs text-[#5B6475] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#6355E8] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#171A24] block mb-0.5">Before You Print:</strong>
                Scan your QR code with a phone camera in normal lighting to double-check that it opens the right destination.
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!canExport}
                className="soft-pill-primary w-full py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG ({qrSize} × {qrSize} px)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!canExport || !qrSvgString}
                className="soft-pill-secondary w-full py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 text-[#6355E8]" />
                <span>Download SVG (Scalable)</span>
              </button>

              <button
                type="button"
                onClick={handleCopyRawPayload}
                disabled={!canExport}
                className="w-full py-2 bg-[#EEF0F4] hover:bg-slate-200/80 text-[#171A24] text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPayload ? 'Copied' : 'Copy QR Text'}</span>
              </button>
            </div>

            {canExport && (
              <div data-lenis-prevent className="text-left p-3 bg-[#EEF0F4] rounded-xl border border-slate-900/[0.06] text-[10px] font-mono text-[#5B6475] break-all max-h-20 overflow-y-auto">
                <span className="text-[#171A24] font-bold block mb-0.5 uppercase tracking-wider">Encoded Content:</span>
                {rawQrPayload}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
