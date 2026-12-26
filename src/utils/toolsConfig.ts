// Studio Digital Tools Configuration and Status Management
// Syncs visibility and server-side API-key readiness flags via /api/tools/status & Supabase.
// Secret API keys are NEVER sent to or stored in the browser.
import { getAdminAuthHeaders } from './supabaseSiteConfig';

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

export type ApiRequiredToolId = 'bg-remover' | 'upscaler' | 'vectorizer';

export const API_REQUIRED_TOOL_IDS: readonly ApiRequiredToolId[] = [
  'bg-remover',
  'upscaler',
  'vectorizer',
];

export function isApiRequiredTool(toolId: string): toolId is ApiRequiredToolId {
  return (API_REQUIRED_TOOL_IDS as readonly string[]).includes(toolId);
}

export interface ToolItemConfig {
  id: CuratedToolId;
  name: string;
  shortName: string;
  category:
    | 'SEO & Audit'
    | 'Speed & Vitals'
    | 'Planning'
    | 'Finance & ROI'
    | 'Branding & Identity'
    | 'Image'
    | 'Document'
    | 'Productivity'
    | 'Development & QA'
    | 'Design & UX';
  badge: string;
  description: string;
  enabled: boolean;
  requiresApiKey?: boolean;
  apiKeyConfigured?: boolean;
  maintenanceNotice?: string;
  iconName: string;
}

