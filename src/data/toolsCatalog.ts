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
    shortDescription: 'Inspect website health, technical SEO, Core Web Vitals, AI Search (AEO/GEO) citations, and campaign attribution.',
    purpose: 'In-depth diagnostic scanners for founders, webmasters, and marketers to audit on-page SEO factors, TTFB latency, security headers, and generative AI citation readiness.',
    iconName: 'SearchCode',
    examples: ['Website Analyzer', 'Website SEO Audit Tool', 'Website Speed Checker'],
    toolIds: [
      'analyzer',
      'website-seo-audit',
      'website-speed-checker',
      'seo-geo-aeo-research',
      'utm-campaign-url-builder'
    ],
    seoTitle: 'SEO & Audit Tools | Website Health, Speed, AEO/GEO & UTM Builders | SamaXon',
    seoDescription: 'Free technical website analyzer, on-page SEO scanner, Core Web Vitals speed checker, AEO/GEO AI search audit, and GA4 UTM link builder.',
    seoKeywords: 'website seo audit, website analyzer, website speed checker, aeo geo seo research, utm campaign url builder'
  },
  {
    id: 'ui-planning',
    slug: 'ui-planning',
    name: 'UI Planning & Strategy',
    shortDescription: 'Plan website structure, technical specifications, project scope, and financial ROI models before development.',
    purpose: 'Structured planning tools that help founders, product managers, and agencies define sitemaps, deliverable matrices, sprint timelines, and 3-year ROI projections.',
    iconName: 'Sliders',
    examples: ['AI Project Brief Generator', 'Website Project Scope Builder', 'Website ROI Calculator'],
    toolIds: [
      'website-project-brief',
      'website-project-scope-builder',
      'roi-calculator'
    ],
    seoTitle: 'UI Planning Tools | Website Project Scope, AI Briefs & ROI Calculators | SamaXon',
    seoDescription: 'Plan your website architecture, project scope, technical briefs, and financial ROI models before writing code with client-side planning tools.',
    seoKeywords: 'website planning tools, ai project brief generator, website scope builder, website roi calculator'
  },
  {
    id: 'design-ux',
    slug: 'design-ux',
    name: 'Image & Design Studio',
    shortDescription: 'Compress, resize, convert, remove backgrounds, upscale to 4K, vectorize SVGs, and verify WCAG contrast in-browser.',
    purpose: 'High-traffic visual utilities for designers and marketers to compress photos to exact KB limits, resize to 300 DPI print specs, isolate backgrounds, upscale to 4K, and optimize SVGs.',
    iconName: 'Palette',
    examples: ['Photo Compressor', 'Photo Resizer', 'AI Background Remover'],
    toolIds: [
      'compressor',
      'resizer',
      'converter',
      'bg-remover',
      'upscaler',
      'vectorizer',
      'color-contrast-checker'
    ],
    seoTitle: 'Image & Design Tools | Photo Compressor, Resizer, Converter & Vectorizer | SamaXon',
    seoDescription: 'Client-side image and design utilities: compress photos to exact KB limits, resize with 300 DPI fidelity, convert formats, remove backgrounds, and upscale to 4K.',
    seoKeywords: 'image compressor, photo resizer, image converter, background remover, image upscaler, raster to svg vectorizer, color contrast checker'
  },
  {
    id: 'branding-identity',
    slug: 'branding-identity',
    name: 'Branding & Growth',
    shortDescription: 'Create custom vector QR codes, WhatsApp click-to-chat links, Open Graph social cards, favicons, brand names, and GST invoices.',
    purpose: 'Specialized generators for businesses and creators to build custom branded QR codes with embedded logos, preview social share cards, generate multi-platform favicons, and export GST invoices.',
    iconName: 'Sparkles',
    examples: ['QR Code Studio', 'WhatsApp Link & QR', 'Invoice Generator'],
    toolIds: [
      'qr-generator',
      'whatsapp-link-generator',
      'invoice-generator',
      'business-name-generator',
      'favicon-generator',
      'open-graph-preview-designer'
    ],
    seoTitle: 'Branding & Growth Tools | QR Studio, WhatsApp Links, Favicons & Invoices | SamaXon',
    seoDescription: 'Craft practical brand assets: vector QR codes with embedded logos, WhatsApp click-to-chat links, Open Graph social share cards, AI business names, favicons, and GST invoices.',
    seoKeywords: 'qr code generator, whatsapp link generator, business name generator, open graph preview designer, favicon generator, invoice generator'
  },
  {
    id: 'documents-pdf',
    slug: 'documents-pdf',
    name: 'Documents & PDF',
    shortDescription: 'Merge, split, rotate, compress, convert to editable Word DOCX, and digitally sign PDFs with 100% in-browser privacy.',
    purpose: 'Secure, client-side document processing for merging PDF files, converting PDF to editable Word DOCX, compressing below target KB limits, and signing documents locally.',
    iconName: 'Layers',
    examples: ['PDF Tools (Merge/Split/Rotate)', 'PDF to Word Converter', 'PDF Reducer & Digital Signer'],
    toolIds: [
      'pdf-tools',
      'pdf-to-word-converter',
      'pdf-tool'
    ],
    seoTitle: 'Documents & PDF Tools | Merge, Convert to Word & Sign PDFs | SamaXon',
    seoDescription: 'Client-side PDF and document tools: merge, split, rotate pages, convert PDF to Word .docx, compress files, and add verified digital signatures.',
    seoKeywords: 'pdf tools, merge pdf, split pdf, pdf to word converter, pdf reducer signer, client side pdf tools'
  },
  {
    id: 'development-qa',
    slug: 'development-qa',
    name: 'Development & QA',
    shortDescription: 'Format and validate JSON payloads, minify vector SVGs, and verify pre-launch deployment readiness.',
    purpose: 'Focused utilities for software engineers and technical teams to prettify and validate JSON trees, optimize SVG markup, and run 6-pillar launch readiness gates.',
    iconName: 'Code2',
    examples: ['JSON Formatter & Validator', 'SVG Optimizer', 'Website Launch Readiness'],
    toolIds: [
      'json-formatter-validator',
      'svg-optimizer',
      'website-launch-readiness'
    ],
    seoTitle: 'Development & QA Tools | JSON Formatter, SVG Optimizer & Launch Readiness | SamaXon',
    seoDescription: 'Practical development and QA utilities for formatting and validating JSON, minifying SVG paths, and auditing website deployment readiness.',
    seoKeywords: 'developer tools, json formatter validator, svg optimizer, website launch readiness'
  },
  {
    id: 'text-productivity',
    slug: 'text-productivity',
    name: 'Text & Security Utilities',
    shortDescription: 'Analyze word count, reading time, keyword density, and generate cryptographic high-entropy passwords.',
    purpose: 'Everyday browser utilities for counting words and characters in real time and generating cryptographically secure random passwords and passphrases.',
    iconName: 'Clock',
    examples: ['Word Counter & Text Analyzer', 'Cryptographic Password Generator'],
    toolIds: [
      'word-counter',
      'password-generator'
    ],
    seoTitle: 'Text & Security Tools | Word Counter & Cryptographic Password Generator | SamaXon',
    seoDescription: 'Fast client-side productivity utilities: real-time word and keyword density counter plus crypto-secure password and passphrase generator.',
    seoKeywords: 'word counter, text analyzer, password generator, passphrase generator'
  }
];

