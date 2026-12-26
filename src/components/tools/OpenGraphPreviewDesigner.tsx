import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Share2, Eye, Download, Copy, RefreshCw, Globe, 
  Image as ImageIcon, Check, AlertTriangle, Sparkles, 
  Palette, Smartphone, Monitor, Layers, ArrowRight, ExternalLink
} from 'lucide-react';
import { useCustomUi } from '../../context/CustomUiContext';
import CustomSelect from '../ui/CustomSelect';
import CustomTabs from '../ui/CustomTabs';
import CustomCopyButton from '../ui/CustomCopyButton';
import CustomExportControls from '../ui/CustomExportControls';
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

const INITIAL_METADATA: OgMetadata = {
  title: '',
  description: '',
  url: '',
  siteName: '',
  imageUrl: '',
  cardType: 'summary_large_image',
  locale: 'en_IN',
  brandColor: '#6355E8'
};

export default function OpenGraphPreviewDesigner() {
  const { showToast } = useCustomUi();
  const [meta, setMeta] = useState<OgMetadata>(INITIAL_METADATA);
  const [activePlatform, setActivePlatform] = useState<'twitter' | 'facebook' | 'linkedin' | 'discord' | 'google'>('twitter');
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestUrl, setIngestUrl] = useState('');
  const [ingestError, setIngestError] = useState('');
  const [ingestStatus, setIngestStatus] = useState('');

  // Canvas ref for generating custom 1200x630 image
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Render canvas banner
  const drawBanner = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1200 x 630 dimensions (standard Open Graph specification)
    canvas.width = 1200;
    canvas.height = 630;

    // Background fill (Soft-3D Light Editorial Banner)
    ctx.fillStyle = '#F6F7FA';
    ctx.fillRect(0, 0, 1200, 630);

    // Decorative gradient glow
    const grad = ctx.createRadialGradient(1000, 150, 50, 1000, 150, 600);
    grad.addColorStop(0, 'rgba(99, 85, 232, 0.16)');
    grad.addColorStop(1, 'rgba(246, 247, 250, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // Border line
    ctx.strokeStyle = '#6355E8';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, 1140, 570);

    // Tag Pill
    ctx.fillStyle = '#6355E8';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText((meta.siteName || 'YOUR SITE').toUpperCase(), 80, 120);

    // Title text wrapping
    ctx.fillStyle = '#181A20';
    ctx.font = 'bold 52px "Plus Jakarta Sans", sans-serif';
    const titleWords = (meta.title || 'Your Title').split(' ');
    let line = '';
    let y = 220;
    for (let n = 0; n < titleWords.length; n++) {
      const testLine = line + titleWords[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > 950 && n > 0) {
        ctx.fillText(line, 80, y);
        line = titleWords[n] + ' ';
        y += 65;
        if (y > 380) break;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 80, y);

    // Description text wrapping
    ctx.fillStyle = '#687082';
    ctx.font = '26px "Plus Jakarta Sans", sans-serif';
    const descWords = (meta.description || 'Description').split(' ');
    let descLine = '';
    let descY = y + 70;
    for (let i = 0; i < descWords.length; i++) {
      const test = descLine + descWords[i] + ' ';
      if (ctx.measureText(test).width > 900 && i > 0) {
        ctx.fillText(descLine, 80, descY);
        descLine = descWords[i] + ' ';
        descY += 38;
        if (descY > 520) break;
      } else {
        descLine = test;
      }
    }
    ctx.fillText(descLine, 80, descY);

    // Domain Footer
    ctx.fillStyle = '#6355E8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText((meta.url || 'https://yourwebsite.com').replace(/^https?:\/\//, ''), 80, 560);
  };

  useEffect(() => {
    drawBanner();
  }, [meta]);

  // Handle URL Ingestion
  const handleIngestUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestUrl.trim()) return;

    let target = ingestUrl.trim();
    if (!/^https?:\/\//i.test(target)) {
      target = 'https://' + target;
    }

    try {
      new URL(target);
    } catch {
      setIngestError('Enter a valid URL starting with https://');
      return;
    }

    setIngestError('');
    setIngestStatus('');
    setIsIngesting(true);

    try {
      const res = await fetch('/api/tools/seo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target })
      });

      const parsed = await safeParseJsonResponse<any>(
        res,
        'We could not inspect that website right now. Please try again in a moment.'
      );
      if (!parsed.ok || !parsed.data || parsed.data.success === false) {
        setIngestError(parsed.error || 'We could not inspect that website right now. Please try again in a moment.');
        setIsIngesting(false);
        return;
      }

      const data = parsed.data;
      const metaFound = data.meta || data.data?.meta || {};
      const finalUrl = data.finalUrl || data.data?.finalUrl || target;
      const foundTitle = metaFound.ogTitle || metaFound.title || '';
      const foundDesc = metaFound.ogDescription || metaFound.metaDescription || '';
      const foundImage = metaFound.ogImage || '';

      setMeta(prev => ({
        ...prev,
        title: foundTitle,
        description: foundDesc,
        url: metaFound.canonicalUrl || finalUrl,
        imageUrl: foundImage,
        siteName: metaFound.ogSiteName || new URL(finalUrl).hostname.replace(/^www\./, '')
      }));

      const missingCount = [foundTitle, foundDesc, foundImage].filter(v => !v).length;
      if (missingCount === 3) {
        setIngestStatus('Page reached, but no title, description, or social image tags were found on that address.');
      } else {
        setIngestStatus(`Loaded tags from ${finalUrl}`);
      }
      showToast('Loaded existing tags from the page.', 'success');
    } catch (err: unknown) {
      setIngestError(
        toFriendlyErrorMessage(
          err,
          'We could not reach that website right now. Please try again in a moment.'
        )
      );
    } finally {
      setIsIngesting(false);
    }
  };

  // Download generated canvas banner as PNG
  const handleDownloadBanner = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `og-banner-1200x630-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    showToast('Downloaded 1200x630px Open Graph banner PNG.', 'success');
  };

  // Generate HTML Meta tags
  const generatedMetaTagsHtml = useMemo(() => {
    return `<!-- Primary Meta Tags -->
