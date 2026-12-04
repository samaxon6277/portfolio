import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate, Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Sparkles,
  LayoutGrid,
  ArrowLeft,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import SEO from '../components/SEO';
import ToolsOverview from '../components/tools/ToolsOverview';
import { CategoryDetailView } from '../components/tools/CategoryDetailView';
import { getCategoryBySlug, getCategoryForTool, isRemovedToolSlug } from '../data/toolsCatalog';
import { getToolsConfig, ToolItemConfig, CuratedToolId } from '../utils/toolsConfig';
import { resetScrollToTop, resizeSmoothScroll } from '../utils/motion';
import {
  getToolSeoMetadata,
  generateToolJsonLdSchema,
  generateToolFaqSchema,
  generateToolHowToSchema,
} from '../data/toolsSeoKeywords';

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
  return (
    <div className="soft-bento-card p-8 sm:p-12 text-center space-y-4 max-w-xl mx-auto animate-pulse">
      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-900/[0.06] shadow-xs mx-auto flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-[#6355E8]" />
      </div>
      <div className="h-5 bg-[#E9ECF1] rounded-full w-48 mx-auto" />
      <div className="h-3 bg-white rounded-full w-64 mx-auto" />
    </div>
  );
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
  const switchMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setToolsConfig(getToolsConfig());
    };
    window.addEventListener('samaxon_tools_status_updated', handleUpdate);
    return () => window.removeEventListener('samaxon_tools_status_updated', handleUpdate);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (switchMenuRef.current && !switchMenuRef.current.contains(e.target as Node)) {
        setSwitchMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
        className="min-h-screen bg-[#EEF0F4] pt-28 sm:pt-32 pb-24 text-left"
        id="samaxon-tools-category-not-found"
      >
        <div className="max-w-xl mx-auto px-4 text-center space-y-6 py-16">
          <div className="soft-bento-card p-8 sm:p-10 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-white text-[#6355E8] flex items-center justify-center mx-auto border border-slate-900/[0.06] shadow-sm">
              <LayoutGrid className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display font-bold text-2xl text-[#171A24]">Category Not Found</h1>
              <p className="text-sm text-[#5B6475]">
                The requested tool category could not be located or may have been reorganized.
              </p>
            </div>
            <div>
              <Link
                to="/tools"
                className="soft-pill-primary inline-flex items-center gap-2 px-6 py-3 text-xs font-bold"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Explore All Categories</span>
              </Link>
            </div>
          </div>
        </div>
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
  const toolSchemas = [
    generateToolJsonLdSchema(currentToolSeo),
    generateToolFaqSchema(currentToolSeo),
    generateToolHowToSchema(currentToolSeo),
  ];

  const getToolTitle = () => {
    if (currentToolConfig) return currentToolConfig.name;
    return 'Tools';
  };

  const toolCategory = activeTab !== 'overview' ? getCategoryForTool(activeTab) : null;

  return (
    <div className="min-h-screen bg-[#EEF0F4] pt-28 sm:pt-32 pb-24 text-left text-[#171A24]" id="samaxon-tools-hub">
      <SEO
        title={currentToolSeo.pageTitle}
        description={currentToolSeo.metaDescription}
        canonicalPath={currentToolSeo.urlPath}
        keywords={currentToolSeo.topMetaKeywords}
        schemas={toolSchemas}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Soft-3D Breadcrumb & Privacy Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-900/[0.06]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5B6475] overflow-x-auto py-1"
          >
            <Link to="/" className="hover:text-[#171A24] transition-colors shrink-0">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
            <Link
              to="/tools"
              className={`hover:text-[#171A24] transition-colors shrink-0 ${
                activeTab === 'overview' ? 'text-[#171A24] font-bold' : 'text-[#6355E8] font-bold'
              }`}
            >
              Tools
            </Link>
            {activeTab !== 'overview' && toolCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
                <Link
                  to={`/tools/category/${toolCategory.slug}`}
                  className="hover:text-[#171A24] transition-colors shrink-0 max-w-[180px] sm:max-w-none truncate"
                >
                  {toolCategory.name}
                </Link>
              </>
            )}
            {activeTab !== 'overview' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
                <span className="text-[#171A24] font-bold truncate max-w-[180px] sm:max-w-none shrink-0">
                  {currentToolConfig?.shortName || getToolTitle()}
                </span>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-900/[0.06] shadow-[0_2px_6px_rgba(23,26,36,0.04)] text-xs font-semibold text-[#5B6475]">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" aria-hidden="true" />
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" strokeWidth={1.85} />
              <span>100% Client-Side Privacy</span>
            </span>
          </div>
        </div>

        {/* Active Tool Workspace Top Bar */}
        {activeTab !== 'overview' && (
          <div className="soft-card-elevated p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {toolCategory ? (
                <Link
                  to={`/tools/category/${toolCategory.slug}`}
                  className="soft-pill-secondary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={2} />
                  <span>{toolCategory.name}</span>
                </Link>
              ) : (
                <Link
                  to="/tools"
                  onClick={() => resetScrollToTop()}
                  className="soft-pill-secondary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={2} />
                  <span>All Tools</span>
                </Link>
              )}

              <Link
                to="/tools"
                className="soft-pill-secondary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                aria-label="View All Categories"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.85} />
                <span className="hidden sm:inline">All Tools</span>
              </Link>

              <div className="pl-1">
                <span className="text-[11px] font-mono font-bold uppercase text-[#6355E8] tracking-wider block">
                  {toolCategory ? toolCategory.name : 'Browser Workspace'}
                </span>
                <h1 className="font-display font-bold text-lg sm:text-xl text-[#171A24]">
                  {getToolTitle()}
                </h1>
              </div>
            </div>

            {/* Quick Tool Switcher Dropdown */}
            <div className="relative" ref={switchMenuRef}>
              <button
                type="button"
                onClick={() => setSwitchMenuOpen((prev) => !prev)}
                className="soft-pill-secondary px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.85} />
                <span>Switch Tool ({toolsConfig.length})</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#8C95A6] transition-transform duration-200 ${
                    switchMenuOpen ? 'rotate-180 text-[#6355E8]' : ''
                  }`}
                />
              </button>

              {switchMenuOpen && (
                <div
                  data-lenis-prevent
                  className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 max-w-[calc(100vw-2.5rem)] bg-white border border-slate-900/[0.08] rounded-[20px] shadow-[0_24px_48px_-12px_rgba(23,26,36,0.16)] py-2 z-50 text-left"
                >
                  <div className="px-3.5 py-2 border-b border-slate-900/[0.06] text-[10px] font-mono uppercase tracking-wider text-[#8C95A6] font-bold">
                    Select a Studio Tool
                  </div>
                  <div data-lenis-prevent className="max-h-80 overflow-y-auto custom-scrollbar">
                    {toolsConfig.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTabChange(t.id)}
                        className={`w-full px-3.5 py-2.5 text-xs font-medium flex items-center justify-between hover:bg-[#F6F7FA] cursor-pointer transition-colors ${
                          activeTab === t.id
                            ? 'bg-[#6355E8]/10 text-[#6355E8] font-bold'
                            : 'text-[#171A24]'
                        }`}
                      >
                        <span className="truncate pr-2">{t.name}</span>
                        {t.enabled ? (
                          <span
                            className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
                            aria-label="Online"
                          />
                        ) : (
                          <span className="text-[9px] px-1.5 py-0.5 bg-[#F59E0B]/15 text-[#D97706] rounded font-bold shrink-0">
                            Maintenance
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active View Content */}
        <div className="pt-1">
          {activeTab === 'overview' && (
            <ToolsOverview onSelectTool={(tool) => handleTabChange(tool)} />
          )}

          {/* Maintenance Guard for Individual Tools */}
          {activeTab !== 'overview' && currentToolConfig && !currentToolConfig.enabled ? (
            <div className="soft-bento-card p-8 sm:p-12 text-center space-y-5 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[#F59E0B]/10 text-[#D97706] border border-[#F59E0B]/25 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <span className="px-3 py-1 bg-[#F59E0B]/10 text-[#D97706] text-[10px] font-mono uppercase font-bold rounded-full">
                  Under Scheduled Maintenance
                </span>
                <h3 className="font-display font-bold text-2xl text-[#171A24]">
                  {currentToolConfig.name} is Temporarily Offline
                </h3>
                <p className="text-sm text-[#5B6475] leading-relaxed">
                  {currentToolConfig.maintenanceNotice ||
                    'Our engineers are currently updating the client-side engine for this tool. It will be restored shortly.'}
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
        </div>
      </div>
    </div>
  );
}
