import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  LayoutGrid,
  ArrowLeft,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  Search,
  X,
} from 'lucide-react';
import SEO from '../components/SEO';
import ToolsOverview from '../components/tools/ToolsOverview';
import { CategoryDetailView } from '../components/tools/CategoryDetailView';
import {
  getAllCatalogTools,
  getCatalogToolById,
  getCategoryBySlug,
  getCategoryForTool,
  isRemovedToolSlug,
} from '../data/toolsCatalog';
import {
  getToolsConfig,
  fetchToolsStatusFromServer,
  isToolPubliclyVisible,
  ToolItemConfig,
  CuratedToolId,
} from '../utils/toolsConfig';
import { resetScrollToTop, resizeSmoothScroll } from '../utils/motion';
import {
  getToolSeoMetadata,
  generateToolJsonLdSchema,
  generateToolFaqSchema,
  generateToolHowToSchema,
} from '../data/toolsSeoKeywords';
import { getToolSeoContent } from '../data/toolsSeoContent';
import ToolSeoContent from '../components/tools/ToolSeoContent';
import { SkeletonToolWorkspace } from '../components/ui/CustomLoadingState';
import PageHeroBanner from '../components/ui/PageHeroBanner';

// Code-split the 29 curated power tool engines so they only load on demand
const WebsiteAnalyzer = React.lazy(() => import('../components/tools/WebsiteAnalyzer'));
const WebsiteSeoAudit = React.lazy(() => import('../components/tools/WebsiteSeoAudit'));
const WebsiteSpeedChecker = React.lazy(() => import('../components/tools/WebsiteSpeedChecker'));
const SeoGeoAeoResearchTool = React.lazy(() => import('../components/tools/SeoGeoAeoResearchTool'));
const WebsiteRoiCalculator = React.lazy(() => import('../components/tools/WebsiteRoiCalculator'));
const AiProjectBriefGenerator = React.lazy(() => import('../components/tools/AiProjectBriefGenerator'));
const WebsiteProjectScopeBuilder = React.lazy(() => import('../components/tools/WebsiteProjectScopeBuilder'));
const WebsiteLaunchReadinessChecker = React.lazy(() => import('../components/tools/WebsiteLaunchReadinessChecker'));
const BusinessNameGenerator = React.lazy(() => import('../components/tools/BusinessNameGenerator'));

const PhotoCompressor = React.lazy(() => import('../components/tools/PhotoCompressor'));
const PhotoResizer = React.lazy(() => import('../components/tools/PhotoResizer'));
const ImageConverter = React.lazy(() => import('../components/tools/ImageConverter'));
const AiBackgroundRemover = React.lazy(() => import('../components/tools/AiBackgroundRemover'));
const AiImageUpscaler = React.lazy(() => import('../components/tools/AiImageUpscaler'));
const VectorSvgConverter = React.lazy(() => import('../components/tools/VectorSvgConverter'));
const SvgOptimizer = React.lazy(() => import('../components/tools/SvgOptimizer'));
const FaviconGenerator = React.lazy(() => import('../components/tools/FaviconGenerator'));
const OpenGraphPreviewDesigner = React.lazy(() => import('../components/tools/OpenGraphPreviewDesigner'));
const ColorContrastChecker = React.lazy(() => import('../components/tools/ColorContrastChecker'));

const PdfTools = React.lazy(() => import('../components/tools/PdfTools'));
const PdfReducerSigner = React.lazy(() => import('../components/tools/PdfReducerSigner'));
const PdfToWordConverter = React.lazy(() => import('../components/tools/PdfToWordConverter'));

const QrCodeGenerator = React.lazy(() => import('../components/tools/QrCodeGenerator'));
const WhatsAppLinkGenerator = React.lazy(() => import('../components/tools/WhatsAppLinkGenerator'));
const InvoiceGenerator = React.lazy(() => import('../components/tools/InvoiceGenerator'));
const PasswordGenerator = React.lazy(() => import('../components/tools/PasswordGenerator'));
const WordCounter = React.lazy(() => import('../components/tools/WordCounter'));
const JsonFormatterValidator = React.lazy(() => import('../components/tools/JsonFormatterValidator'));
const UtmCampaignUrlBuilder = React.lazy(() => import('../components/tools/UtmCampaignUrlBuilder'));

