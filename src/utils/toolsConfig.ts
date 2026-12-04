// Studio Digital Tools Configuration and Status Management
// Curated 29 Power Tools with real-time admin enable/disable synchronization

export type CuratedToolId =
  | 'analyzer'
  | 'website-seo-audit'
  | 'website-speed-checker'
  | 'seo-geo-aeo-research'
  | 'roi-calculator'
  | 'website-project-brief'
  | 'website-project-scope-builder'
  | 'website-launch-readiness'
  | 'business-name-generator'
  | 'compressor'
  | 'resizer'
  | 'converter'
  | 'bg-remover'
  | 'upscaler'
  | 'vectorizer'
  | 'svg-optimizer'
  | 'favicon-generator'
  | 'open-graph-preview-designer'
  | 'color-contrast-checker'
  | 'pdf-tools'
  | 'pdf-tool'
  | 'pdf-to-word-converter'
  | 'qr-generator'
  | 'whatsapp-link-generator'
  | 'invoice-generator'
  | 'password-generator'
  | 'word-counter'
  | 'json-formatter-validator'
  | 'utm-campaign-url-builder';

export interface ToolItemConfig {
  id: CuratedToolId;
  name: string;
  shortName: string;
  category:
    | 'SEO & Audit'
    | 'Speed & Vitals'
    | 'AI Planning'
    | 'Finance & ROI'
    | 'Branding & Identity'
    | 'Image'
    | 'Document'
    | 'Productivity'
    | 'AI Neural'
    | 'Development & QA'
    | 'Design & UX';
  badge: string;
  description: string;
  enabled: boolean;
  maintenanceNotice?: string;
  iconName: string;
}