export const DEFAULT_TOOLS_CONFIG: ToolItemConfig[] = [
  // 1. Audit & Agency Lead Tools (9)
  {
    id: 'analyzer',
    name: 'Website Security, Bug & SEO Analyzer',
    shortName: 'Website Analyzer',
    category: 'SEO & Audit',
    badge: 'Live Check',
    description: 'Enter a public website address to inspect security headers, SSL status, on-page SEO checks, and image alt attributes.',
    enabled: true,
    iconName: 'SearchCode',
  },
  {
    id: 'website-seo-audit',
    name: 'Website SEO Audit Tool',
    shortName: 'SEO Audit Tool',
    category: 'SEO & Audit',
    badge: 'On-Page Check',
    description: 'Inspect page titles, meta descriptions, headings, image alt text, canonical links, social tags, and live Google-style previews.',
    enabled: true,
    iconName: 'SearchCode',
  },
  {
    id: 'website-speed-checker',
    name: 'Website Speed Checker',
    shortName: 'Speed Checker',
    category: 'Speed & Vitals',
    badge: 'Google PageSpeed',
    description: 'Check mobile and desktop scores, Core Web Vitals, and speed improvement opportunities using live Google PageSpeed Insights data.',
    enabled: true,
    iconName: 'Gauge',
  },
  {
    id: 'seo-geo-aeo-research',
    name: 'SEO, GEO & AEO Content Checker',
    shortName: 'SEO / GEO / AEO Checker',
    category: 'SEO & Audit',
    badge: 'Heuristic Checks',
    description: 'Run practical checklist-based checks on page clarity, headings, FAQ structure, and schema snippets for search and answer engines.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'roi-calculator',
    name: 'Website ROI Calculator',
    shortName: 'ROI Calculator',
    category: 'Finance & ROI',
    badge: 'Estimate Model',
    description: 'Explore illustrative lead and revenue scenarios based on your own traffic, conversion rate, and average order value inputs.',
    enabled: true,
    iconName: 'TrendingUp',
  },
  {
    id: 'website-project-brief',
    name: 'Website Project Brief Builder',
    shortName: 'Project Brief Builder',
    category: 'Planning',
    badge: 'Structured Template',
    description: 'Turn your goals, pages, features, and timeline into a clean, structured website project brief template ready to share.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'website-project-scope-builder',
    name: 'Website Project Scope Builder',
    shortName: 'Scope Builder',
    category: 'Planning',
    badge: 'Planning Matrix',
    description: 'Select website pages, features, and optional add-ons to build a practical project scope outline with INR budget estimates.',
    enabled: true,
    iconName: 'Sliders',
  },
  {
    id: 'website-launch-readiness',
    name: 'Website Launch Readiness Checklist',
    shortName: 'Launch Readiness',
    category: 'Development & QA',
    badge: 'Pre-Launch QA',
    description: 'Track practical pre-launch checks across mobile layout, security, SEO, accessibility, and legal pages in plain language.',
    enabled: true,
    iconName: 'CheckSquare',
  },
  {
    id: 'business-name-generator',
    name: 'Business & Brand Name Generator',
    shortName: 'Business Name Generator',
    category: 'Branding & Identity',
    badge: 'Name Ideas',
    description: 'Brainstorm creative business and brand name ideas with taglines and phonetic cues. Domain and trademark availability are not checked.',
    enabled: true,
    iconName: 'Sparkles',
  },

  // 2. Image & Design Tools (10)
  {
    id: 'compressor',
    name: 'Photo Compressor',
    shortName: 'Photo Compressor',
    category: 'Image',
    badge: 'In-Browser',
    description: 'Compress JPG, PNG, and WebP photos in your browser with target KB options. Keeps your original file when it is already optimized.',
    enabled: true,
    iconName: 'Minimize2',
  },
  {
    id: 'resizer',
    name: 'Photo Resizer',
    shortName: 'Photo Resizer',
    category: 'Image',
    badge: 'Pixels & Print',
    description: 'Resize images by pixels, cm, mm, inches, or percentage with aspect-ratio lock and common passport and social dimension presets.',
    enabled: true,
    iconName: 'Crop',
  },
  {
    id: 'converter',
    name: 'Batch Image Converter',
    shortName: 'Image Converter',
    category: 'Image',
    badge: 'Multi-Format',
    description: 'Convert between PNG, JPG, WebP, BMP, and ICO directly in your browser with single or batch ZIP downloads.',
    enabled: true,
    iconName: 'RefreshCw',
  },
  {
    id: 'bg-remover',
    name: 'Background Remover Studio',
    shortName: 'Background Remover',
    category: 'Image',
    badge: 'API Required',
    description: 'Remove image backgrounds using a configured external image-removal service to return a clean transparent cutout.',
    enabled: false,
    requiresApiKey: true,
    apiKeyConfigured: false,
    maintenanceNotice: 'This tool is currently paused while we connect an external background-removal API key.',
    iconName: 'Wand2',
  },
  {
    id: 'upscaler',
    name: 'Image Upscaler & Enhancer',
    shortName: 'Image Upscaler',
    category: 'Image',
    badge: 'API Required',
    description: 'Enlarge and enhance low-resolution photos using a configured external image-upscaling service.',
    enabled: false,
    requiresApiKey: true,
    apiKeyConfigured: false,
    maintenanceNotice: 'This tool is currently paused while we connect an external image-upscaling API key.',
    iconName: 'Sparkles',
  },
  {
    id: 'vectorizer',
    name: 'Raster to SVG Vectorizer',
    shortName: 'SVG Vectorizer',
    category: 'Image',
    badge: 'API Required',
    description: 'Convert PNG or JPG logos and icons into smooth scalable SVG vector files via a configured vectorization service.',
    enabled: false,
    requiresApiKey: true,
    apiKeyConfigured: false,
    maintenanceNotice: 'This tool is currently paused while we connect an external SVG vectorization API key.',
    iconName: 'ImageIcon',
  },
  {
    id: 'svg-optimizer',
    name: 'SVG Optimizer & Cleaner',
    shortName: 'SVG Optimizer',
    category: 'Development & QA',
    badge: 'In-Browser',
    description: 'Clean up SVG files by removing extra metadata, comments, and unnecessary decimal precision directly in your browser.',
    enabled: true,
    iconName: 'Code2',
  },
  {
    id: 'favicon-generator',
    name: 'Favicon & App Icon Generator',
    shortName: 'Favicon Suite',
    category: 'Branding & Identity',
    badge: 'Icon Package',
    description: 'Upload a logo to generate 16×16, 32×32, 48×48, Apple Touch, Android Chrome icons, manifest.json, and ready HTML tags.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'open-graph-preview-designer',
    name: 'Open Graph Preview Designer',
    shortName: 'Open Graph Designer',
    category: 'Branding & Identity',
    badge: '1200×630 Canvas',
    description: 'Preview how links appear on Google, Facebook, X, LinkedIn, and WhatsApp, and export a 1200×630 social preview image.',
    enabled: true,
    iconName: 'Share2',
  },
  {
    id: 'color-contrast-checker',
    name: 'Color Contrast Checker',
    shortName: 'Color Contrast',
    category: 'Design & UX',
    badge: 'WCAG 2.1 Check',
    description: 'Check text and background colors against WCAG 2.1 contrast ratio thresholds and explore practical palette variations.',
    enabled: true,
    iconName: 'Palette',
  },

  // 3. PDF & Document Tools (3)
  {
    id: 'pdf-tools',
    name: 'PDF Tools (Merge, Split & Rotate)',
    shortName: 'PDF Tools',
    category: 'Document',
    badge: 'In-Browser',
    description: 'Merge multiple PDFs, split by page range, rotate pages, and reorder visually directly inside your browser.',
    enabled: true,
    iconName: 'Layers',
  },
  {
    id: 'pdf-tool',
    name: 'PDF Reducer & Signature Stamp',
    shortName: 'PDF Reducer & Stamp',
    category: 'Document',
    badge: 'In-Browser',
    description: 'Reduce PDF size safely (keeps original if already optimized) and place a visual signature image or drawn stamp.',
    enabled: true,
    iconName: 'FileText',
  },
  {
    id: 'pdf-to-word-converter',
    name: 'PDF to Word Converter',
    shortName: 'PDF to Word',
    category: 'Document',
    badge: 'DOCX Export',
    description: 'Extract readable text from text-based PDFs into an editable Word (.docx) document directly in your browser.',
    enabled: true,
    iconName: 'FileCheck',
  },

  // 4. Business, Marketing & Utility Tools (7)
  {
    id: 'qr-generator',
    name: 'QR Code Studio',
    shortName: 'QR Studio',
    category: 'Branding & Identity',
    badge: 'PNG & SVG',
    description: 'Create custom QR codes for links, Wi-Fi, contacts, UPI payments, and text with colors, logos, and PNG/SVG downloads.',
    enabled: true,
    iconName: 'QrCode',
  },
  {
    id: 'whatsapp-link-generator',
    name: 'WhatsApp Link & QR Generator',
    shortName: 'WhatsApp Link & QR',
    category: 'Branding & Identity',
    badge: 'Official wa.me',
    description: 'Create official WhatsApp click-to-chat links (wa.me) with pre-filled messages, QR codes, and embeddable buttons.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'invoice-generator',
    name: 'GST Invoice Generator',
    shortName: 'Invoice Studio',
    category: 'Finance & ROI',
    badge: 'Print Ready',
    description: 'Create clean GST invoice formats with automatic discount-adjusted tax calculations, custom logo, and print-to-PDF export.',
    enabled: true,
    iconName: 'FileText',
  },
  {
    id: 'password-generator',
    name: 'Password Generator',
    shortName: 'Password Generator',
    category: 'Productivity',
    badge: 'In-Browser',
    description: 'Create strong random passwords and memorable multi-word passphrases generated securely in your browser.',
    enabled: true,
    iconName: 'KeyRound',
  },
  {
    id: 'word-counter',
    name: 'Word Counter & Text Analyzer',
    shortName: 'Word Counter',
    category: 'Productivity',
    badge: 'Real-Time Stats',
    description: 'Count words, characters, sentences, paragraphs, reading time, speaking time, and keyword frequency in real time.',
    enabled: true,
    iconName: 'FileText',
  },
  {
    id: 'json-formatter-validator',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Formatter',
    category: 'Development & QA',
    badge: 'In-Browser',
    description: 'Format, minify, inspect, and validate JSON data with plain-language error messages directly in your browser.',
    enabled: true,
    iconName: 'Code2',
  },
  {
    id: 'utm-campaign-url-builder',
    name: 'UTM Campaign URL Builder',
    shortName: 'UTM URL Builder',
    category: 'SEO & Audit',
    badge: 'GA4 Tracking',
    description: 'Create clean Google Analytics campaign tracking links with clear example placeholders and instant copying.',
    enabled: true,
    iconName: 'Link2',
  },
];

