export interface ToolCategory {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  purpose: string;
  iconName: string;
  examples: string[];
  toolIds: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

export interface CatalogTool {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  categoryId: string;
  iconName: string;
  route: string;
  badge: string;
  featurePills: string[];
  footerBadge: string;
}

export const REMOVED_TOOL_SLUGS: string[] = [
  'image-steganography',
  'steganography',
  'calculator',
  'age-calculator',
  'age',
  'time-zone-converter',
  'timezone-converter',
  'api-request-builder',
  'api-builder',
  'cron-generator',
  'cron-explainer',
  'regex-tester',
  'regex',
  'jwt-debugger',
  'jwt-decoder',
  'jwt',
  'url-encoder-decoder',
  'url-encoder',
  'url-decoder',
  'text-diff-checker',
  'diff-checker',
  'markdown-to-html',
  'markdown',
  'canonical-url-validator',
  'canonical-validator',
  'website-accessibility-auditor',
  'accessibility-auditor',
  'responsive-breakpoint-tester',
  'responsive-tester',
  'seo-competitor-gap-analyzer',
  'competitor-analyzer',
  'internal-link-planner',
  'internal-links',
  'website-content-brief-generator',
  'content-brief',
  'website-privacy-policy-builder',
  'privacy-builder',
  'client-discovery-questionnaire',
  'client-discovery',
  'design-system-generator',
  'design-system',
  'glassmorphism-neumorphism-generator',
  'glassmorphism',
  'neumorphism',
  'css-animation-builder',
  'css-animation',
];

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'seo-audit',
    slug: 'seo-audit',
    name: 'SEO & Audit',
    shortDescription: 'Inspect website health, on-page SEO, loading speed, answer-engine readiness, and campaign tracking links.',
    purpose: 'Practical scanners for checking public web pages — technical basics, search snippets, live loading speed, content structure, and trackable campaign URLs.',
    iconName: 'SearchCode',
    examples: ['Website Analyzer', 'Website SEO Audit', 'Website Speed Checker'],
    toolIds: [
      'analyzer',
      'website-seo-audit',
      'website-speed-checker',
      'seo-geo-aeo-research',
      'utm-campaign-url-builder'
    ],
    seoTitle: 'SEO & Audit Tools | Website Health, Speed & Campaign Links',
    seoDescription: 'Free tools to inspect public websites: health check, on-page SEO audit, live loading speed test, content checker, and campaign URL builder.',
    seoKeywords: 'website seo audit, website analyzer, website speed checker, seo geo aeo checker, utm campaign url builder'
  },
  {
    id: 'ui-planning',
    slug: 'ui-planning',
    name: 'Planning & Business',
    shortDescription: 'Plan website briefs, project scopes, ROI estimates, and clean GST invoice sheets.',
    purpose: 'Structured planning sheets and practical business calculators to organize requirements, estimate potential return, and prepare printable invoices.',
    iconName: 'Sliders',
    examples: ['Website Project Brief Builder', 'Website Project Scope Builder', 'GST Invoice Generator'],
    toolIds: [
      'website-project-brief',
      'website-project-scope-builder',
      'roi-calculator',
      'invoice-generator'
    ],
    seoTitle: 'Planning & Business Tools | Project Briefs, Scope, ROI & Invoices',
    seoDescription: 'Plan website scope, write clear project briefs, model ROI estimates from your numbers, and prepare printable GST invoice sheets.',
    seoKeywords: 'website planning tools, project brief builder, website scope builder, website roi calculator, gst invoice generator'
  },
  {
    id: 'design-ux',
    slug: 'design-ux',
    name: 'Image & Design',
    shortDescription: 'Compress, resize, convert, and clean up images, SVGs, favicons, social previews, and color contrast.',
    purpose: 'Browser-based image and design utilities for everyday web and print tasks — sizing photos, exporting icon packages, testing contrast, and previewing link cards.',
    iconName: 'Palette',
    examples: ['Photo Compressor', 'Photo Resizer', 'Open Graph Preview Designer'],
    toolIds: [
      'compressor',
      'resizer',
      'converter',
      'bg-remover',
      'upscaler',
      'vectorizer',
      'svg-optimizer',
      'favicon-generator',
      'open-graph-preview-designer',
      'color-contrast-checker'
    ],
    seoTitle: 'Image & Design Tools | Compress, Resize, Convert, SVG & Contrast',
    seoDescription: 'Free browser image and design tools: compress photos, resize images, convert formats, clean SVGs, build favicons, preview social cards, and test contrast.',
    seoKeywords: 'image compressor, photo resizer, image converter, svg optimizer, favicon generator, open graph preview designer, color contrast checker'
  },
  {
    id: 'branding-identity',
    slug: 'branding-identity',
    name: 'Branding & Sharing',
    shortDescription: 'Brainstorm business name ideas, generate custom QR codes, and build WhatsApp click-to-chat links.',
    purpose: 'Quick sharing and naming helpers for businesses and creators: generate scannable QR codes, direct chat links, and template-based brand name ideas.',
    iconName: 'Sparkles',
    examples: ['Business Name Generator', 'QR Code Studio', 'WhatsApp Link & QR Generator'],
    toolIds: [
      'business-name-generator',
      'qr-generator',
      'whatsapp-link-generator'
    ],
    seoTitle: 'Branding & Sharing Tools | Name Ideas, QR Codes & WhatsApp Links',
    seoDescription: 'Free tools to brainstorm business names, build custom QR codes, and create WhatsApp click-to-chat links with QR downloads.',
    seoKeywords: 'qr code generator, whatsapp link generator, business name generator'
  },
  {
    id: 'documents-pdf',
    slug: 'documents-pdf',
    name: 'Documents & PDF',
    shortDescription: 'Merge, split, rotate, reduce size, place visual signature stamps, and extract text from PDFs to Word.',
    purpose: 'Browser-based PDF helpers for organizing pages, trimming file sizes when possible, adding visual signature stamps, and exporting text-based PDFs to .docx.',
    iconName: 'Layers',
    examples: ['PDF Tools', 'PDF Reducer & Signature Stamp', 'PDF to Word Converter'],
    toolIds: [
      'pdf-tools',
      'pdf-tool',
      'pdf-to-word-converter'
    ],
    seoTitle: 'Documents & PDF Tools | Merge, Split, Reduce & Convert to Word',
    seoDescription: 'Free browser PDF tools: merge, split, rotate pages, reduce PDF size safely, add visual signature stamps, and convert text-based PDFs to Word.',
    seoKeywords: 'pdf tools, merge pdf, split pdf, pdf to word converter, pdf reducer, signature stamp'
  },
  {
    id: 'development-qa',
    slug: 'development-qa',
    name: 'Development & QA',
    shortDescription: 'Format and validate JSON data and track practical pre-launch website checklists.',
    purpose: 'Focused utilities for developers and site owners to inspect JSON syntax and work through launch-readiness checks before going live.',
    iconName: 'Code2',
    examples: ['JSON Formatter & Validator', 'Website Launch Readiness Checklist'],
    toolIds: [
      'json-formatter-validator',
      'website-launch-readiness'
    ],
    seoTitle: 'Development & QA Tools | JSON Formatter & Launch Checklist',
    seoDescription: 'Format and check JSON syntax with plain-language errors and track pre-launch website readiness checks.',
    seoKeywords: 'json formatter validator, website launch readiness checklist'
  },
  {
    id: 'text-productivity',
    slug: 'text-productivity',
    name: 'Text & Security',
    shortDescription: 'Count words, reading time, and keyword frequency, and generate random passwords or passphrases.',
    purpose: 'Everyday browser utilities for analyzing written copy and generating strong random passwords locally in your browser.',
    iconName: 'Clock',
    examples: ['Word Counter & Text Analyzer', 'Password Generator'],
    toolIds: [
      'word-counter',
      'password-generator'
    ],
    seoTitle: 'Text & Security Tools | Word Counter & Password Generator',
    seoDescription: 'Count words, characters, and reading time in real time, and generate random passwords or passphrases inside your browser.',
    seoKeywords: 'word counter, text analyzer, password generator, passphrase generator'
  }
];