export const DEFAULT_TOOLS_CONFIG: ToolItemConfig[] = [
  // 1. Audit & Agency Lead Tools (9)
  {
    id: 'analyzer',
    name: 'Website Security, Bug & SEO Audit Engine',
    shortName: 'Website Analyzer',
    category: 'SEO & Audit',
    badge: 'Flagship Diagnostic',
    description: 'Enter any website URL to perform a full technical audit: security headers, SSL status, DOM bugs, and side-by-side competitor comparison.',
    enabled: true,
    iconName: 'SearchCode'
  },
  {
    id: 'website-seo-audit',
    name: 'Website SEO Audit Tool (Technical & Meta Scanner)',
    shortName: 'SEO Audit Tool',
    category: 'SEO & Audit',
    badge: 'Flagship Tool',
    description: 'Deep on-page and technical SEO scanner: Google SERP preview, heading structure hierarchy, image alt accessibility, canonical & robots status, and instant copyable fixes.',
    enabled: true,
    iconName: 'SearchCode'
  },
  {
    id: 'website-speed-checker',
    name: 'Website Speed Checker & Core Web Vitals Diagnostic',
    shortName: 'Speed Checker',
    category: 'Speed & Vitals',
    badge: 'Lab Benchmark',
    description: 'High-precision TTFB, simulated Core Web Vitals (LCP, CLS, INP), Brotli compression check, asset payload breakdown, and CSS animation layout jank diagnostic.',
    enabled: true,
    iconName: 'Gauge'
  },
  {
    id: 'seo-geo-aeo-research',
    name: 'SEO, GEO & AEO Deep Research Suite',
    shortName: 'SEO / GEO / AEO Research',
    category: 'SEO & Audit',
    badge: 'Deep Intelligence',
    description: 'Deep technical research evaluating traditional Google Search SEO, Generative AI Engine Optimization (ChatGPT, Perplexity, Claude), and Voice Answer Engine Optimization.',
    enabled: true,
    iconName: 'Sparkles'
  },
  {
    id: 'roi-calculator',
    name: 'Website ROI & Business Value Calculator',
    shortName: 'ROI Calculator',
    category: 'Finance & ROI',
    badge: 'Executive Model',
    description: 'Model exact revenue growth, lead multiplier, conversion rate acceleration, and payback timelines with interactive 3-year scenario projection charts.',
    enabled: true,
    iconName: 'TrendingUp'
  },
  {
    id: 'website-project-brief',
    name: 'AI Website Project Brief Generator',
    shortName: 'Project Brief AI',
    category: 'AI Planning',
    badge: 'Gemini Powered',
    description: 'Generate comprehensive, SaaS-grade website project briefs with complete page sitemaps, tech stack specs, user flows, and milestone timelines tailored to your industry.',
    enabled: true,
    iconName: 'Sparkles'
  },
  {
    id: 'website-project-scope-builder',
    name: 'Website Project Scope & Technical Estimator',
    shortName: 'Scope Builder',
    category: 'AI Planning',
    badge: 'Agency Work-Matrix',
    description: 'Interactive agency-grade scoping matrix with deliverable selections, role hour allocations, realistic sprint timelines, and Statement of Work (SOW) exports.',
    enabled: true,
    iconName: 'Sliders'
  },
  {
    id: 'website-launch-readiness',
    name: 'Website Launch Readiness & Pre-Flight Gate Checker',
    shortName: 'Launch Readiness',
    category: 'Development & QA',
    badge: 'Pre-Flight Engine',
    description: 'Comprehensive 6-pillar deployment audit with automated live HTTP probing, blocker grading, launch verdicts, and client sign-off certificate export.',
    enabled: true,
    iconName: 'CheckSquare'
  },
  {
    id: 'business-name-generator',
    name: 'AI Business & Brand Name Generator',
    shortName: 'Business Name AI',
    category: 'Branding & Identity',
    badge: 'Linguistic AI',
    description: 'Generate distinctive, trademarkable brand names with linguistic rationales, phonetic guides, domain suggestions, and exportable brand briefs.',
    enabled: true,
    iconName: 'Sparkles'
  },

  // 2. High-Traffic Image & Design Tools (10)
  {
    id: 'compressor',
    name: 'Ultra-Fast Photo Compressor',
    shortName: 'Photo Compressor',
    category: 'Image',
    badge: 'Lossless & Web',
    description: 'Compress high-resolution images down to targeted KB limits (<20KB, <50KB, <100KB) with instant preview, zero server uploads, and batch export.',
    enabled: true,
    iconName: 'Minimize2'
  },
  {
    id: 'resizer',
    name: 'Photo Resizer & Transformer',
    shortName: 'Photo Resizer',
    category: 'Image',
    badge: '300 DPI Print',
    description: 'Resize by pixels, cm, mm, inch or percentage with aspect-ratio locking and 300 DPI print fidelity. Includes 1-click official ID standards (Indian Passport, US Visa).',
    enabled: true,
    iconName: 'Crop'
  },
  {
    id: 'converter',
    name: 'Universal Batch Image Converter',
    shortName: 'Image Converter',
    category: 'Image',
    badge: 'Multi-Format',
    description: 'Convert between PNG, JPG, WEBP, AVIF, BMP, GIF, and ICO favicon standards instantly in-browser. Zero server uploads and 1-click batch ZIP downloads.',
    enabled: true,
    iconName: 'RefreshCw'
  },
  {
    id: 'bg-remover',
    name: 'AI Background Remover Studio',
    shortName: 'Background Remover',
    category: 'AI Neural',
    badge: 'Smart Isolation',
    description: 'Smart neural segmentation and color matting to isolate portrait, cartoon & product backgrounds with custom color backdrops and manual brush refine.',
    enabled: true,
    iconName: 'Wand2'
  },
  {
    id: 'upscaler',
    name: 'AI Image 4K Upscaler',
    shortName: 'Image Upscaler',
    category: 'AI Neural',
    badge: '4K Ultra',
    description: 'Enhance low-resolution graphics up to 4K using in-browser super-resolution, bicubic GPU acceleration, and smart unsharp detail enhancement.',
    enabled: true,
    iconName: 'Sparkles'
  },
  {
    id: 'vectorizer',
    name: 'Raster to SVG Vectorizer',
    shortName: 'SVG Vectorizer',
    category: 'Image',
    badge: 'Crisp Vector',
    description: 'Convert raster logos, icons, and artwork into infinitely scalable SVG paths with custom quantization and real-time bezier smoothing.',
    enabled: true,
    iconName: 'ImageIcon'
  },
  {
    id: 'svg-optimizer',
    name: 'SVG Optimizer & Clean Minifier',
    shortName: 'SVG Optimizer',
    category: 'Development & QA',
    badge: 'Lossless Vector',
    description: 'Safely minify and clean vector SVGs, strip metadata, editor comments, empty nodes, round numeric path precision, and copy clean inline SVG.',
    enabled: true,
    iconName: 'Code2'
  },
  {
    id: 'favicon-generator',
    name: 'Favicon & App Icon Suite Generator',
    shortName: 'Favicon Suite',
    category: 'Branding & Identity',
    badge: 'Complete Package',
    description: 'Upload any logo or image and generate a complete multi-platform icon package: 16x16, 32x32, 48x48, Apple Touch Icon, Android Chrome, manifest.json, and HTML header tags.',
    enabled: true,
    iconName: 'Sparkles'
  },
  {
    id: 'open-graph-preview-designer',
    name: 'Open Graph Preview Designer & Social Card Generator',
    shortName: 'Open Graph Designer',
    category: 'Branding & Identity',
    badge: '1200×630 Canvas',
    description: 'Interactive social card studio rendering live Google SERP, Facebook, Twitter, and LinkedIn previews with real-time HTML5 Canvas 1200×630 banner generation.',
    enabled: true,
    iconName: 'Share2'
  },
  {
    id: 'color-contrast-checker',
    name: 'Color Contrast Checker & Palette Harmony',
    shortName: 'Color Contrast',
    category: 'Design & UX',
    badge: 'WCAG 2.1 Compliant',
    description: 'Verify WCAG 2.1 contrast ratios for text and UI components, simulate real-world layout contexts, and generate harmonized color palettes.',
    enabled: true,
    iconName: 'Palette'
  },

  // 3. High-Traffic PDF & Document Tools (3)
  {
    id: 'pdf-tools',
    name: 'PDF Tools (Merge, Split, Rotate & Extract)',
    shortName: 'PDF Tools',
    category: 'Document',
    badge: '100% In-Browser',
    description: 'Merge multiple PDFs, split by custom page ranges, rotate pages, reorder visually, and extract page subsets with complete local privacy and zero server uploads.',
    enabled: true,
    iconName: 'Layers'
  },
  {
    id: 'pdf-tool',
    name: 'PDF Reducer & Digital Signer',
    shortName: 'PDF Signer',
    category: 'Document',
    badge: 'Unlimited MB',
    description: 'Shrink heavy PDFs to government specs (<100KB, <500KB) and draw, type, or affix verified signatures with interactive drag-and-drop placement.',
    enabled: true,
    iconName: 'FileText'
  },
  {
    id: 'pdf-to-word-converter',
    name: 'PDF to Word Converter',
    shortName: 'PDF to Word',
    category: 'Document',
    badge: 'DOCX Generator',
    description: 'Convert text-based PDF documents into fully editable Microsoft Word (.docx) documents with structured headings, paragraphs, and 100% in-browser privacy.',
    enabled: true,
    iconName: 'FileCheck'
  },

  // 4. High-Traffic Business, Marketing & Dev Utilities (7)
  {
    id: 'qr-generator',
    name: 'Custom Vector QR Code Studio',
    shortName: 'QR Studio',
    category: 'Branding & Identity',
    badge: 'Vector & Logo',
    description: 'Generate customizable vector QR codes for URLs, WiFi networks, vCards, UPI payments, and SMS with embedded center logos, corner styles, and SVG/PNG exports.',
    enabled: true,
    iconName: 'QrCode'
  },
  {
    id: 'whatsapp-link-generator',
    name: 'Direct WhatsApp Link & QR Generator',
    shortName: 'WhatsApp Link & QR',
    category: 'Branding & Identity',
    badge: 'Official wa.me',
    description: 'Create official WhatsApp click-to-chat links (wa.me) with pre-filled messages, scannable high-resolution QR codes, and embeddable CTA buttons.',
    enabled: true,
    iconName: 'Sparkles'
  },
  {
    id: 'invoice-generator',
    name: 'Professional GST & Commercial Invoice Generator',
    shortName: 'Invoice Studio',
    category: 'Finance & ROI',
    badge: 'Print Ready',
    description: 'Generate clean, compliant, executive commercial invoices with automatic subtotal, tax/GST calculations, vector print export, and local template saving.',
    enabled: true,
    iconName: 'FileText'
  },
  {
    id: 'password-generator',
    name: 'Password Generator (Random & Memorable Passphrase)',
    shortName: 'Password Generator',
    category: 'Productivity',
    badge: 'Crypto Random',
    description: 'Generate cryptographically secure random passwords and memorable multi-word passphrases with entropy scores and customizable symbol, number, and case rules.',
    enabled: true,
    iconName: 'KeyRound'
  },
  {
    id: 'word-counter',
    name: 'Word Counter & Text Analyzer',
    shortName: 'Word Counter',
    category: 'Productivity',
    badge: 'Real-Time Stats',
    description: 'Count words, characters, sentences, paragraphs, reading time, speaking time, and target keyword density with Unicode and multilingual text support.',
    enabled: true,
    iconName: 'FileText'
  },
  {
    id: 'json-formatter-validator',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Formatter',
    category: 'Development & QA',
    badge: 'RFC 8259 Compliant',
    description: 'Format, prettify, compact, and validate JSON payloads with visual tree navigation, line/column error diagnostics, and 100% private in-browser parsing.',
    enabled: true,
    iconName: 'Code2'
  },
  {
    id: 'utm-campaign-url-builder',
    name: 'UTM Campaign URL Builder',
    shortName: 'UTM URL Builder',
    category: 'SEO & Audit',
    badge: 'Attribution Engine',
    description: 'Generate standardized, error-free Google Analytics (GA4) campaign tracking links with parameter collision prevention, fragment preservation, and instant copying.',
    enabled: true,
    iconName: 'Link2'
  }
];

