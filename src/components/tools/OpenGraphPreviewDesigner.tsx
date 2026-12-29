'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Share2,
  Eye,
  Download,
  RefreshCw,
  Globe,
  Smartphone,
  Monitor,
  AlertTriangle,
  Palette,
} from 'lucide-react';
import { useCustomUi } from '../../context/CustomUiContext';
import CustomSelect from '../ui/CustomSelect';
import CustomTabs from '../ui/CustomTabs';
import CustomCopyButton from '../ui/CustomCopyButton';
import FormField from '../ui/FormField';
import { safeParseJsonResponse, toFriendlyErrorMessage } from '../../utils/friendlyError';

interface OgMetadata {
  title: string;
  description: string;
  url: string;
  siteName: string;
  imageUrl: string;
  cardType: 'summary_large_image' | 'summary';
  locale: string;
  brandColor: string;
}

type BannerTheme = 'light' | 'navy' | 'slate';
type BannerLayout = 'left' | 'centered';

// Unified meta thresholds matching SEO Audit & Launch Readiness (C13, C48)
const TITLE_MIN = 30;
const TITLE_MAX = 60;
const DESC_MIN = 120;
const DESC_MAX = 160;

const INITIAL_METADATA: OgMetadata = {
  title: '',
  description: '',
  url: '',
  siteName: '',
  imageUrl: '',
  cardType: 'summary_large_image',
  locale: 'en_IN',
  brandColor: '#5146D6',
};

function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getLengthStatus(len: number, min: number, max: number): { label: string; colorClass: string } {
  if (len === 0) return { label: `Required (${min}–${max} chars recommended)`, colorClass: 'text-[#687082]' };
  if (len < min) return { label: `${len}/${max} — a little short (recommended ${min}–${max})`, colorClass: 'text-amber-700' };
  if (len > max) return { label: `${len}/${max} — too long (may be cut off in previews)`, colorClass: 'text-rose-600' };
  return { label: `${len}/${max} — good length`, colorClass: 'text-emerald-700' };
}

function cleanSiteName(rawSiteName: string | undefined, pageTitle: string, fallbackUrl: string): string {
  if (rawSiteName && rawSiteName.trim()) return rawSiteName.trim();
  const titleParts = pageTitle.split(/\s[|—–-]\s/).map((p) => p.trim()).filter(Boolean);
  if (titleParts.length > 1) {
    const lastPart = titleParts[titleParts.length - 1];
    if (lastPart.length >= 2 && lastPart.length <= 32) return lastPart;
  }
  try {
    const host = new URL(fallbackUrl).hostname.replace(/^www\./i, '');
    const stem = host.split('.')[0];
    if (stem.toLowerCase() === 'samaxon') return 'SamaXon';
    return stem ? stem.charAt(0).toUpperCase() + stem.slice(1) : host;
  } catch {
    return '';
  }
}