export const CATALOG_TOOLS: Record<string, CatalogTool> = {
  // 1. Audit & Agency Lead Tools (9)
  'analyzer': {
    id: 'analyzer',
    slug: 'analyzer',
    name: 'Website Security, Bug & SEO Audit Engine',
    shortName: 'Website Analyzer',
    description: 'Enter any website URL to perform a full technical audit: security headers, SSL status, DOM bugs, and side-by-side competitor comparison.',
    categoryId: 'seo-audit',
    iconName: 'SearchCode',
    route: '/tools/analyzer',
    badge: 'Flagship Diagnostic',
    featurePills: ['Live Multi-Pillar Audit', 'Side-by-Side Site Compare', 'Actionable Fix Blueprint'],
    footerBadge: 'Deep Diagnostic Scan · 100% Free'
  },
  'website-seo-audit': {
    id: 'website-seo-audit',
    slug: 'website-seo-audit',
    name: 'Website SEO Audit Tool',
    shortName: 'SEO Audit Tool',
    description: 'Inspect on-page SEO health: SERP preview simulator, heading hierarchy, image alt accessibility, and copyable code fixes.',
    categoryId: 'seo-audit',
    iconName: 'SearchCode',
    route: '/tools/website-seo-audit',
    badge: 'Technical Scanner',
    featurePills: ['SERP Preview Simulator', 'Missing Alt & Headings Map', 'Instant Copyable Code Fixes'],
    footerBadge: 'Deep On-Page & SERP Crawler · 100% Free'
  },
  'website-speed-checker': {
    id: 'website-speed-checker',
    slug: 'website-speed-checker',
    name: 'Website Speed Checker & Core Web Vitals',
    shortName: 'Speed Checker',
    description: 'High-precision TTFB, simulated Core Web Vitals (LCP, CLS, INP), compression verification, and payload diagnostics.',
    categoryId: 'seo-audit',
    iconName: 'Gauge',
    route: '/tools/website-speed-checker',
    badge: 'Lab Benchmark',
    featurePills: ['Time to First Byte (TTFB)', 'Core Web Vitals Simulation', 'Payload & Compression Check'],
    footerBadge: 'Millisecond Network Diagnostics · 100% Free'
  },
  'seo-geo-aeo-research': {
    id: 'seo-geo-aeo-research',
    slug: 'seo-geo-aeo-research',
    name: 'SEO, GEO & AEO Deep Research Suite',
    shortName: 'SEO / GEO / AEO Research',
    description: 'Evaluate Google Search SEO, Generative AI Engine Optimization (ChatGPT, Perplexity, Claude), and Voice Answer Engine Optimization.',
    categoryId: 'seo-audit',
    iconName: 'Sparkles',
    route: '/tools/seo-geo-aeo-research',
    badge: 'Deep Intelligence',
    featurePills: ['SEO Technical Audit', 'GEO (AI Bots & Citations)', 'AEO & Voice Search Schema'],
    footerBadge: 'AI & Search Engine Research · Live Diagnostic'
  },
  'roi-calculator': {
    id: 'roi-calculator',
    slug: 'roi-calculator',
    name: 'Website ROI & Value Calculator',
    shortName: 'ROI Calculator',
    description: 'Model revenue growth, lead multipliers, and conversion acceleration with interactive 3-year projections.',
    categoryId: 'ui-planning',
    iconName: 'TrendingUp',
    route: '/tools/roi-calculator',
    badge: 'Executive Model',
    featurePills: ['Conversion & Lead Model', '3-Year Financial Forecast', 'Interactive Chart Visualization'],
    footerBadge: 'Executive Financial Model · Real-Time Chart'
  },
  'website-project-brief': {
    id: 'website-project-brief',
    slug: 'website-project-brief',
    name: 'AI Website Project Brief Generator',
    shortName: 'Project Brief AI',
    description: 'Generate comprehensive website project briefs with complete sitemaps, tech specs, and milestone roadmaps.',
    categoryId: 'ui-planning',
    iconName: 'Sparkles',
    route: '/tools/website-project-brief',
    badge: 'Gemini Powered',
    featurePills: ['Strategic Architecture', 'Sitemap & Milestone Roadmap', '1-Click Markdown & PDF Export'],
    footerBadge: 'AI Strategic Architect · Free Forever'
  },
  'website-project-scope-builder': {
    id: 'website-project-scope-builder',
    slug: 'website-project-scope-builder',
    name: 'Website Project Scope Builder',
    shortName: 'Scope Builder',
    description: 'Interactive agency-grade scoping matrix with deliverable selections, role hour allocations, and SOW export.',
    categoryId: 'ui-planning',
    iconName: 'Sliders',
    route: '/tools/website-project-scope-builder',
    badge: 'Agency Work-Matrix',
    featurePills: ['Scope Matrix & Deliverables', 'Sprint Timeline & Roles', 'Statement of Work (SOW)'],
    footerBadge: 'Agency Work-Matrix · Statement of Work Export'
  },
  'website-launch-readiness': {
    id: 'website-launch-readiness',
    slug: 'website-launch-readiness',
    name: 'Website Launch Readiness Checker',
    shortName: 'Launch Readiness',
    description: 'Comprehensive 6-pillar deployment audit with live HTTP probing, blocker grading, and sign-off export.',
    categoryId: 'development-qa',
    iconName: 'CheckSquare',
    route: '/tools/website-launch-readiness',
    badge: 'Pre-Flight Engine',
    featurePills: ['6-Pillar Deployment Audit', 'Live HTTP Pre-Flight Probe', 'Sign-Off Certificate Export'],
    footerBadge: 'Pre-Flight Engine · 100% Free'
  },
  'business-name-generator': {
    id: 'business-name-generator',
    slug: 'business-name-generator',
    name: 'AI Business & Brand Name Generator',
    shortName: 'Business Name AI',
    description: 'Generate distinctive brand names with linguistic rationales, phonetic guides, and domain availability.',
    categoryId: 'branding-identity',
    iconName: 'Sparkles',
    route: '/tools/business-name-generator',
    badge: 'Linguistic AI',
    featurePills: ['AI Linguistic Synthesis', 'Latin Roots & Phonetics', 'Domain Availability & Dossier'],
    footerBadge: 'Linguistic AI Generator · Trademark Ready'
  },

  // 2. High-Traffic Image & Design Tools (10)
  'compressor': {
    id: 'compressor',
    slug: 'compressor',
    name: 'Ultra-Fast Photo Compressor',
    shortName: 'Photo Compressor',
    description: 'Compress high-resolution images down to targeted KB limits (<20KB, <50KB, <100KB) with instant preview.',
    categoryId: 'design-ux',
    iconName: 'Minimize2',
    route: '/tools/compressor',
    badge: 'Lossless & Web',
    featurePills: ['Target KB Precision', 'Client-Side Canvas', 'Real-Time File Comparison'],
    footerBadge: 'Lossless WebP · 1-Click Export'
  },
  'resizer': {
    id: 'resizer',
    slug: 'resizer',
    name: 'Photo Resizer & Transformer',
    shortName: 'Photo Resizer',
    description: 'Resize by pixels, cm, mm, inch or percentage with aspect-ratio locking and 300 DPI print fidelity.',
    categoryId: 'design-ux',
    iconName: 'Crop',
    route: '/tools/resizer',
    badge: '300 DPI Print',
    featurePills: ['Passport & Visa Presets', '300 DPI Print Fidelity', 'Cover & Contain Scaling'],
    footerBadge: '300 DPI · Free Forever'
  },
  'converter': {
    id: 'converter',
    slug: 'converter',
    name: 'Universal Batch Image Converter',
    shortName: 'Image Converter',
    description: 'Convert between PNG, JPG, WEBP, AVIF, BMP, GIF, and ICO standards instantly in-browser.',
    categoryId: 'design-ux',
    iconName: 'RefreshCw',
    route: '/tools/converter',
    badge: 'Multi-Format',
    featurePills: ['WEBP · PNG · JPG · ICO', 'Batch ZIP Export', 'Alpha Transparency'],
    footerBadge: '100% Client-Side · Unlimited'
  },
  'bg-remover': {
    id: 'bg-remover',
    slug: 'bg-remover',
    name: 'AI Background Remover Studio',
    shortName: 'Background Remover',
    description: 'Neural segmentation to isolate portrait and product backgrounds with zero server uploads.',
    categoryId: 'design-ux',
    iconName: 'Wand2',
    route: '/tools/bg-remover',
    badge: 'Smart Isolation',
    featurePills: ['Smart Edge Isolation', 'Studio Presets', 'Custom Color Backdrops'],
    footerBadge: 'In-Browser Matting · Zero Uploads'
  },
  'upscaler': {
    id: 'upscaler',
    slug: 'upscaler',
    name: 'AI Image 4K Upscaler',
    shortName: 'Image Upscaler',
    description: 'Enhance low-resolution graphics up to 4K using in-browser super-resolution and GPU acceleration.',
    categoryId: 'design-ux',
    iconName: 'Sparkles',
    route: '/tools/upscaler',
    badge: '4K Ultra',
    featurePills: ['4K Super-Resolution', 'Unsharp Detail Enhancer', 'Bicubic GPU Acceleration'],
    footerBadge: 'GPU Accelerated · No Watermarks'
  },
  'vectorizer': {
    id: 'vectorizer',
    slug: 'vectorizer',
    name: 'Raster to SVG Vectorizer',
    shortName: 'SVG Vectorizer',
    description: 'Convert raster logos, icons, and artwork into infinitely scalable SVG paths with bezier smoothing.',
    categoryId: 'design-ux',
    iconName: 'ImageIcon',
    route: '/tools/vectorizer',
    badge: 'Crisp Vector',
    featurePills: ['Infinite Scalable SVG', 'Bezier Edge Smoothing', 'Clean Copyable XML'],
    footerBadge: 'Crisp Vector Paths · Clean Code'
  },
  'svg-optimizer': {
    id: 'svg-optimizer',
    slug: 'svg-optimizer',
    name: 'SVG Optimizer & Clean Minifier',
    shortName: 'SVG Optimizer',
    description: 'Safely minify and clean vector SVGs, strip metadata, round numeric path precision, and copy clean inline SVG.',
    categoryId: 'development-qa',
    iconName: 'Code2',
    route: '/tools/svg-optimizer',
    badge: 'Lossless Vector',
    featurePills: ['Editor Comment Stripper', 'Coordinate Precision Rounding', 'Data URI & PNG Converter'],
    footerBadge: '100% In-Browser · Privacy Guaranteed'
  },
  'favicon-generator': {
    id: 'favicon-generator',
    slug: 'favicon-generator',
    name: 'Favicon & App Icon Suite Generator',
    shortName: 'Favicon Suite',
    description: 'Upload any logo and generate a complete multi-platform icon package: 16x16, 32x32, Apple Touch, Android Chrome, and manifest.json.',
    categoryId: 'branding-identity',
    iconName: 'Sparkles',
    route: '/tools/favicon-generator',
    badge: 'Complete Package',
    featurePills: ['Multi-Resolution Generator', 'manifest.json Included', 'Instant ZIP Package Download'],
    footerBadge: 'Client-Side Canvas & JSZip · Production Ready'
  },
  'open-graph-preview-designer': {
    id: 'open-graph-preview-designer',
    slug: 'open-graph-preview-designer',
    name: 'Open Graph Preview Designer',
    shortName: 'Open Graph Designer',
    description: 'Interactive social card studio rendering live Google, Facebook, Twitter, and LinkedIn previews with 1200×630 export.',
    categoryId: 'branding-identity',
    iconName: 'Share2',
    route: '/tools/open-graph-preview-designer',
    badge: '1200×630 Canvas',
    featurePills: ['1200×630 Canvas Renderer', 'Google, FB, X, LinkedIn Live', 'Meta Tag Code & PNG Export'],
    footerBadge: 'HTML5 Canvas Studio · 1200×630 Export'
  },
  'color-contrast-checker': {
    id: 'color-contrast-checker',
    slug: 'color-contrast-checker',
    name: 'Color Contrast Checker & Palette Harmony',
    shortName: 'Color Contrast & Harmony',
    description: 'Verify WCAG 2.1 contrast ratios for text and UI components, simulate real-world layout contexts, and generate harmonized palettes.',
    categoryId: 'design-ux',
    iconName: 'Palette',
    route: '/tools/color-contrast-checker',
    badge: 'WCAG 2.1 Compliant',
    featurePills: ['WCAG AA / AAA Pass/Fail', 'Interactive Component Simulation', 'Harmonized Color Harmonies'],
    footerBadge: 'WCAG 2.1 Mathematical Formulas · Accessible Colors'
  },

  // 3. High-Traffic PDF & Document Tools (3)
  'pdf-tools': {
    id: 'pdf-tools',
    slug: 'pdf-tools',
    name: 'PDF Tools (Merge, Split, Rotate & Extract)',
    shortName: 'PDF Tools',
    description: 'Merge multiple PDFs, split by custom ranges, rotate pages, and extract subsets with complete local privacy.',
    categoryId: 'documents-pdf',
    iconName: 'Layers',
    route: '/tools/pdf-tools',
    badge: '100% In-Browser',
    featurePills: ['Merge Multiple PDFs', 'Visual Page Reorder & Rotate', 'Split by Custom Range'],
    footerBadge: '100% In-Browser · Zero Uploads'
  },
  'pdf-tool': {
    id: 'pdf-tool',
    slug: 'pdf-tool',
    name: 'PDF Reducer & Digital Signer',
    shortName: 'PDF Signer',
    description: 'Shrink heavy PDFs to government specs (<100KB, <500KB) and draw, type, or affix verified digital signatures.',
    categoryId: 'documents-pdf',
    iconName: 'FileText',
    route: '/tools/pdf-tool',
    badge: 'Unlimited MB',
    featurePills: ['Compress Under 100KB', 'Draw, Type or Scan Sign', 'Interactive Drag Placement'],
    footerBadge: 'Official Govt Specs · Zero Uploads'
  },
  'pdf-to-word-converter': {
    id: 'pdf-to-word-converter',
    slug: 'pdf-to-word-converter',
    name: 'PDF to Word Converter',
    shortName: 'PDF to Word',
    description: 'Convert text-based PDF documents into fully editable Microsoft Word (.docx) with structured headings.',
    categoryId: 'documents-pdf',
    iconName: 'FileCheck',
    route: '/tools/pdf-to-word-converter',
    badge: 'DOCX Generator',
    featurePills: ['Extract Text & Headings', 'Generate Microsoft Word .docx', '100% In-Browser Privacy'],
    footerBadge: 'Editable DOCX · 100% Private'
  },

  // 4. High-Traffic Business, Marketing & Dev Utilities (7)
  'qr-generator': {
    id: 'qr-generator',
    slug: 'qr-generator',
    name: 'Custom Vector QR Code Studio',
    shortName: 'QR Studio',
    description: 'Generate customizable vector QR codes for URLs, WiFi, vCards, UPI, and SMS with embedded center logos.',
    categoryId: 'branding-identity',
    iconName: 'QrCode',
    route: '/tools/qr-generator',
    badge: 'Vector & Logo',
    featurePills: ['URL, WiFi, vCard, UPI & SMS', 'Embedded Brand Logo', 'Crisp SVG & PNG Export'],
    footerBadge: 'Custom Vector Studio · Zero Data Logging'
  },
  'whatsapp-link-generator': {
    id: 'whatsapp-link-generator',
    slug: 'whatsapp-link-generator',
    name: 'Direct WhatsApp Link & QR Generator',
    shortName: 'WhatsApp Link & QR',
    description: 'Create official WhatsApp click-to-chat links (wa.me) with pre-filled messages, scannable QR codes, and embeddable CTA buttons.',
    categoryId: 'branding-identity',
    iconName: 'Sparkles',
    route: '/tools/whatsapp-link-generator',
    badge: 'Official wa.me',
    featurePills: ['Normalized E.164 Dial Codes', 'High-Res Scannable QR Code', 'Embeddable HTML Button'],
    footerBadge: 'Official WhatsApp URL Scheme · Instant Scan'
  },
  'invoice-generator': {
    id: 'invoice-generator',
    slug: 'invoice-generator',
    name: 'Professional GST & Commercial Invoice Generator',
    shortName: 'Invoice Studio',
    description: 'Generate clean commercial invoices with automatic subtotal, tax/GST calculations, and PDF print export.',
    categoryId: 'branding-identity',
    iconName: 'FileText',
    route: '/tools/invoice-generator',
    badge: 'Print Ready',
    featurePills: ['GST & Tax Calculation Engine', 'Compliant Print-to-PDF Format', 'Local Storage Template Saver'],
    footerBadge: 'Official Commercial Standard · Print Ready'
  },
  'password-generator': {
    id: 'password-generator',
    slug: 'password-generator',
    name: 'Cryptographic Password Generator',
    shortName: 'Password Generator',
    description: 'Generate cryptographically secure random passwords and memorable multi-word passphrases with entropy scores.',
    categoryId: 'text-productivity',
    iconName: 'KeyRound',
    route: '/tools/password-generator',
    badge: 'Crypto Random',
    featurePills: ['window.crypto Cryptographic Engine', 'Memorable Multi-Word Passphrases', 'Entropy Bits & Strength Score'],
    footerBadge: 'Crypto-Secure · Entropy Scored'
  },
  'word-counter': {
    id: 'word-counter',
    slug: 'word-counter',
    name: 'Word Counter & Text Analyzer',
    shortName: 'Word Counter',
    description: 'Count words, characters, sentences, paragraphs, reading time, speaking time, and keyword density.',
    categoryId: 'text-productivity',
    iconName: 'FileText',
    route: '/tools/word-counter',
    badge: 'Real-Time Stats',
    featurePills: ['Word & Character Counts', 'Reading & Speaking Time', 'Keyword Density & Multilingual'],
    footerBadge: 'Real-Time Stats · Multilingual'
  },
  'json-formatter-validator': {
    id: 'json-formatter-validator',
    slug: 'json-formatter-validator',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Formatter',
    description: 'Format, validate, and minify JSON with clear syntax feedback and visual tree navigation.',
    categoryId: 'development-qa',
    iconName: 'Code2',
    route: '/tools/json-formatter-validator',
    badge: 'RFC 8259 Compliant',
    featurePills: ['Prettify & Compact', 'Visual Tree Navigator', 'Syntax Error Locator'],
    footerBadge: 'RFC 8259 Compliant · 100% In-Browser'
  },
  'utm-campaign-url-builder': {
    id: 'utm-campaign-url-builder',
    slug: 'utm-campaign-url-builder',
    name: 'UTM Campaign URL Builder',
    shortName: 'UTM URL Builder',
    description: 'Create trackable Google Analytics (GA4) campaign URLs with structured UTM parameters and instant copy.',
    categoryId: 'seo-audit',
    iconName: 'Link2',
    route: '/tools/utm-campaign-url-builder',
    badge: 'Attribution Engine',
    featurePills: ['GA4 Attribution Links', 'Collision Shield', 'Clean Syntax Preview'],
    footerBadge: 'Attribution Standard · Instant Copy'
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