const STORAGE_KEY = 'samaxon_tools_status';
const SYNC_EVENT = 'samaxon_tools_status_updated';

export function getToolsConfig(): ToolItemConfig[] {
  try {
    const seen = new Set<string>();
    const uniqueDefaults = DEFAULT_TOOLS_CONFIG.filter(tool => {
      if (seen.has(tool.id)) return false;
      seen.add(tool.id);
      return true;
    });

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return uniqueDefaults;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return uniqueDefaults;

    return uniqueDefaults.map(defaultTool => {
      const match = parsed.find((p: any) => p && p.id === defaultTool.id);
      if (!match) return defaultTool;
      return {
        ...defaultTool,
        enabled: typeof match.enabled === 'boolean' ? match.enabled : defaultTool.enabled,
        maintenanceNotice: match.maintenanceNotice || defaultTool.maintenanceNotice
      };
    });
  } catch {
    const seen = new Set<string>();
    return DEFAULT_TOOLS_CONFIG.filter(tool => {
      if (seen.has(tool.id)) return false;
      seen.add(tool.id);
      return true;
    });
  }
}

export function saveToolStatus(toolId: string, enabled: boolean, maintenanceNotice?: string): ToolItemConfig[] {
  const current = getToolsConfig();
  const next = current.map(item => {
    if (item.id === toolId) {
      return {
        ...item,
        enabled,
        maintenanceNotice: maintenanceNotice !== undefined ? maintenanceNotice : item.maintenanceNotice
      };
    }
    return item;
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
  } catch (e) {
    console.error('Failed to save tools config:', e);
  }

  return next;
}

export function resetToolsConfig(): ToolItemConfig[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: DEFAULT_TOOLS_CONFIG }));
  } catch (e) {
    console.error('Failed to reset tools config:', e);
  }
  return DEFAULT_TOOLS_CONFIG;
}