const STORAGE_KEY = 'samaxon_tools_status';
const API_STATUS_KEY = 'samaxon_tools_api_status';
const SYNC_EVENT = 'samaxon_tools_status_updated';

function readCachedApiKeyStatus(): Record<ApiRequiredToolId, boolean> {
  const defaults: Record<ApiRequiredToolId, boolean> = {
    'bg-remover': false,
    upscaler: false,
    vectorizer: false,
  };
  try {
    const raw = localStorage.getItem(API_STATUS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      'bg-remover': Boolean(parsed?.['bg-remover']),
      upscaler: Boolean(parsed?.upscaler),
      vectorizer: Boolean(parsed?.vectorizer),
    };
  } catch {
    return defaults;
  }
}

export function isToolPubliclyVisible(tool: Pick<ToolItemConfig, 'id' | 'enabled' | 'requiresApiKey' | 'apiKeyConfigured'>): boolean {
  if (!tool.enabled) return false;
  if (tool.requiresApiKey && !tool.apiKeyConfigured) return false;
  return true;
}

export function getToolsConfig(): ToolItemConfig[] {
  const apiStatus = readCachedApiKeyStatus();
  let storedMap: Record<string, { enabled?: boolean; maintenanceNotice?: string }> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((p: any) => {
          if (p?.id) storedMap[p.id] = p;
        });
      } else if (parsed && typeof parsed === 'object') {
        storedMap = parsed;
      }
    }
  } catch {
    // ignore corrupt cache
  }

  return DEFAULT_TOOLS_CONFIG.map((defaultTool) => {
    const match = storedMap[defaultTool.id];
    const enabled =
      typeof match?.enabled === 'boolean' ? match.enabled : defaultTool.enabled;
    const apiKeyConfigured = isApiRequiredTool(defaultTool.id)
      ? Boolean(apiStatus[defaultTool.id])
      : undefined;
    return {
      ...defaultTool,
      enabled,
      apiKeyConfigured,
      maintenanceNotice: match?.maintenanceNotice || defaultTool.maintenanceNotice,
    };
  });
}