export default function OpenGraphPreviewDesigner() {
  const { showToast } = useCustomUi();
  const [meta, setMeta] = useState<OgMetadata>(INITIAL_METADATA);
  const [activePlatform, setActivePlatform] = useState<
    'whatsapp' | 'twitter' | 'facebook' | 'linkedin' | 'discord' | 'google'
  >('whatsapp');
  const [deviceView, setDeviceView] = useState<'desktop' | 'mobile'>('desktop');
  const [bannerTheme, setBannerTheme] = useState<BannerTheme>('light');
  const [bannerLayout, setBannerLayout] = useState<BannerLayout>('left');
  const [bannerImageStatus, setBannerImageStatus] = useState<'none' | 'loaded' | 'blocked'>('none');

  const [imageLoadError, setImageLoadError] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestUrl, setIngestUrl] = useState('');
  const [ingestError, setIngestError] = useState('');
  const [ingestStatus, setIngestStatus] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const imageUrlTrimmed = meta.imageUrl.trim();
  const hasImageInput = imageUrlTrimmed.length > 0;
  const isImageUrlValid = !hasImageInput || isValidHttpUrl(imageUrlTrimmed);
  const isCanonicalValid = isValidHttpUrl(meta.url);
  const isHexColorValid = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(meta.brandColor.trim());
  const accentColor = isHexColorValid ? meta.brandColor.trim() : '#5146D6';

  // C45: Require valid Title, Description, and URL before enabling Copy/Download
  const requiredFieldsReady = Boolean(
    meta.title.trim().length > 0 && meta.description.trim().length > 0 && isCanonicalValid
  );

  const missingRequirements = useMemo(() => {
    const missing: string[] = [];
    if (!meta.title.trim()) missing.push('Title');
    if (!meta.description.trim()) missing.push('Description');
    if (!meta.url.trim()) missing.push('Page URL');
    else if (!isCanonicalValid) missing.push('a valid https:// URL');
    return missing;
  }, [meta.title, meta.description, meta.url, isCanonicalValid]);

  const titleStatus = getLengthStatus(meta.title.trim().length, TITLE_MIN, TITLE_MAX);
  const descStatus = getLengthStatus(meta.description.trim().length, DESC_MIN, DESC_MAX);

  // Clear stale loaded status when user manually edits fields (C49)
  const updateField = <K extends keyof OgMetadata>(key: K, value: OgMetadata[K]) => {
    setMeta((prev) => ({ ...prev, [key]: value }));
    if (ingestStatus) setIngestStatus('');
    if (key === 'imageUrl') setImageLoadError(false);
  };

  // Render canvas banner (supports theme, accent color, layout, and optional CORS-allowed image)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const paintCanvas = (loadedImg: HTMLImageElement | null) => {
      canvas.width = 1200;
      canvas.height = 630;

      const bgColor =
        bannerTheme === 'navy' ? '#0B1A33' : bannerTheme === 'slate' ? '#171A24' : '#F6F7FA';
      const titleColor = bannerTheme === 'light' ? '#181A20' : '#FFFFFF';
      const descColor = bannerTheme === 'light' ? '#5B6475' : '#CBD5E1';

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 1200, 630);

      if (loadedImg) {
        ctx.save();
        ctx.globalAlpha = bannerTheme === 'light' ? 0.16 : 0.24;
        const scale = Math.max(1200 / loadedImg.width, 630 / loadedImg.height);
        const w = loadedImg.width * scale;
        const h = loadedImg.height * scale;
        ctx.drawImage(loadedImg, (1200 - w) / 2, (630 - h) / 2, w, h);
        ctx.restore();
      }

      // Subtle glow
      const grad = ctx.createRadialGradient(1000, 120, 40, 1000, 120, 600);
      grad.addColorStop(0, `${accentColor}30`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 630);

      // Border frame
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(30, 30, 1140, 570);

      ctx.textAlign = bannerLayout === 'centered' ? 'center' : 'left';
      const xAnchor = bannerLayout === 'centered' ? 600 : 84;
      const maxWidth = bannerLayout === 'centered' ? 920 : 1000;

      // Site label
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText((meta.siteName.trim() || 'YOUR WEBSITE').toUpperCase().slice(0, 40), xAnchor, 125);

      // Wrapped title (clipped gracefully with ellipsis)
      ctx.fillStyle = titleColor;
      ctx.font = 'bold 52px "Plus Jakarta Sans", sans-serif';
      const titleWords = (meta.title.trim() || 'Enter a page title').split(/\s+/);
      let line = '';
      let y = 220;
      let linesDrawn = 0;
      for (let i = 0; i < titleWords.length; i++) {
        const testLine = line ? `${line} ${titleWords[i]}` : titleWords[i];
        if (ctx.measureText(testLine).width > maxWidth && line) {
          ctx.fillText(linesDrawn === 2 ? `${line}…` : line, xAnchor, y);
          if (linesDrawn === 2) {
            line = '';
            break;
          }
          line = titleWords[i];
          y += 66;
          linesDrawn += 1;
        } else {
          line = testLine;
        }
      }
      if (line) {
        ctx.fillText(line, xAnchor, y);
      }

      // Wrapped description
      ctx.fillStyle = descColor;
      ctx.font = '26px "Plus Jakarta Sans", sans-serif';
      const descWords = (meta.description.trim() || 'Enter a page description').split(/\s+/);
      let descLine = '';
      let descY = y + 72;
      let descLines = 0;
      for (let i = 0; i < descWords.length; i++) {
        const test = descLine ? `${descLine} ${descWords[i]}` : descWords[i];
        if (ctx.measureText(test).width > maxWidth && descLine) {
          ctx.fillText(descLines === 2 ? `${descLine}…` : descLine, xAnchor, descY);
          if (descLines === 2) {
            descLine = '';
            break;
          }
          descLine = descWords[i];
          descY += 40;
          descLines += 1;
        } else {
          descLine = test;
        }
      }
      if (descLine && descY <= 515) {
        ctx.fillText(descLine, xAnchor, descY);
      }

      // Footer domain
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 22px monospace';
      const domainText = (meta.url.trim() || 'https://yourwebsite.com')
        .replace(/^https?:\/\//i, '')
        .slice(0, 60);
      ctx.fillText(domainText, xAnchor, 560);
    };

    if (hasImageInput && isImageUrlValid) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        setBannerImageStatus('loaded');
        paintCanvas(img);
      };
      img.onerror = () => {
        setBannerImageStatus('blocked');
        paintCanvas(null);
      };
      img.src = imageUrlTrimmed;
    } else {
      setBannerImageStatus('none');
      paintCanvas(null);
    }
  }, [meta, bannerTheme, bannerLayout, accentColor, hasImageInput, isImageUrlValid, imageUrlTrimmed]);

  const handleIngestUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestUrl.trim()) {
      setIngestError('Enter a website URL first.');
      return;
    }

    const target = /^https?:\/\//i.test(ingestUrl.trim())
      ? ingestUrl.trim()
      : `https://${ingestUrl.trim()}`;

    if (!isValidHttpUrl(target)) {
      setIngestError('Enter a valid website address (for example, https://example.com).');
      return;
    }

    setIngestError('');
    setIngestStatus('');
    setIsIngesting(true);

    try {
      const res = await fetch('/api/tools/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'We could not inspect that website right now. Please try again.'
      );
      if (!parsed.ok || !parsed.data || parsed.data.success === false) {
        setIngestError(parsed.error || 'We could not inspect that website right now.');
        return;
      }

      const data = parsed.data;
      const metaFound = data.meta || data.data?.meta || {};
      const socialSchema = data.socialAndSchema || data.data?.socialAndSchema || {};
      const finalUrl = data.finalUrl || data.data?.finalUrl || target;
      const foundTitle = String(metaFound.ogTitle || metaFound.title || '').trim();
      const foundDesc = String(metaFound.ogDescription || metaFound.metaDescription || '').trim();
      const foundImage = String(metaFound.ogImage || '').trim();
      const foundSiteName = cleanSiteName(
        socialSchema.ogSiteName || metaFound.ogSiteName,
        foundTitle,
        finalUrl
      );

      setImageLoadError(false);
      setMeta((prev) => ({
        ...prev,
        title: foundTitle,
        description: foundDesc,
        url: metaFound.canonicalUrl || finalUrl,
        imageUrl: foundImage,
        siteName: foundSiteName,
      }));

      const missingCount = [foundTitle, foundDesc, foundImage].filter((v) => !v).length;
      if (missingCount === 3) {
        setIngestStatus('Page reached, but no title, description, or share image tags were found.');
      } else {
        setIngestStatus(`Loaded tags from ${finalUrl}. Editing any field will clear this message.`);
      }
      showToast('Loaded existing share tags from the page.', 'success');
    } catch (err: unknown) {
      setIngestError(
        toFriendlyErrorMessage(err, 'We could not reach that website right now.')
      );
    } finally {
      setIsIngesting(false);
    }
  };

  const handleDownloadBanner = () => {
    if (!requiredFieldsReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `og-banner-1200x630-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Downloaded 1200×630 banner PNG.', 'success');
    } catch {
      showToast(
        'Your browser blocked downloading because the external image does not allow copying. Clear the image URL or use a same-site image.',
        'error'
      );
    }
  };

  const generatedMetaTagsHtml = useMemo(() => {
    const t = escapeHtmlAttr(meta.title.trim());
    const d = escapeHtmlAttr(meta.description.trim());
    const u = escapeHtmlAttr(meta.url.trim());
    const s = escapeHtmlAttr(meta.siteName.trim());
    const img = escapeHtmlAttr(isImageUrlValid ? meta.imageUrl.trim() : '');
    return `<!-- Primary Meta Tags -->
<title>${t}</title>
<meta name="title" content="${t}" />
<meta name="description" content="${d}" />
<link rel="canonical" href="${u}" />

<!-- Open Graph / WhatsApp / Facebook / LinkedIn -->
<meta property="og:type" content="website" />
<meta property="og:url" content="${u}" />
<meta property="og:site_name" content="${s}" />
<meta property="og:title" content="${t}" />
<meta property="og:description" content="${d}" />${img ? `\n<meta property="og:image" content="${img}" />\n<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />` : ''}
<meta property="og:locale" content="${escapeHtmlAttr(meta.locale)}" />

<!-- Twitter / X -->
<meta name="twitter:card" content="${meta.cardType}" />
<meta name="twitter:url" content="${u}" />
<meta name="twitter:title" content="${t}" />
<meta name="twitter:description" content="${d}" />${img ? `\n<meta name="twitter:image" content="${img}" />` : ''}`;
  }, [meta, isImageUrlValid]);

  const previewMaxWidth = deviceView === 'mobile' ? 'max-w-[340px]' : 'max-w-lg';
  const displayDomain = (meta.url.trim() || 'yourwebsite.com')
    .replace(/^https?:\/\//i, '')
    .split('/')[0];

  const renderPreviewImage = (aspectClass = 'aspect-[1.91/1]') => {
    if (!hasImageInput) {
      return (
        <div className={`${aspectClass} w-full bg-[#E9ECF1] flex items-center justify-center p-4 text-center`}>
          <span className="text-xs text-[#687082]">Add an image URL to preview a thumbnail</span>
        </div>
      );
    }
    if (!isImageUrlValid) {
      return (
        <div className={`${aspectClass} w-full bg-rose-50 flex items-center justify-center p-4 text-center`}>
          <span className="text-xs text-rose-700 font-medium">
            That image address does not look valid. Enter a full https:// link.
          </span>
        </div>
      );
    }
    if (imageLoadError) {
      return (
        <div className={`${aspectClass} w-full bg-amber-50 flex items-center justify-center p-4 text-center`}>
          <span className="text-xs text-amber-800 font-medium">
            Could not load that image. Check that the link is public and points to an image file.
          </span>
        </div>
      );
    }
    return (
      <div className={`${aspectClass} w-full bg-[#E9ECF1] relative overflow-hidden`}>
        <img
          src={imageUrlTrimmed}
          alt={meta.title || 'Share card preview'}
          className="w-full h-full object-cover"
          onError={() => setImageLoadError(true)}
        />
      </div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in text-[#181A20]" id="open-graph-preview-tool">
      {/* Intro Banner */}
      <div className="soft-bento-card p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5146D6]/10 border border-[#5146D6]/20 text-[#5146D6] text-xs font-mono font-bold uppercase tracking-wider">
            <Share2 className="w-3.5 h-3.5" />
            <span>Link Share Preview &amp; Banner Builder</span>
          </div>
          <p className="text-xs sm:text-sm text-[#5B6475] max-w-3xl leading-relaxed">
            Preview how a link looks when shared on WhatsApp, Twitter/X, Facebook, LinkedIn, Discord, and search results on desktop or mobile. Design a 1200×630 banner PNG and copy clean HTML share tags. Loading a URL sends that address to our server to read its page tags.
          </p>
        </div>
      </div>

      {/* URL Load Bar */}
      <div className="soft-card-elevated p-4 sm:p-5 rounded-2xl space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#181A20] flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#5146D6]" />
          <span>Load Existing Tags From a URL (Optional)</span>
        </h3>
        <form onSubmit={handleIngestUrl} noValidate className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={ingestUrl}
            onChange={(e) => {
              setIngestUrl(e.target.value);
              if (ingestError) setIngestError('');
            }}
            placeholder="e.g. https://yourwebsite.com"
            className="soft-input flex-1 h-11 px-4 text-xs rounded-xl"
            disabled={isIngesting}
          />
          <button
            type="submit"
            disabled={isIngesting || !ingestUrl.trim()}
            className="soft-pill-primary h-11 px-6 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shrink-0"
          >
            {isIngesting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Reading Tags...</span>
              </>
            ) : (
              <>
                <Globe className="w-3.5 h-3.5" />
                <span>Load Live Tags</span>
              </>
            )}
          </button>
        </form>
        {!ingestUrl.trim() && !ingestError && (
          <p className="text-[11px] text-[#687082]">
            Enter a website address above to enable Load Live Tags, or fill in the fields manually below.
          </p>
        )}
        {ingestError && (
          <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5" role="alert">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{ingestError}</span>
          </p>
        )}
        {ingestStatus && !ingestError && (
          <p className="text-xs text-emerald-700 font-medium">{ingestStatus}</p>
        )}
      </div>

      {/* Main Designer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form */}
        <div className="lg:col-span-5 soft-card-elevated p-6 rounded-3xl space-y-5">
          <div className="border-b border-[#E3E6EE] pb-3">
            <h3 className="font-display text-sm font-bold text-[#181A20] uppercase tracking-wider">
              Link Details
            </h3>
            <p className="text-xs text-[#687082]">
              Title, Description, and Page URL are required before copying or downloading.
            </p>
          </div>

          <FormField label="Page / Share Title" required>
            <input
              type="text"
              value={meta.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Custom Websites Delivered in 48 Hours"
              className="soft-input w-full h-10 px-3.5 text-xs rounded-xl"
            />
            <span className={`block text-[11px] font-medium mt-1 ${titleStatus.colorClass}`}>
              {titleStatus.label}
            </span>
          </FormField>

          <FormField label="Description" required>
            <textarea
              rows={3}
              value={meta.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="e.g. Clear summary of what visitors will find on this page."
              className="soft-input w-full p-3 text-xs rounded-xl"
            />
            <span className={`block text-[11px] font-medium mt-1 ${descStatus.colorClass}`}>
              {descStatus.label}
            </span>
          </FormField>

          <FormField label="Page URL (Canonical)" required>
            <input
              type="text"
              value={meta.url}
              onChange={(e) => updateField('url', e.target.value)}
              placeholder="e.g. https://yourwebsite.com/page"
              className="soft-input w-full h-10 px-3.5 text-xs font-mono rounded-xl"
            />
            {meta.url.trim() && !isCanonicalValid && (
              <span className="block text-[11px] text-rose-600 font-medium mt-1">
                Enter a full website address starting with https:// or http://.
              </span>
            )}
          </FormField>

          {/* C49: Elevated z-index so dropdown never clips the field below */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-30">
            <FormField label="Site Name">
              <input
                type="text"
                value={meta.siteName}
                onChange={(e) => updateField('siteName', e.target.value)}
                placeholder="e.g. Your Brand"
                className="soft-input w-full h-10 px-3 text-xs rounded-xl"
              />
            </FormField>

            <div className="relative z-30">
              <CustomSelect
                label="Twitter / X Card Size"
                value={meta.cardType}
                onChange={(v) => updateField('cardType', v as any)}
                options={[
                  { value: 'summary_large_image', label: 'Large Image (1200×630)' },
                  { value: 'summary', label: 'Small Thumbnail' },
                ]}
              />
            </div>
          </div>

          <div className="relative z-10">
            <FormField
              label="Card Image URL (Optional)"
              description="Direct link to an image (JPG, PNG, or WebP) shown in previews."
            >
              <input
                type="text"
                value={meta.imageUrl}
                onChange={(e) => updateField('imageUrl', e.target.value)}
                placeholder="e.g. https://yourwebsite.com/share-image.png"
                className="soft-input w-full h-10 px-3.5 text-xs font-mono rounded-xl"
              />
              {hasImageInput && !isImageUrlValid && (
                <span className="block text-[11px] text-rose-600 font-medium mt-1">
                  Enter a valid https:// image link.
                </span>
              )}
              {hasImageInput && isImageUrlValid && imageLoadError && (
                <span className="block text-[11px] text-amber-700 font-medium mt-1">
                  This image could not be loaded. Check the link is public.
                </span>
              )}
            </FormField>
          </div>
        </div>

        {/* Right Area: Previews & Banner Designer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="soft-bento-card p-6 rounded-3xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-sm font-bold text-[#181A20] uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#5146D6]" />
                <span>Link Share Preview</span>
              </h3>

              {/* C44: Real Desktop / Mobile toggle */}
              <div className="inline-flex items-center p-1 rounded-xl bg-[#E9ECF1] gap-1" role="group" aria-label="Preview screen width">
                <button
                  type="button"
                  onClick={() => setDeviceView('desktop')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    deviceView === 'desktop' ? 'bg-white text-[#181A20] shadow-xs' : 'text-[#5B6475]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceView('mobile')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    deviceView === 'mobile' ? 'bg-white text-[#181A20] shadow-xs' : 'text-[#5B6475]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {/* C43: Real WhatsApp tab included */}
            <div className="overflow-x-auto sx-modal-scroll pb-1">
              <CustomTabs
                tabs={[
                  { id: 'whatsapp', label: 'WhatsApp' },
                  { id: 'twitter', label: 'Twitter / X' },
                  { id: 'facebook', label: 'Facebook' },
                  { id: 'linkedin', label: 'LinkedIn' },
                  { id: 'discord', label: 'Discord' },
                  { id: 'google', label: 'Search Result' },
                ]}
                activeTab={activePlatform}
                onChange={(p) => setActivePlatform(p as any)}
              />
            </div>

            <div className={`${previewMaxWidth} mx-auto transition-all duration-200`}>
              {/* WhatsApp Preview */}
              {activePlatform === 'whatsapp' && (
                <div className="bg-[#E5DDD5] p-4 rounded-2xl">
                  <div className="bg-[#DCF8C6] rounded-xl p-2 space-y-2 shadow-xs max-w-full">
                    <div className="bg-black/[0.04] rounded-lg overflow-hidden">
                      {renderPreviewImage('aspect-[1.91/1]')}
                      <div className="p-2.5 space-y-0.5">
                        <h5 className="font-bold text-xs text-[#111B21] line-clamp-2 break-words">
                          {meta.title.trim() || 'Your page title'}
                        </h5>
                        <p className="text-[11px] text-[#54656F] line-clamp-2 break-words">
                          {meta.description.trim() || 'Your page description appears here.'}
                        </p>
                        <span className="text-[10px] text-[#667781] block truncate">
                          {displayDomain}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#111B21] px-1 truncate underline">
                      {meta.url.trim() || 'https://yourwebsite.com'}
                    </p>
                  </div>
                </div>
              )}

              {/* Twitter / X */}
              {activePlatform === 'twitter' && (
                <div className="soft-card-elevated p-4 rounded-2xl">
                  <div className="rounded-xl overflow-hidden border border-[#E3E6EE] bg-[#F6F7FA]">
                    {meta.cardType === 'summary' ? (
                      <div className="flex items-stretch">
                        <div className="w-28 shrink-0">{renderPreviewImage('aspect-square h-full')}</div>
                        <div className="p-3 bg-white min-w-0 flex-1">
                          <span className="text-[11px] text-[#687082] font-mono block truncate">{displayDomain}</span>
                          <h5 className="font-bold text-xs text-[#181A20] line-clamp-1 mt-0.5 break-words">
                            {meta.title.trim() || 'Your page title'}
                          </h5>
                          <p className="text-[11px] text-[#687082] line-clamp-2 mt-0.5 break-words">
                            {meta.description.trim() || 'Your page description appears here.'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        {renderPreviewImage()}
                        <div className="p-3 bg-white">
                          <span className="text-[11px] text-[#687082] font-mono block truncate">{displayDomain}</span>
                          <h5 className="font-bold text-xs sm:text-sm text-[#181A20] line-clamp-1 mt-0.5 break-words">
                            {meta.title.trim() || 'Your page title'}
                          </h5>
                          <p className="text-[11.5px] text-[#687082] line-clamp-2 mt-0.5 break-words">
                            {meta.description.trim() || 'Your page description appears here.'}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Facebook */}
              {activePlatform === 'facebook' && (
                <div className="soft-card-elevated p-4 rounded-2xl">
                  <div className="border border-[#E3E6EE] bg-[#F6F7FA] rounded-xl overflow-hidden">
                    {renderPreviewImage()}
                    <div className="p-3 border-t border-[#E3E6EE] bg-white">
                      <span className="text-[10px] font-bold text-[#687082] uppercase tracking-wider block truncate">
                        {(meta.siteName.trim() || displayDomain).toUpperCase()}
                      </span>
                      <h5 className="font-bold text-sm text-[#181A20] mt-0.5 line-clamp-1 break-words">
                        {meta.title.trim() || 'Your page title'}
                      </h5>
                      <p className="text-xs text-[#687082] line-clamp-2 mt-0.5 break-words">
                        {meta.description.trim() || 'Your page description appears here.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* LinkedIn */}
              {activePlatform === 'linkedin' && (
                <div className="soft-card-elevated p-4 rounded-2xl">
                  <div className="border border-[#E3E6EE] rounded-lg overflow-hidden bg-white">
                    {renderPreviewImage()}
                    <div className="p-3">
                      <h5 className="font-bold text-xs sm:text-sm text-[#181A20] line-clamp-2 break-words">
                        {meta.title.trim() || 'Your page title'}
                      </h5>
                      <span className="text-[11px] text-[#687082] font-mono block mt-1 truncate">
                        {displayDomain}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Discord */}
              {activePlatform === 'discord' && (
                <div className="soft-card-elevated p-4 rounded-2xl">
                  <div className="border-l-4 border-[#5146D6] space-y-1.5 bg-[#F6F7FA] p-3 rounded-r-lg border border-[#E3E6EE]">
                    <span className="text-[11px] font-bold text-[#687082] block truncate">
                      {meta.siteName.trim() || displayDomain}
                    </span>
                    <h5 className="text-sm font-bold text-[#5146D6] line-clamp-2 break-words">
                      {meta.title.trim() || 'Your page title'}
                    </h5>
                    <p className="text-xs text-[#687082] line-clamp-3 break-words">
                      {meta.description.trim() || 'Your page description appears here.'}
                    </p>
                    {hasImageInput && (
                      <div className="mt-2 rounded-lg overflow-hidden max-w-sm border border-[#E3E6EE]">
                        {renderPreviewImage()}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Search Result */}
              {activePlatform === 'google' && (
                <div className="soft-card-elevated p-5 rounded-2xl space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#5146D6]/10 flex items-center justify-center text-xs font-bold text-[#5146D6] shrink-0">
                      {(meta.siteName.trim() || displayDomain || 'W').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs text-[#181A20] font-medium truncate">
                        {meta.siteName.trim() || displayDomain}
                      </span>
                      <span className="block text-[10px] text-[#687082] font-mono truncate">
                        {meta.url.trim() || 'https://yourwebsite.com'}
                      </span>
                    </div>
                  </div>
                  <h5 className="text-base text-[#1a0dab] font-medium pt-1 line-clamp-1 break-words">
                    {meta.title.trim() || 'Your page title'}
                  </h5>
                  <p className="text-xs text-[#687082] leading-relaxed line-clamp-2 pt-0.5 break-words">
                    {meta.description.trim() || 'Your page description appears here.'}
                  </p>
                </div>
              )}
            </div>
            <p className="text-[11px] text-[#687082] text-center">
              Preview only — actual appearance can vary slightly across apps and screen sizes.
            </p>
          </div>

          {/* C46 & C47: Banner Designer with real controls */}
          <div className="soft-card-elevated p-6 rounded-3xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-[#181A20] uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#5146D6]" />
                  <span>1200×630 Share Banner Builder</span>
                </h4>
                <p className="text-xs text-[#687082]">
                  Customize theme, accent color, and text alignment below.
                </p>
              </div>
              <button
                type="button"
                disabled={!requiredFieldsReady}
                onClick={handleDownloadBanner}
                className="soft-pill-primary px-4 py-2 text-xs font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>

            {!requiredFieldsReady && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                To download the PNG or copy tags, fill in: {missingRequirements.join(', ')}.
              </p>
            )}

            {/* Real banner controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#5B6475] mb-1">Background</label>
                <div className="flex gap-1.5">
                  {(['light', 'navy', 'slate'] as BannerTheme[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setBannerTheme(t)}
                      className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer border ${
                        bannerTheme === t
                          ? 'bg-[#5146D6] text-white border-[#5146D6]'
                          : 'bg-white text-[#5B6475] border-[#E3E6EE]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#5B6475] mb-1">Alignment</label>
                <div className="flex gap-1.5">
                  {(['left', 'centered'] as BannerLayout[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setBannerLayout(l)}
                      className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer border ${
                        bannerLayout === l
                          ? 'bg-[#5146D6] text-white border-[#5146D6]'
                          : 'bg-white text-[#5B6475] border-[#E3E6EE]'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="og-accent-input" className="block text-[11px] font-bold text-[#5B6475] mb-1">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Pick banner accent color"
                    value={accentColor}
                    onChange={(e) => updateField('brandColor', e.target.value)}
                    className="w-9 h-8 rounded cursor-pointer border border-[#E3E6EE]"
                  />
                  <input
                    id="og-accent-input"
                    type="text"
                    value={meta.brandColor}
                    onChange={(e) => updateField('brandColor', e.target.value)}
                    placeholder="#5146D6"
                    className="soft-input flex-1 min-w-0 h-8 px-2.5 text-xs font-mono rounded-lg"
                  />
                </div>
                {!isHexColorValid && (
                  <span className="text-[10px] text-rose-600 block mt-0.5">Use a valid hex color (e.g. #5146D6).</span>
                )}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E3E6EE] bg-[#F6F7FA]">
              <canvas ref={canvasRef} className="w-full h-auto block" />
            </div>

            <p className="text-[11px] text-[#687082]">
              {bannerImageStatus === 'loaded'
                ? 'Your Card Image URL is blended into the banner background.'
                : bannerImageStatus === 'blocked'
                ? 'Text-only banner shown: the external image blocked cross-site drawing, so it cannot be placed inside the PNG.'
                : 'Text-only banner generated from your title, description, and URL.'}
            </p>
          </div>
        </div>
      </div>

      {/* Code Export Box */}
      <div className="soft-card-elevated p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-bold text-[#181A20]">
              HTML Share Tags
            </h4>
            <p className="text-xs text-[#687082]">
              Paste these tags into your page&apos;s <code className="font-mono">&lt;head&gt;</code> section.
            </p>
          </div>
          {requiredFieldsReady ? (
            <CustomCopyButton text={generatedMetaTagsHtml} label="Copy HTML Tags" />
          ) : (
            <button
              type="button"
              disabled
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#E9ECF1] text-[#8C95A6] cursor-not-allowed"
            >
              Copy HTML Tags
            </button>
          )}
        </div>

        <pre
          data-lenis-prevent
          className="soft-input p-4 rounded-2xl text-[#181A20] text-xs font-mono overflow-x-auto leading-relaxed"
        >
          {requiredFieldsReady
            ? generatedMetaTagsHtml
            : `Fill in ${missingRequirements.join(', ')} above to generate complete HTML share tags.`}
        </pre>
      </div>
    </div>
  );
}