export const CATALOG_TOOLS: Record<string, CatalogTool> = {
  // 1. SEO & Audit (5)
  'analyzer': {
    id: 'analyzer',
    slug: 'analyzer',
    name: 'Website Analyzer',
    shortName: 'Website Analyzer',
    description: 'Check a public website for security headers, SSL status, on-page SEO basics, and image alt text.',
    categoryId: 'seo-audit',
    iconName: 'SearchCode',
    route: '/tools/analyzer',
    badge: 'Live Check',
    featurePills: ['Multi-Area Check', 'Side-by-Side Compare', 'Clear Action Steps'],
    footerBadge: 'Live Website Check · Free'
  },
  'website-seo-audit': {
    id: 'website-seo-audit',
    slug: 'website-seo-audit',
    name: 'Website SEO Audit',
    shortName: 'Website SEO Audit',
    description: 'Review page title, description, headings, image alt text, links, and search-result preview snippets.',
    categoryId: 'seo-audit',
    iconName: 'SearchCode',
    route: '/tools/website-seo-audit',
    badge: 'On-Page Check',
    featurePills: ['Search Preview Simulator', 'Headings & Alt Text', 'Copyable Tag Fixes'],
    footerBadge: 'On-Page SEO Check · Free'
  },
  'website-speed-checker': {
    id: 'website-speed-checker',
    slug: 'website-speed-checker',
    name: 'Website Speed Checker',
    shortName: 'Website Speed Checker',
    description: 'Measure real mobile and desktop loading speed, key page-experience metrics, and speed improvement suggestions.',
    categoryId: 'seo-audit',
    iconName: 'Gauge',
    route: '/tools/website-speed-checker',
    badge: 'Live Speed Test',
    featurePills: ['Mobile & Desktop Scores', 'Real Loading Metrics', 'Actionable Fix List'],
    footerBadge: 'Live Speed Measurement · Free'
  },
  'seo-geo-aeo-research': {
    id: 'seo-geo-aeo-research',
    slug: 'seo-geo-aeo-research',
    name: 'SEO, GEO & AEO Content Checker',
    shortName: 'SEO, GEO & AEO Content Checker',
    description: 'Review page structure, question headings, direct-answer clarity, and structured data for search and answer engines.',
    categoryId: 'seo-audit',
    iconName: 'Sparkles',
    route: '/tools/seo-geo-aeo-research',
    badge: 'Content Check',
    featurePills: ['Structure Checklist', 'FAQ & Schema Helper', 'llms.txt Draft Builder'],
    footerBadge: 'Search & Answer Readiness · Free'
  },
  'utm-campaign-url-builder': {
    id: 'utm-campaign-url-builder',
    slug: 'utm-campaign-url-builder',
    name: 'UTM Campaign URL Builder',
    shortName: 'UTM Campaign URL Builder',
    description: 'Create clean campaign tracking links with standard UTM parameters for analytics reporting.',
    categoryId: 'seo-audit',
    iconName: 'Link2',
    route: '/tools/utm-campaign-url-builder',
    badge: 'Campaign Links',
    featurePills: ['GA4 UTM Parameters', 'Replaces Old Tags', 'Preserves Page Anchors'],
    footerBadge: 'Runs in Browser · Free'
  },

  // 2. Planning & Business (4)
  'website-project-brief': {
    id: 'website-project-brief',
    slug: 'website-project-brief',
    name: 'Website Project Brief Builder',
    shortName: 'Website Project Brief Builder',
    description: 'Organize your goals, pages, features, and timeline into a clear project brief ready to share.',
    categoryId: 'ui-planning',
    iconName: 'Sparkles',
    route: '/tools/website-project-brief',
    badge: 'Guided Form',
    featurePills: ['Structured Outline', 'Your Inputs Only', 'Markdown & Print Export'],
    footerBadge: 'Runs in Browser · Free'
  },
  'website-project-scope-builder': {
    id: 'website-project-scope-builder',
    slug: 'website-project-scope-builder',
    name: 'Website Project Scope Builder',
    shortName: 'Website Project Scope Builder',
    description: 'Select pages, features, and optional add-ons to draft a consistent scope outline and milestone list.',
    categoryId: 'ui-planning',
    iconName: 'Sliders',
    route: '/tools/website-project-scope-builder',
    badge: 'Scope Planner',
    featurePills: ['Page & Feature List', 'Milestone Outline', 'Copyable Summary'],
    footerBadge: 'Runs in Browser · Free'
  },
  'roi-calculator': {
    id: 'roi-calculator',
    slug: 'roi-calculator',
    name: 'Website ROI Calculator',
    shortName: 'Website ROI Calculator',
    description: 'Estimate potential lead and revenue changes based on your own visitor, conversion, and order numbers.',
    categoryId: 'ui-planning',
    iconName: 'TrendingUp',
    route: '/tools/roi-calculator',
    badge: 'Estimate Model',
    featurePills: ['Your Own Inputs', '12-Month Chart', 'Scenario Presets'],
    footerBadge: 'Estimate Only · Free'
  },
  'invoice-generator': {
    id: 'invoice-generator',
    slug: 'invoice-generator',
    name: 'GST Invoice Generator',
    shortName: 'GST Invoice Generator',
    description: 'Prepare printable commercial invoices with discount-adjusted GST amount calculation and PDF printing.',
    categoryId: 'ui-planning',
    iconName: 'FileText',
    route: '/tools/invoice-generator',
    badge: 'Print to PDF',
    featurePills: ['Discount-Adjusted GST', 'Custom Logo Upload', 'Local Template Save'],
    footerBadge: 'Runs in Browser · Free'
  },

  // 3. Image & Design (10 total, 7 visible when 3 API tools are paused)
  'compressor': {
    id: 'compressor',
    slug: 'compressor',
    name: 'Photo Compressor',
    shortName: 'Photo Compressor',
    description: 'Reduce JPG, PNG, and WebP file sizes in your browser with quality and maximum KB targets.',
    categoryId: 'design-ux',
    iconName: 'Minimize2',
    route: '/tools/compressor',
    badge: 'Browser Tool',
    featurePills: ['Max Target KB', 'Before & After View', 'Keeps Smaller Original'],
    footerBadge: 'Runs in Browser · Free'
  },
  'resizer': {
    id: 'resizer',
    slug: 'resizer',
    name: 'Photo Resizer',
    shortName: 'Photo Resizer',
    description: 'Resize JPG, PNG, WebP, and AVIF images by pixels, cm, mm, inches, or percentage with aspect-ratio lock (exports JPG, PNG, or WebP).',
    categoryId: 'design-ux',
    iconName: 'Crop',
    route: '/tools/resizer',
    badge: 'Pixels & Units',
    featurePills: ['JPG · PNG · WebP · AVIF', 'Aspect-Ratio Lock', 'Cover & Contain Fit'],
    footerBadge: 'Runs in Browser · Free'
  },
  'converter': {
    id: 'converter',
    slug: 'converter',
    name: 'Batch Image Converter',
    shortName: 'Batch Image Converter',
    description: 'Convert JPG, PNG, WebP, AVIF, BMP, GIF, SVG, and ICO images to JPG, PNG, WebP, BMP, or ICO in your browser with batch ZIP export.',
    categoryId: 'design-ux',
    iconName: 'RefreshCw',
    route: '/tools/converter',
    badge: 'Multi-Format',
    featurePills: ['8 Input Formats → 5 Outputs', 'Batch ZIP Download', 'Quality Slider'],
    footerBadge: 'Runs in Browser · Free'
  },
  'bg-remover': {
    id: 'bg-remover',
    slug: 'bg-remover',
    name: 'Background Remover Studio',
    shortName: 'Background Remover Studio',
    description: 'Paused until an external background-removal service key is configured by the site owner.',
    categoryId: 'design-ux',
    iconName: 'Wand2',
    route: '/tools/bg-remover',
    badge: 'Paused',
    featurePills: ['External Key Required', 'Transparent Cutout', 'Maintenance Mode'],
    footerBadge: 'Currently Paused'
  },
  'upscaler': {
    id: 'upscaler',
    slug: 'upscaler',
    name: 'Image Upscaler & Enhancer',
    shortName: 'Image Upscaler & Enhancer',
    description: 'Paused until an external image-upscaling service key is configured by the site owner.',
    categoryId: 'design-ux',
    iconName: 'Sparkles',
    route: '/tools/upscaler',
    badge: 'Paused',
    featurePills: ['External Key Required', 'Photo Enlargement', 'Maintenance Mode'],
    footerBadge: 'Currently Paused'
  },
  'vectorizer': {
    id: 'vectorizer',
    slug: 'vectorizer',
    name: 'Raster to SVG Vectorizer',
    shortName: 'Raster to SVG Vectorizer',
    description: 'Paused until an external SVG vectorization service key is configured by the site owner.',
    categoryId: 'design-ux',
    iconName: 'ImageIcon',
    route: '/tools/vectorizer',
    badge: 'Paused',
    featurePills: ['External Key Required', 'Vector Output', 'Maintenance Mode'],
    footerBadge: 'Currently Paused'
  },
  'svg-optimizer': {
    id: 'svg-optimizer',
    slug: 'svg-optimizer',
    name: 'SVG Optimizer',
    shortName: 'SVG Optimizer',
    description: 'Clean up SVG files by removing extra comments, metadata, empty groups, and optional decimal rounding.',
    categoryId: 'design-ux',
    iconName: 'Code2',
    route: '/tools/svg-optimizer',
    badge: 'Browser Tool',
    featurePills: ['Before & After Preview', 'Optional Rounding', 'Clean SVG Download'],
    footerBadge: 'Runs in Browser · Free'
  },
  'favicon-generator': {
    id: 'favicon-generator',
    slug: 'favicon-generator',
    name: 'Favicon & App Icon Generator',
    shortName: 'Favicon & App Icon Generator',
    description: 'Generate 16x16, 32x32, Apple Touch, and Android Chrome icons with site.webmanifest and HTML tags.',
    categoryId: 'design-ux',
    iconName: 'Sparkles',
    route: '/tools/favicon-generator',
    badge: 'Icon Package',
    featurePills: ['Multi-Size Icons', 'site.webmanifest File', 'Ready ZIP Download'],
    footerBadge: 'Runs in Browser · Free'
  },
  'open-graph-preview-designer': {
    id: 'open-graph-preview-designer',
    slug: 'open-graph-preview-designer',
    name: 'Open Graph Preview Designer',
    shortName: 'Open Graph Preview Designer',
    description: 'Preview how links appear on search, Facebook, X, LinkedIn, Discord, and WhatsApp, and export a 1200x630 card.',
    categoryId: 'design-ux',
    iconName: 'Share2',
    route: '/tools/open-graph-preview-designer',
    badge: 'Link Preview',
    featurePills: ['Social Platform Tabs', 'Desktop & Mobile View', 'PNG & Tag Export'],
    footerBadge: 'Fetches URL When Loaded · Free'
  },
  'color-contrast-checker': {
    id: 'color-contrast-checker',
    slug: 'color-contrast-checker',
    name: 'Color Contrast Checker',
    shortName: 'Color Contrast Checker',
    description: 'Check text and background color pairs against WCAG 2.1 AA and AAA contrast thresholds.',
    categoryId: 'design-ux',
    iconName: 'Palette',
    route: '/tools/color-contrast-checker',
    badge: 'WCAG 2.1 Check',
    featurePills: ['AA & AAA Thresholds', 'UI Component Preview', 'Palette Variations'],
    footerBadge: 'Runs in Browser · Free'
  },

  // 4. Branding & Sharing (3)
  'business-name-generator': {
    id: 'business-name-generator',
    slug: 'business-name-generator',
    name: 'Business Name Generator',
    shortName: 'Business Name Generator',
    description: 'Brainstorm brand name ideas from your keywords using browser-based word patterns. Check trademarks yourself.',
    categoryId: 'branding-identity',
    iconName: 'Sparkles',
    route: '/tools/business-name-generator',
    badge: 'Name Ideas',
    featurePills: ['Keyword Combinations', 'Style Filters', 'Favorite Shortlist'],
    footerBadge: 'Runs in Browser · Free'
  },
  'qr-generator': {
    id: 'qr-generator',
    slug: 'qr-generator',
    name: 'QR Code Studio',
    shortName: 'QR Code Studio',
    description: 'Create custom QR codes for links, Wi-Fi, contacts, SMS, phone, email, calendar, and text with logo support.',
    categoryId: 'branding-identity',
    iconName: 'QrCode',
    route: '/tools/qr-generator',
    badge: 'PNG & SVG',
    featurePills: ['Links, Wi-Fi & vCard', 'Optional Center Logo', 'PNG & SVG Export'],
    footerBadge: 'Runs in Browser · Free'
  },
  'whatsapp-link-generator': {
    id: 'whatsapp-link-generator',
    slug: 'whatsapp-link-generator',
    name: 'WhatsApp Link & QR Generator',
    shortName: 'WhatsApp Link & QR Generator',
    description: 'Build standard wa.me click-to-chat links with pre-filled messages, QR codes, and copyable button HTML.',
    categoryId: 'branding-identity',
    iconName: 'Sparkles',
    route: '/tools/whatsapp-link-generator',
    badge: 'wa.me Links',
    featurePills: ['Phone Validation', 'Scannable QR Code', 'Copyable Button HTML'],
    footerBadge: 'Runs in Browser · Free'
  },

  // 5. Documents & PDF (3)
  'pdf-tools': {
    id: 'pdf-tools',
    slug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF Tools',
    description: 'Merge multiple PDFs, split by page range, rotate, reorder, and extract selected pages in your browser.',
    categoryId: 'documents-pdf',
    iconName: 'Layers',
    route: '/tools/pdf-tools',
    badge: 'Browser Tool',
    featurePills: ['Merge & Split Ranges', 'Rotate & Reorder', 'Extract Selected Pages'],
    footerBadge: 'Runs in Browser · Free'
  },
  'pdf-tool': {
    id: 'pdf-tool',
    slug: 'pdf-tool',
    name: 'PDF Reducer & Signature Stamp',
    shortName: 'PDF Reducer & Signature Stamp',
    description: 'Try reducing PDF file size safely (keeps original if larger) and place a visual signature stamp on pages.',
    categoryId: 'documents-pdf',
    iconName: 'FileText',
    route: '/tools/pdf-tool',
    badge: 'Browser Tool',
    featurePills: ['Safe Size Reduction', 'Visual Signature Stamp', 'Drag to Position'],
    footerBadge: 'Runs in Browser · Free'
  },
  'pdf-to-word-converter': {
    id: 'pdf-to-word-converter',
    slug: 'pdf-to-word-converter',
    name: 'PDF to Word Converter',
    shortName: 'PDF to Word Converter',
    description: 'Extract selectable text from text-based PDFs into an editable Word (.docx) file. No OCR for scans.',
    categoryId: 'documents-pdf',
    iconName: 'FileCheck',
    route: '/tools/pdf-to-word-converter',
    badge: 'DOCX Export',
    featurePills: ['Text-Based PDFs', 'Editable .docx File', 'No OCR for Scans'],
    footerBadge: 'Runs in Browser · Free'
  },

  // 6. Development & QA (2)
  'json-formatter-validator': {
    id: 'json-formatter-validator',
    slug: 'json-formatter-validator',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Formatter & Validator',
    description: 'Format, minify, inspect, and check JSON syntax with clear error locations and duplicate-key warnings.',
    categoryId: 'development-qa',
    iconName: 'Code2',
    route: '/tools/json-formatter-validator',
    badge: 'Browser Tool',
    featurePills: ['Prettify & Minify', 'Duplicate Key Warning', 'Tree View Explorer'],
    footerBadge: 'Runs in Browser · Free'
  },
  'website-launch-readiness': {
    id: 'website-launch-readiness',
    slug: 'website-launch-readiness',
    name: 'Website Launch Readiness Checklist',
    shortName: 'Website Launch Readiness Checklist',
    description: 'Work through a practical pre-launch checklist and optionally fetch a public page to auto-check key basics.',
    categoryId: 'development-qa',
    iconName: 'CheckSquare',
    route: '/tools/website-launch-readiness',
    badge: 'Pre-Launch QA',
    featurePills: ['Manual & Auto Checks', 'Browser-Saved Progress', 'Exportable Report'],
    footerBadge: 'Optional Page Fetch · Free'
  },

  // 7. Text & Security (2)
  'word-counter': {
    id: 'word-counter',
    slug: 'word-counter',
    name: 'Word Counter & Text Analyzer',
    shortName: 'Word Counter & Text Analyzer',
    description: 'Count words, characters, sentences, paragraphs, reading time, and frequent keywords in real time.',
    categoryId: 'text-productivity',
    iconName: 'FileText',
    route: '/tools/word-counter',
    badge: 'Real-Time Stats',
    featurePills: ['Word & Char Counts', 'Reading Time Estimate', 'Top Keywords Toggle'],
    footerBadge: 'Runs in Browser · Free'
  },
  'password-generator': {
    id: 'password-generator',
    slug: 'password-generator',
    name: 'Password Generator',
    shortName: 'Password Generator',
    description: 'Create strong random passwords and memorable multi-word passphrases using browser randomness.',
    categoryId: 'text-productivity',
    iconName: 'KeyRound',
    route: '/tools/password-generator',
    badge: 'Browser Random',
    featurePills: ['Length & Symbol Controls', 'Multi-Word Passphrases', 'Strength Estimate'],
    footerBadge: 'Runs in Browser · Free'
  }
};