export function getVisibleToolIds(configs?: ToolItemConfig[]): Set<string> {
  const list = configs || getToolsConfig();
  return new Set(list.filter(isToolPubliclyVisible).map((t) => t.id));
}

export function getVisibleToolsCount(configs?: ToolItemConfig[]): number {
  const list = configs || getToolsConfig();
  return list.filter(isToolPubliclyVisible).length;
}

function writeLocalCache(
  visibilityMap: Record<string, { enabled: boolean; maintenanceNotice?: string }>,
  apiStatus?: Record<ApiRequiredToolId, boolean>
) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visibilityMap));
    if (apiStatus) {
      localStorage.setItem(API_STATUS_KEY, JSON.stringify(apiStatus));
    }
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export async function fetchToolsStatusFromServer(): Promise<ToolItemConfig[]> {
  try {
    const resp = await fetch('/api/tools/status', { cache: 'no-store' });
    if (!resp.ok) return getToolsConfig();
    const json = await resp.json();
    if (!json?.success) return getToolsConfig();

    const serverVis = json.visibility && typeof json.visibility === 'object' ? json.visibility : {};
    const apiStatus: Record<ApiRequiredToolId, boolean> = {
      'bg-remover': Boolean(json.apiKeyStatus?.['bg-remover']),
      upscaler: Boolean(json.apiKeyStatus?.upscaler),
      vectorizer: Boolean(json.apiKeyStatus?.vectorizer),
    };

    const mergedMap: Record<string, { enabled: boolean; maintenanceNotice?: string }> = {};
    DEFAULT_TOOLS_CONFIG.forEach((def) => {
      const entry = serverVis[def.id];
      mergedMap[def.id] = {
        enabled: typeof entry?.enabled === 'boolean' ? entry.enabled : def.enabled,
        maintenanceNotice:
          typeof entry?.maintenanceNotice === 'string' && entry.maintenanceNotice.trim()
            ? entry.maintenanceNotice.trim()
            : def.maintenanceNotice,
      };
    });

    writeLocalCache(mergedMap, apiStatus);
  } catch {
    // keep cached/default values silently
  }
  return getToolsConfig();
}