<title>${meta.title}</title>
<meta name="title" content="${meta.title}" />
<meta name="description" content="${meta.description}" />
<link rel="canonical" href="${meta.url}" />

<!-- Open Graph / Facebook / LinkedIn -->
<meta property="og:type" content="website" />
<meta property="og:url" content="${meta.url}" />
<meta property="og:site_name" content="${meta.siteName}" />
<meta property="og:title" content="${meta.title}" />
<meta property="og:description" content="${meta.description}" />
<meta property="og:image" content="${meta.imageUrl}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:locale" content="${meta.locale}" />

<!-- Twitter / X -->
<meta name="twitter:card" content="${meta.cardType}" />
<meta name="twitter:url" content="${meta.url}" />
<meta name="twitter:title" content="${meta.title}" />
<meta name="twitter:description" content="${meta.description}" />
<meta name="twitter:image" content="${meta.imageUrl}" />`;
  }, [meta]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in text-[#181A20]" id="open-graph-preview-tool">
      {/* Header Banner */}
      <div className="soft-bento-card p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-[#6355E8]/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6355E8]/10 border border-[#6355E8]/20 text-[#6355E8] text-xs font-mono font-bold uppercase tracking-wider">
            <Share2 className="w-3.5 h-3.5" />
            <span>Social Sharing & Card Design Engine</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#181A20]">
            Open Graph Preview Designer
          </h2>
          <p className="text-xs sm:text-sm text-[#687082] max-w-3xl leading-relaxed">
            Craft, test, and render high-conversion social sharing cards across Twitter/X, Facebook, LinkedIn, Discord, and Google Search. Export pixel-perfect 1200x630px Open Graph banners and production-ready HTML meta tags.
          </p>
        </div>
      </div>

      {/* URL Fetch Ingestion Bar */}
      <div className="soft-card-elevated p-4 sm:p-5 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#181A20] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#6355E8]" />
            <span>Inspect Existing URL Meta Tags (Optional)</span>
          </h3>
        </div>
        <form onSubmit={handleIngestUrl} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={ingestUrl}
            onChange={(e) => setIngestUrl(e.target.value)}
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
        {ingestError && (
          <p className="text-xs text-rose-600 font-medium" role="alert">{ingestError}</p>
        )}
        {ingestStatus && !ingestError && (
          <p className="text-xs text-emerald-700 font-medium">{ingestStatus}</p>
        )}
      </div>

      {/* Main Designer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Inputs (5 Cols) */}
        <div className="lg:col-span-5 soft-card-elevated p-6 rounded-3xl space-y-5">
          <div className="border-b border-[#E3E6EE] pb-3">
            <h3 className="font-display text-sm font-bold text-[#181A20] uppercase tracking-wider">
              Open Graph Parameters
            </h3>
            <p className="text-xs text-[#687082]">Live adjustments immediately refresh previews.</p>
          </div>

          <FormField
            label="Page / Open Graph Title"
            required
            description={`Recommended under 60 characters (${meta.title.length}/60)`}
          >
            <input
              type="text"
              value={meta.title}
              onChange={(e) => setMeta({ ...meta, title: e.target.value })}
              className="soft-input w-full h-10 px-3.5 text-xs rounded-xl"
            />
          </FormField>

          <FormField
            label="Meta Description"
            required
            description={`Recommended 120–160 characters (${meta.description.length}/160)`}
          >
            <textarea
              rows={3}
              value={meta.description}
              onChange={(e) => setMeta({ ...meta, description: e.target.value })}
              className="soft-input w-full p-3 text-xs rounded-xl"
            />
          </FormField>

          <FormField
            label="Canonical URL"
            required
          >
            <input
              type="text"
              value={meta.url}
              onChange={(e) => setMeta({ ...meta, url: e.target.value })}
              className="soft-input w-full h-10 px-3.5 text-xs font-mono rounded-xl"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Site Name">
              <input
                type="text"
                value={meta.siteName}
                onChange={(e) => setMeta({ ...meta, siteName: e.target.value })}
                className="soft-input w-full h-10 px-3 text-xs rounded-xl"
              />
            </FormField>

            <CustomSelect
              label="Twitter Card Type"
              value={meta.cardType}
              onChange={(v) => setMeta({ ...meta, cardType: v as any })}
              options={[
                { value: 'summary_large_image', label: 'Large Image (1200x630)' },
                { value: 'summary', label: 'Small Thumbnail' }
              ]}
            />
          </div>

          <FormField
            label="Card Image URL (og:image)"
            description="Use a direct URL or generate with our canvas generator below."
          >
            <input
              type="text"
              value={meta.imageUrl}
              onChange={(e) => setMeta({ ...meta, imageUrl: e.target.value })}
              className="soft-input w-full h-10 px-3.5 text-xs font-mono rounded-xl"
            />
          </FormField>
        </div>

        {/* Right Area: Previews & Canvas Generator (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="soft-bento-card p-6 rounded-3xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#181A20] uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#6355E8]" />
                <span>Live Feed Unfurl Simulation</span>
              </h3>
            </div>

            {/* Platform Selector */}
            <CustomTabs
              tabs={[
                { id: 'twitter', label: 'Twitter / X' },
                { id: 'facebook', label: 'Facebook / Meta' },
                { id: 'linkedin', label: 'LinkedIn' },
                { id: 'discord', label: 'Discord' },
                { id: 'google', label: 'Google Search' }
              ]}
              activeTab={activePlatform}
              onChange={(p) => setActivePlatform(p as any)}
            />

            {/* Twitter / X Mock */}
            {activePlatform === 'twitter' && (
              <div className="soft-card-elevated p-4 rounded-2xl space-y-2 animate-fade-in max-w-lg mx-auto">
                <div className="rounded-xl overflow-hidden border border-[#E3E6EE] bg-[#F6F7FA]">
                  <div className="aspect-[1.91/1] w-full bg-[#E9ECF1] relative overflow-hidden flex items-center justify-center">
                    {meta.imageUrl ? (
                      <img 
                        src={meta.imageUrl} 
                        alt={meta.title || 'Card preview'} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-xs font-mono text-[#687082]">Add an image URL to preview</span>
                    )}
                    {meta.siteName && (
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#181A20]/80 text-white rounded text-[10px] font-mono">
                        {meta.siteName}
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-white">
                    <span className="text-[11px] text-[#687082] font-mono block truncate">
                      {(meta.url || 'yourwebsite.com').replace(/^https?:\/\//, '')}
                    </span>
                    <h5 className="font-bold text-xs sm:text-sm text-[#181A20] line-clamp-1 mt-0.5">
                      {meta.title || 'Your page title'}
                    </h5>
                    <p className="text-[11.5px] text-[#687082] line-clamp-2 mt-0.5">
                      {meta.description || 'Your page description appears here.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Facebook Mock */}
            {activePlatform === 'facebook' && (
              <div className="soft-card-elevated p-4 rounded-2xl space-y-2 animate-fade-in max-w-lg mx-auto">
                <div className="border border-[#E3E6EE] bg-[#F6F7FA] rounded-xl overflow-hidden">
                  <div className="aspect-[1.91/1] w-full bg-[#E9ECF1] flex items-center justify-center">
                    {meta.imageUrl ? (
                      <img 
                        src={meta.imageUrl} 
                        alt={meta.title || 'Card preview'} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <span className="text-xs font-mono text-[#687082]">Add an image URL to preview</span>
                    )}
                  </div>
                  <div className="p-3 border-t border-[#E3E6EE] bg-white">
                    <span className="text-[10px] font-bold text-[#687082] uppercase tracking-wider block">
                      {(meta.siteName || 'yourwebsite.com').toUpperCase()}
                    </span>
                    <h5 className="font-bold text-sm text-[#181A20] mt-0.5 line-clamp-1">
                      {meta.title || 'Your page title'}
                    </h5>
                    <p className="text-xs text-[#687082] line-clamp-2 mt-0.5">
                      {meta.description || 'Your page description appears here.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* LinkedIn Mock */}
            {activePlatform === 'linkedin' && (
              <div className="soft-card-elevated p-4 rounded-2xl space-y-2 animate-fade-in max-w-lg mx-auto">
                <div className="border border-[#E3E6EE] rounded-lg overflow-hidden bg-white">
                  <div className="aspect-[1.91/1] w-full bg-[#E9ECF1] flex items-center justify-center">
                    {meta.imageUrl ? (
                      <img 
                        src={meta.imageUrl} 
                        alt={meta.title || 'Card preview'} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <span className="text-xs font-mono text-[#687082]">Add an image URL to preview</span>
                    )}
                  </div>
                  <div className="p-3">
                    <h5 className="font-bold text-xs sm:text-sm text-[#181A20] line-clamp-1">
                      {meta.title || 'Your page title'}
                    </h5>
                    <span className="text-[11px] text-[#687082] font-mono block mt-1">
                      {(meta.url || 'yourwebsite.com').replace(/^https?:\/\//, '').split('/')[0]}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Discord Mock */}
            {activePlatform === 'discord' && (
              <div className="soft-card-elevated p-4 rounded-2xl space-y-2 animate-fade-in max-w-lg mx-auto">
                <div className="border-l-4 border-[#6355E8] pl-3 py-1 space-y-1.5 bg-[#F6F7FA] p-3 rounded-r-lg border border-[#E3E6EE]">
                  <span className="text-[11px] font-bold text-[#687082] block">{meta.siteName}</span>
                  <h5 className="text-sm font-bold text-[#6355E8] hover:underline cursor-pointer">
                    {meta.title}
                  </h5>
                  <p className="text-xs text-[#687082] line-clamp-3">
                    {meta.description}
                  </p>
                  <div className="mt-2 rounded-lg overflow-hidden max-w-sm aspect-[1.91/1] border border-[#E3E6EE]">
                    <img src={meta.imageUrl} alt={meta.title} className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            )}

            {/* Google Search Mock */}
            {activePlatform === 'google' && (
              <div className="soft-card-elevated p-5 rounded-2xl space-y-1 animate-fade-in max-w-lg mx-auto">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#6355E8]/10 flex items-center justify-center text-xs font-bold text-[#6355E8]">
                    S
                  </div>
                  <div>
                    <span className="block text-xs text-[#181A20] font-medium">{meta.siteName}</span>
                    <span className="block text-[10px] text-[#687082] font-mono">{meta.url}</span>
                  </div>
                </div>
                <h5 className="text-base text-[#1a0dab] hover:underline cursor-pointer font-medium pt-1 line-clamp-1">
                  {meta.title}
                </h5>
                <p className="text-xs text-[#687082] leading-relaxed line-clamp-2 pt-0.5">
                  {meta.description}
                </p>
              </div>
            )}
          </div>

          {/* Canvas Dynamic Generator Box */}
          <div className="soft-card-elevated p-6 rounded-3xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-[#181A20] uppercase tracking-wider">
                  Automated 1200x630 Open Graph Banner Render
                </h4>
                <p className="text-xs text-[#687082]">Rendered dynamically with high-resolution HTML5 Canvas.</p>
              </div>
              <button
                type="button"
                onClick={handleDownloadBanner}
                className="soft-pill-primary px-4 py-2 text-xs font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E3E6EE] bg-[#F6F7FA] shadow-inner">
              <canvas
                ref={canvasRef}
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Code Export Box */}
      <div className="soft-card-elevated p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-display text-base font-bold text-[#181A20]">
              HTML Open Graph & Twitter Card Meta Tags
            </h4>
            <p className="text-xs text-[#687082]">
              Paste these tags into your HTML &lt;head&gt; container.
            </p>
          </div>
          <CustomCopyButton text={generatedMetaTagsHtml} label="Copy HTML Tags" />
        </div>

        <pre
          data-lenis-prevent
          className="soft-input p-4 rounded-2xl text-[#181A20] text-xs font-mono overflow-x-auto leading-relaxed"
        >
          {generatedMetaTagsHtml}
        </pre>
      </div>
    </div>
  );
}