/**
 * Accessor Helpers
 */
export function getAllCategories(): ToolCategory[] {
  return TOOL_CATEGORIES;
}

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  if (!slug) return undefined;
  const clean = slug.toLowerCase().trim();
  return TOOL_CATEGORIES.find(c => c.slug === clean || c.id === clean);
}

export function getCategoryForTool(toolId: string): ToolCategory | undefined {
  const tool = CATALOG_TOOLS[toolId];
  if (!tool) return undefined;
  return TOOL_CATEGORIES.find(c => c.id === tool.categoryId);
}

export function getToolsForCategory(categoryId: string): CatalogTool[] {
  const category = getCategoryBySlug(categoryId);
  if (!category) return [];
  return category.toolIds
    .map(id => CATALOG_TOOLS[id])
    .filter((t): t is CatalogTool => !!t);
}

export function getAllCatalogTools(): CatalogTool[] {
  return Object.values(CATALOG_TOOLS);
}

export function getCatalogToolById(id: string): CatalogTool | undefined {
  return CATALOG_TOOLS[id];
}

export function isRemovedToolSlug(slug?: string | null): boolean {
  if (!slug) return false;
  return REMOVED_TOOL_SLUGS.includes(slug.toLowerCase().trim());
}

/**
 * Schema.org Generators for Category Pages
 */
export function generateCategoryBreadcrumbSchema(category: ToolCategory) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://samaxon.site/'
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Tools',
        item: 'https://samaxon.site/tools'
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: category.name,
        item: `https://samaxon.site/tools/category/${category.slug}`
      }
    ]
  };
}

export function generateCategoryCollectionSchema(category: ToolCategory, tools: CatalogTool[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.seoTitle,
    description: category.seoDescription,
    url: `https://samaxon.site/tools/category/${category.slug}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: tools.length,
      itemListElement: tools.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        description: tool.description,
        url: `https://samaxon.site${tool.route}`
      }))
    }
  };
}