async function persistVisibilityMap(
  map: Record<string, { enabled: boolean; maintenanceNotice?: string }>
): Promise<{ savedToServer: boolean; error?: string }> {
  try {
    const headers = await getAdminAuthHeaders();
    const resp = await fetch('/api/site-config/tools_visibility', {
      method: 'POST',
      headers,
      body: JSON.stringify(map),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json?.success) {
      return {
        savedToServer: false,
        error: json?.error || 'Could not save tool visibility to the server.',
      };
    }
    return { savedToServer: true };
  } catch {
    return {
      savedToServer: false,
      error: 'Could not reach the server to save tool visibility.',
    };
  }
}

function toVisibilityMap(list: ToolItemConfig[]): Record<string, { enabled: boolean; maintenanceNotice?: string }> {
  const map: Record<string, { enabled: boolean; maintenanceNotice?: string }> = {};
  list.forEach((item) => {
    map[item.id] = {
      enabled: item.enabled,
      ...(item.maintenanceNotice ? { maintenanceNotice: item.maintenanceNotice } : {}),
    };
  });
  return map;
}

export async function saveToolStatus(
  toolId: string,
  enabled: boolean,
  maintenanceNotice?: string
): Promise<{ tools: ToolItemConfig[]; savedToServer: boolean; error?: string }> {
  const current = getToolsConfig();
  const next = current.map((item) => {
    if (item.id === toolId) {
      return {
        ...item,
        enabled,
        maintenanceNotice:
          maintenanceNotice !== undefined ? maintenanceNotice : item.maintenanceNotice,
      };
    }
    return item;
  });

  const map = toVisibilityMap(next);
  writeLocalCache(map);
  const res = await persistVisibilityMap(map);
  return { tools: getToolsConfig(), savedToServer: res.savedToServer, error: res.error };
}

export async function saveBulkToolStatus(
  toolIds: string[],
  enabled: boolean
): Promise<{ tools: ToolItemConfig[]; savedToServer: boolean; error?: string }> {
  const idSet = new Set(toolIds);
  const current = getToolsConfig();
  const next = current.map((item) =>
    idSet.has(item.id) ? { ...item, enabled } : item
  );
  const map = toVisibilityMap(next);
  writeLocalCache(map);
  const res = await persistVisibilityMap(map);
  return { tools: getToolsConfig(), savedToServer: res.savedToServer, error: res.error };
}

export async function resetToolsConfig(): Promise<{
  tools: ToolItemConfig[];
  savedToServer: boolean;
  error?: string;
}> {
  // Keeps the 3 API-backed tools OFF by default on reset unless deliberately re-enabled with a key.
  const map = toVisibilityMap(DEFAULT_TOOLS_CONFIG);
  writeLocalCache(map);
  const res = await persistVisibilityMap(map);
  return { tools: getToolsConfig(), savedToServer: res.savedToServer, error: res.error };
}