function ToolLoadingSkeleton() {
  return <SkeletonToolWorkspace />;
}

export type ToolTab = 'overview' | CuratedToolId;

const VALID_TABS: CuratedToolId[] = [
  'analyzer',
  'website-seo-audit',
  'website-speed-checker',
  'seo-geo-aeo-research',
  'roi-calculator',
  'website-project-brief',
  'website-project-scope-builder',
  'website-launch-readiness',
  'business-name-generator',
  'compressor',
  'resizer',
  'converter',
  'bg-remover',
  'upscaler',
  'vectorizer',
  'svg-optimizer',
  'favicon-generator',
  'open-graph-preview-designer',
  'color-contrast-checker',
  'pdf-tools',
  'pdf-tool',
  'pdf-to-word-converter',
  'qr-generator',
  'whatsapp-link-generator',
  'invoice-generator',
  'password-generator',
  'word-counter',
  'json-formatter-validator',
  'utm-campaign-url-builder',
];

export default function Tools() {
  const location = useLocation();
  const navigate = useNavigate();
  const [toolsConfig, setToolsConfig] = useState<ToolItemConfig[]>(getToolsConfig());
  const [switchMenuOpen, setSwitchMenuOpen] = useState(false);
  const [switchSearch, setSwitchSearch] = useState('');
  const [switchPos, setSwitchPos] = useState<{ top: number; left: number; width: number; maxHeight: number }>({
    top: 0,
    left: 16,
    width: 300,
    maxHeight: 360,
  });
  const switchMenuRef = useRef<HTMLDivElement>(null);
  const switchTriggerRef = useRef<HTMLButtonElement>(null);
  const switchPortalRef = useRef<HTMLDivElement>(null);
  const switchSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setToolsConfig(list));
    const handleUpdate = () => {
      setToolsConfig(getToolsConfig());
    };
    window.addEventListener('samaxon_tools_status_updated', handleUpdate);
    return () => window.removeEventListener('samaxon_tools_status_updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (!switchMenuOpen) {
      setSwitchSearch('');
      return;
    }

    const updatePosition = () => {
      const btn = switchTriggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 12;
      const desiredWidth = Math.min(340, vw - margin * 2);
      // Anchor right-aligned to trigger when possible, clamped inside viewport on mobile/tablet/desktop
      let left = rect.right - desiredWidth;
      if (left < margin) left = margin;
      if (left + desiredWidth > vw - margin) left = vw - desiredWidth - margin;

      const spaceBelow = vh - rect.bottom - margin - 8;
      const top = Math.max(margin, rect.bottom + 8);
      const maxHeight = Math.max(200, Math.min(420, spaceBelow));
      setSwitchPos({ top, left, width: desiredWidth, maxHeight });
    };

    updatePosition();
    const raf = window.requestAnimationFrame(() => {
      switchSearchInputRef.current?.focus();
    });

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        switchMenuRef.current?.contains(target) ||
        switchPortalRef.current?.contains(target)
      ) {
        return;
      }
      setSwitchMenuOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSwitchMenuOpen(false);
        switchTriggerRef.current?.focus();
      }
    };

    window.addEventListener('resize', updatePosition, { passive: true });
    window.addEventListener('scroll', updatePosition, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [switchMenuOpen]);

  const { toolId, categoryId } = useParams<{ toolId?: string; categoryId?: string }>();

  const categorySlug =
    categoryId ||
    (location.pathname.startsWith('/tools/category/')
      ? location.pathname.replace('/tools/category/', '').split('/')[0].split('?')[0]
      : null);

  const matchedCategory = categorySlug ? getCategoryBySlug(categorySlug) : null;

  // Check if URL is one of the 22 unlisted tools and redirect cleanly to /tools
  const cleanPathLastSegment = location.pathname.replace(/^\/+|\/+$/g, '').split('/').pop() || '';
  const shouldRedirectRemovedTool =
    !categorySlug &&
    ((toolId && isRemovedToolSlug(toolId)) ||
      (cleanPathLastSegment !== 'tools' && isRemovedToolSlug(cleanPathLastSegment)));

  const getTabFromPath = (): ToolTab => {
    if (toolId && VALID_TABS.includes(toolId as CuratedToolId)) {
      return toolId as CuratedToolId;
    }

    const p = location.pathname.toLowerCase();

    if (p.includes('seo-geo-aeo') || p.includes('aeo-geo-research')) return 'seo-geo-aeo-research';
    if (p.includes('svg-optimizer') || p.includes('svg-minifier')) return 'svg-optimizer';
    if (p.includes('favicon-generator') || p.includes('/tools/favicon') || p.includes('app-icon-generator')) return 'favicon-generator';
    if (p.includes('whatsapp-link-generator') || p.includes('whatsapp-link') || p.includes('whatsapp-qr')) return 'whatsapp-link-generator';
    if (p.includes('color-contrast-checker') || p.includes('color-contrast') || p.includes('contrast-checker')) return 'color-contrast-checker';
    if (p.includes('website-launch-readiness') || p.includes('launch-readiness')) return 'website-launch-readiness';
    if (p.includes('website-project-scope-builder') || p.includes('project-scope')) return 'website-project-scope-builder';
    if (p.includes('open-graph-preview-designer') || p.includes('open-graph')) return 'open-graph-preview-designer';
    if (p.includes('pdf-to-word-converter') || p.includes('pdf-to-word')) return 'pdf-to-word-converter';
    if (p.includes('pdf-tools') || p === '/pdf-tools') return 'pdf-tools';
    if (p.includes('/tools/pdf-tool')) return 'pdf-tool';
    if (p.includes('password-generator') || p.includes('/tools/password')) return 'password-generator';
    if (p.includes('word-counter') || p.includes('/tools/wordcount')) return 'word-counter';
    if (p.includes('json-formatter-validator') || p.includes('json-formatter') || p.includes('json-validator')) return 'json-formatter-validator';
    if (p.includes('utm-campaign-url-builder') || p.includes('utm-builder')) return 'utm-campaign-url-builder';
    if (p.includes('website-seo-audit') || p.includes('seo-audit')) return 'website-seo-audit';
    if (p.includes('website-speed-checker') || p.includes('speed-checker')) return 'website-speed-checker';
    if (p.includes('website-project-brief') || p.includes('project-brief')) return 'website-project-brief';
    if (p.includes('roi-calculator') || p.includes('website-roi')) return 'roi-calculator';
    if (p.includes('qr-generator') || p.includes('qr-code')) return 'qr-generator';
    if (p.includes('business-name-generator') || p.includes('name-generator')) return 'business-name-generator';
    if (p.includes('invoice-generator') || p.includes('/tools/invoice')) return 'invoice-generator';
    if (p.includes('/tools/analyzer') || p === '/analyzer' || p === '/website-analyzer') return 'analyzer';
    if (p.includes('/tools/compressor') || p.includes('image-compressor')) return 'compressor';
    if (p.includes('/tools/resizer')) return 'resizer';
    if (p.includes('/tools/converter')) return 'converter';
    if (p.includes('/tools/bg-remover')) return 'bg-remover';
    if (p.includes('/tools/upscaler')) return 'upscaler';
    if (p.includes('/tools/vectorizer')) return 'vectorizer';

    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab') as CuratedToolId;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      return tabParam;
    }
    return 'overview';
  };

  const activeTab = getTabFromPath();

  useLayoutEffect(() => {
    resetScrollToTop();
    const raf = window.requestAnimationFrame(() => {
      resetScrollToTop();
      resizeSmoothScroll();
    });
    const timer = window.setTimeout(() => {
      if (window.scrollY > 40) {
        resetScrollToTop();
      }
      resizeSmoothScroll();
    }, 60);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [activeTab, categorySlug, location.pathname]);

  if (shouldRedirectRemovedTool) {
    return <Navigate to="/tools" replace />;
  }

  // If a /tools/:toolId path doesn't resolve to a known tool or overview, redirect cleanly to /tools
  if (!categorySlug && toolId && activeTab === 'overview') {
    return <Navigate to="/tools" replace />;
  }

  if (categorySlug) {
    if (matchedCategory) {
      return <CategoryDetailView category={matchedCategory} />;
    }
    return (
      <div
        className="min-h-screen bg-[#EEF0F4] pb-8 sm:pb-10 text-left overflow-x-clip"
        id="samaxon-tools-category-not-found"
      >
        <PageHeroBanner maxWidthClass="max-w-xl" innerClassName="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.12] border border-white/[0.2] text-white flex items-center justify-center mx-auto">
            <LayoutGrid className="w-8 h-8" />
          </div>
          <h1 className="font-display font-bold text-3xl text-white">Category Not Found</h1>
          <p className="text-sm text-blue-100/85">
            The requested tool category could not be located or may have been reorganized.
          </p>
          <div className="pt-2">
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B1940] hover:bg-blue-50 px-6 py-3 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Explore All Categories</span>
            </Link>
          </div>
        </PageHeroBanner>
      </div>
    );
  }

  const handleTabChange = (tab: ToolTab) => {
    setSwitchMenuOpen(false);
    const targetUrl = tab === 'overview' ? '/tools' : `/tools/${tab}`;
    resetScrollToTop();
    navigate(targetUrl);
  };

  const currentToolConfig = toolsConfig.find((t) => t.id === activeTab);
  const currentToolSeo = getToolSeoMetadata(activeTab);
  const currentToolContent = activeTab !== 'overview' ? getToolSeoContent(activeTab) : null;
  const baseUrl = 'https://samaxon.site';

  const seoTitle = currentToolContent?.pageTitle || currentToolSeo.pageTitle;
  const seoDescription = currentToolContent?.metaDescription || currentToolSeo.metaDescription;
  const seoCanonicalPath = activeTab !== 'overview' ? `/tools/${activeTab}` : currentToolSeo.urlPath;
  const seoKeywords = currentToolContent?.keywords || currentToolSeo.topMetaKeywords;
  const seoOgImage = activeTab !== 'overview' ? `/assets/tools/${activeTab}.webp` : undefined;

  const toolSchemas = currentToolContent
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': `${baseUrl}${seoCanonicalPath}#webapp`,
          name: currentToolContent.name,
          url: `${baseUrl}${seoCanonicalPath}`,
          image: `${baseUrl}${seoOgImage}`,
          applicationCategory: currentToolContent.applicationCategory,
          operatingSystem: 'All (Web, Windows, macOS, Linux, iOS, Android)',
          description: currentToolContent.metaDescription,
          keywords: currentToolContent.keywords,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
          },
          creator: {
            '@type': 'Organization',
            name: 'SamaXon Digital Solutions',
            url: baseUrl,
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: currentToolContent.faqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: `How to use ${currentToolContent.name}`,
          description: currentToolContent.metaDescription,
          step: currentToolContent.howToSteps.map((step, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            name: step.name,
            text: step.text,
          })),
        },
      ]
    : [
        generateToolJsonLdSchema(currentToolSeo),
        generateToolFaqSchema(currentToolSeo),
        generateToolHowToSchema(currentToolSeo),
      ];

  const currentCatalogTool = activeTab !== 'overview' ? getCatalogToolById(activeTab) : undefined;
  const getToolTitle = () => {
    if (currentCatalogTool) return currentCatalogTool.name;
    if (currentToolConfig) return currentToolConfig.name;
    return 'Tools';
  };

  const toolCategory = activeTab !== 'overview' ? getCategoryForTool(activeTab) : null;

  const visibleIdSet = useMemo(
    () => new Set<string>(toolsConfig.filter(isToolPubliclyVisible).map((t) => t.id)),
    [toolsConfig]
  );

  // Use exact same official names and order as the /tools directory
  const visibleToolsList = useMemo(
    () => getAllCatalogTools().filter((t) => visibleIdSet.has(t.id)),
    [visibleIdSet]
  );

  const filteredSwitchTools = useMemo(() => {
    const q = switchSearch.trim().toLowerCase();
    if (!q) return visibleToolsList;
    return visibleToolsList.filter((t) => {
      const cat = getCategoryForTool(t.id);
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (cat?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [visibleToolsList, switchSearch]);

  const serverFetchToolIds = new Set<string>([
    'analyzer',
    'website-seo-audit',
    'website-speed-checker',
    'seo-geo-aeo-research',
    'website-launch-readiness',
    'open-graph-preview-designer',
    'bg-remover',
    'upscaler',
    'vectorizer',
  ]);
  const browserSavedStateToolIds = new Set<string>([
    'analyzer',
    'website-launch-readiness',
    'invoice-generator',
  ]);
  const isServerFetchTool = activeTab !== 'overview' && serverFetchToolIds.has(activeTab);
  const savesLocalState = activeTab !== 'overview' && browserSavedStateToolIds.has(activeTab);
  const privacyBadgeLabel = isServerFetchTool
    ? savesLocalState
      ? 'Address sent to our server to fetch; history saved in your browser'
      : 'Address sent to our server to fetch the page; not stored by us'
    : savesLocalState
    ? 'Runs in your browser; templates saved only in your browser'
    : 'Runs in your browser';

  const breadcrumbBar = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-100/80 overflow-x-auto py-1"
      >
        <Link to="/" className="hover:text-white transition-colors shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-blue-200/60 shrink-0" />
        <Link
          to="/tools"
          className={`hover:text-white transition-colors shrink-0 ${
            activeTab === 'overview' ? 'text-white font-bold' : 'text-[#93C5FD] font-bold'
          }`}
        >
          Tools
        </Link>
        {activeTab !== 'overview' && toolCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-blue-200/60 shrink-0" />
            <Link
              to={`/tools/category/${toolCategory.slug}`}
              className="hover:text-white transition-colors shrink-0 max-w-[180px] sm:max-w-none truncate"
            >
              {toolCategory.name}
            </Link>
          </>
        )}
        {activeTab !== 'overview' && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-blue-200/60 shrink-0" />
            <span className="text-white font-bold truncate max-w-[200px] sm:max-w-none shrink-0">
              {getToolTitle()}
            </span>
          </>
        )}
      </nav>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.12] border border-white/[0.18] text-xs font-semibold text-white/95">
          <ShieldCheck className="w-3.5 h-3.5 text-[#34D399] shrink-0" strokeWidth={1.85} />
          <span>{privacyBadgeLabel}</span>
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EEF0F4] pb-8 sm:pb-10 text-left text-[#171A24] overflow-x-clip" id="samaxon-tools-hub">
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonicalPath={seoCanonicalPath}
        keywords={seoKeywords}
        ogImage={seoOgImage}
        schemas={toolSchemas}
      />

      {activeTab === 'overview' ? (
        <ToolsOverview
          breadcrumbNode={breadcrumbBar}
          onSelectTool={(tool) => handleTabChange(tool)}
        />
      ) : (
        <>
          <PageHeroBanner maxWidthClass="max-w-7xl" innerClassName="lg:px-8 space-y-5">
            <div className="pb-4 border-b border-white/[0.12]">{breadcrumbBar}</div>

            {/* Active Tool Workspace Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {toolCategory ? (
                  <Link
                    to={`/tools/category/${toolCategory.slug}`}
                    className="rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.2] text-white px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#93C5FD]" strokeWidth={2} />
                    <span>{toolCategory.name}</span>
                  </Link>
                ) : (
                  <Link
                    to="/tools"
                    onClick={() => resetScrollToTop()}
                    className="rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.2] text-white px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#93C5FD]" strokeWidth={2} />
                    <span>All Tools</span>
                  </Link>
                )}

                <Link
                  to="/tools"
                  className="rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.2] text-white px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  aria-label="View All Categories"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#93C5FD]" strokeWidth={1.85} />
                  <span className="hidden sm:inline">All Tools</span>
                </Link>

                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-24 sm:w-32 aspect-[16/9] rounded-xl overflow-hidden border border-white/20 bg-[#061848] shadow-[0_10px_24px_-8px_rgba(3,10,30,0.65)] shrink-0">
                    <img
                      src={`/assets/tools/${activeTab}.webp`}
                      alt={`${getToolTitle()} preview cover`}
                      width={800}
                      height={450}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono font-bold uppercase text-[#BFDBFE] tracking-wider block truncate">
                      {toolCategory ? toolCategory.name : 'Browser Workspace'}
                    </span>
                    <h1 className="font-display font-bold text-lg sm:text-2xl text-white leading-tight">
                      {getToolTitle()}
                    </h1>
                  </div>
                </div>
              </div>

              {/* Quick Tool Switcher Dropdown — Rendered in portal outside overflow-hidden hero */}
              <div className="relative" ref={switchMenuRef}>
                <button
                  ref={switchTriggerRef}
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={switchMenuOpen}
                  onClick={() => setSwitchMenuOpen((prev) => !prev)}
                  className="rounded-full bg-white text-[#0B1940] hover:bg-blue-50 px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-[0_8px_20px_-6px_rgba(6,19,46,0.35)] whitespace-nowrap"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#0C2560]" strokeWidth={1.85} />
                  <span>{`Switch Tool (${visibleToolsList.length})`}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#0C2560]/70 transition-transform duration-200 ${
                      switchMenuOpen ? 'rotate-180 text-[#0C2560]' : ''
                    }`}
                  />
                </button>

                {switchMenuOpen &&
                  typeof document !== 'undefined' &&
                  createPortal(
                    <div
                      ref={switchPortalRef}
                      data-lenis-prevent
                      role="listbox"
                      aria-label="Switch tool"
                      style={{
                        position: 'fixed',
                        top: switchPos.top,
                        left: switchPos.left,
                        width: switchPos.width,
                        maxHeight: switchPos.maxHeight,
                        zIndex: 9980,
                      }}
                      className="bg-white border border-slate-900/[0.1] rounded-[20px] shadow-[0_24px_56px_-12px_rgba(6,19,46,0.28)] flex flex-col overflow-hidden text-left"
                    >
                      <div className="p-2.5 border-b border-slate-900/[0.06] bg-[#F8F9FC] shrink-0">
                        <div className="flex items-center justify-between px-1 pb-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6475]">
                            {`Select a Tool (${filteredSwitchTools.length})`}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSwitchMenuOpen(false)}
                            aria-label="Close tool switcher"
                            className="p-1 text-[#5B6475] hover:text-[#171A24] rounded-md cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#6355E8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={switchSearchInputRef}
                            type="text"
                            value={switchSearch}
                            onChange={(e) => setSwitchSearch(e.target.value)}
                            placeholder="Search tools..."
                            aria-label="Search tools in switcher"
                            className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-900/[0.08] rounded-xl text-[#171A24] focus:outline-none focus:border-[#6355E8]"
                          />
                          {switchSearch && (
                            <button
                              type="button"
                              onClick={() => setSwitchSearch('')}
                              aria-label="Clear search"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5B6475] hover:text-[#171A24] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div
                        data-lenis-prevent
                        className="flex-1 min-h-0 overflow-y-auto sx-modal-scroll py-1.5"
                      >
                        {filteredSwitchTools.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-[#5B6475]">
                            No tools match &ldquo;{switchSearch}&rdquo;.
                          </div>
                        ) : (
                          filteredSwitchTools.map((t) => {
                            const isCurrent = activeTab === t.id;
                            const cat = getCategoryForTool(t.id);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                role="option"
                                aria-selected={isCurrent}
                                onClick={() => handleTabChange(t.id as CuratedToolId)}
                                className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                  isCurrent
                                    ? 'bg-[#6355E8]/10 text-[#4338CA] font-bold'
                                    : 'text-[#171A24] hover:bg-[#F3F5FA] font-medium'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="truncate">{t.name}</div>
                                  {cat && (
                                    <div className="text-[11px] font-normal text-[#596273] truncate">
                                      {cat.name}
                                    </div>
                                  )}
                                </div>
                                {isCurrent ? (
                                  <span className="text-[11px] font-semibold text-[#5146D6] shrink-0">
                                    Active
                                  </span>
                                ) : (
                                  <span
                                    className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>,
                    document.body
                  )}
              </div>
            </div>
          </PageHeroBanner>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            {/* Active View Content */}
            <div>

          {/* Maintenance Guard for Individual Tools (also enforces API-key requirement) */}
          {currentToolConfig && !isToolPubliclyVisible(currentToolConfig) ? (
            <div className="soft-bento-card p-8 sm:p-12 text-center space-y-5 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[#F59E0B]/10 text-[#D97706] border border-[#F59E0B]/25 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <span className="px-3 py-1 bg-[#F59E0B]/10 text-[#D97706] text-[10px] font-mono uppercase font-bold rounded-full">
                  Currently Paused
                </span>
                <h2 className="font-display font-bold text-2xl text-[#171A24]">
                  {currentToolConfig.name} is Temporarily Offline
                </h2>
                <p className="text-sm text-[#5B6475] leading-relaxed">
                  {currentToolConfig.requiresApiKey && !currentToolConfig.apiKeyConfigured
                    ? 'This tool requires an external processing API key before it can run. Please check back later.'
                    : currentToolConfig.maintenanceNotice ||
                      'This tool is temporarily paused for maintenance and will be back shortly.'}
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleTabChange('overview')}
                  className="soft-pill-primary w-full sm:w-auto px-6 py-3 text-xs font-bold cursor-pointer"
                >
                  Explore Other Available Tools
                </button>
              </div>
            </div>
          ) : (
            <React.Suspense fallback={<ToolLoadingSkeleton />}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                {activeTab === 'analyzer' && <WebsiteAnalyzer />}
                {activeTab === 'website-seo-audit' && <WebsiteSeoAudit />}
                {activeTab === 'website-speed-checker' && <WebsiteSpeedChecker />}
                {activeTab === 'seo-geo-aeo-research' && <SeoGeoAeoResearchTool />}
                {activeTab === 'roi-calculator' && <WebsiteRoiCalculator />}
                {activeTab === 'website-project-brief' && <AiProjectBriefGenerator />}
                {activeTab === 'website-project-scope-builder' && <WebsiteProjectScopeBuilder />}
                {activeTab === 'website-launch-readiness' && <WebsiteLaunchReadinessChecker />}
                {activeTab === 'business-name-generator' && <BusinessNameGenerator />}

                {activeTab === 'compressor' && <PhotoCompressor />}
                {activeTab === 'resizer' && <PhotoResizer />}
                {activeTab === 'converter' && <ImageConverter />}
                {activeTab === 'bg-remover' && <AiBackgroundRemover />}
                {activeTab === 'upscaler' && <AiImageUpscaler />}
                {activeTab === 'vectorizer' && <VectorSvgConverter />}
                {activeTab === 'svg-optimizer' && <SvgOptimizer />}
                {activeTab === 'favicon-generator' && <FaviconGenerator />}
                {activeTab === 'open-graph-preview-designer' && <OpenGraphPreviewDesigner />}
                {activeTab === 'color-contrast-checker' && <ColorContrastChecker />}

                {activeTab === 'pdf-tools' && <PdfTools />}
                {activeTab === 'pdf-tool' && <PdfReducerSigner />}
                {activeTab === 'pdf-to-word-converter' && <PdfToWordConverter />}

                {activeTab === 'qr-generator' && <QrCodeGenerator />}
                {activeTab === 'whatsapp-link-generator' && <WhatsAppLinkGenerator />}
                {activeTab === 'invoice-generator' && <InvoiceGenerator />}
                {activeTab === 'password-generator' && <PasswordGenerator />}
                {activeTab === 'word-counter' && <WordCounter />}
                {activeTab === 'json-formatter-validator' && <JsonFormatterValidator />}
                {activeTab === 'utm-campaign-url-builder' && <UtmCampaignUrlBuilder />}
              </motion.div>
            </React.Suspense>
          )}
            <ToolSeoContent toolId={activeTab} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
