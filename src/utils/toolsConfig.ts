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
  // 1. SEO & Audit (5)
  {
    id: 'analyzer',
    name: 'Website Analyzer',
    shortName: 'Website Analyzer',
    category: 'SEO & Audit',
    badge: 'Live Check',
    description: 'Check a public website for security headers, SSL status, on-page SEO basics, and image alt text.',
    enabled: true,
    iconName: 'SearchCode',
  },
  {
    id: 'website-seo-audit',
    name: 'Website SEO Audit',
    shortName: 'Website SEO Audit',
    category: 'SEO & Audit',
    badge: 'On-Page Check',
    description: 'Review page title, description, headings, image alt text, links, and search-result preview snippets.',
    enabled: true,
    iconName: 'SearchCode',
  },
  {
    id: 'website-speed-checker',
    name: 'Website Speed Checker',
    shortName: 'Website Speed Checker',
    category: 'Speed & Vitals',
    badge: 'Live Speed Test',
    description: 'Measure real mobile and desktop loading speed, key page-experience metrics, and speed improvement suggestions.',
    enabled: true,
    iconName: 'Gauge',
  },
  {
    id: 'seo-geo-aeo-research',
    name: 'SEO, GEO & AEO Content Checker',
    shortName: 'SEO, GEO & AEO Content Checker',
    category: 'SEO & Audit',
    badge: 'Content Check',
    description: 'Review page structure, question headings, direct-answer clarity, and structured data for search and answer engines.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'utm-campaign-url-builder',
    name: 'UTM Campaign URL Builder',
    shortName: 'UTM Campaign URL Builder',
    category: 'SEO & Audit',
    badge: 'Campaign Links',
    description: 'Create clean campaign tracking links with standard UTM parameters for analytics reporting.',
    enabled: true,
    iconName: 'Link2',
  },

  // 2. Planning & Business (4)
  {
    id: 'website-project-brief',
    name: 'Website Project Brief Builder',
    shortName: 'Website Project Brief Builder',
    category: 'Planning',
    badge: 'Guided Form',
    description: 'Organize your goals, pages, features, and timeline into a clear project brief ready to share.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'website-project-scope-builder',
    name: 'Website Project Scope Builder',
    shortName: 'Website Project Scope Builder',
    category: 'Planning',
    badge: 'Scope Planner',
    description: 'Select pages, features, and optional add-ons to draft a consistent scope outline and milestone list.',
    enabled: true,
    iconName: 'Sliders',
  },
  {
    id: 'roi-calculator',
    name: 'Website ROI Calculator',
    shortName: 'Website ROI Calculator',
    category: 'Finance & ROI',
    badge: 'Estimate Model',
    description: 'Estimate potential lead and revenue changes based on your own visitor, conversion, and order numbers.',
    enabled: true,
    iconName: 'TrendingUp',
  },
  {
    id: 'invoice-generator',
    name: 'GST Invoice Generator',
    shortName: 'GST Invoice Generator',
    category: 'Finance & ROI',
    badge: 'Print to PDF',
    description: 'Prepare printable commercial invoices with discount-adjusted GST amount calculation and PDF printing.',
    enabled: true,
    iconName: 'FileText',
  },

  // 3. Image & Design (10 total; 3 paused pending API keys)
  {
    id: 'compressor',
    name: 'Photo Compressor',
    shortName: 'Photo Compressor',
    category: 'Image',
    badge: 'Browser Tool',
    description: 'Reduce JPG, PNG, and WebP file sizes in your browser with quality and maximum KB targets.',
    enabled: true,
    iconName: 'Minimize2',
  },
  {
    id: 'resizer',
    name: 'Photo Resizer',
    shortName: 'Photo Resizer',
    category: 'Image',
    badge: 'Pixels & Units',
    description: 'Resize JPG, PNG, and WebP images by pixels, cm, mm, inches, or percentage with aspect-ratio lock.',
    enabled: true,
    iconName: 'Crop',
  },
  {
    id: 'converter',
    name: 'Batch Image Converter',
    shortName: 'Batch Image Converter',
    category: 'Image',
    badge: 'Multi-Format',
    description: 'Convert between JPG, PNG, WebP, BMP, and ICO directly in your browser with batch ZIP export.',
    enabled: true,
    iconName: 'RefreshCw',
  },
  {
    id: 'bg-remover',
    name: 'Background Remover Studio',
    shortName: 'Background Remover Studio',
    category: 'Image',
    badge: 'Paused',
    description: 'Paused until an external background-removal service key is configured by the site owner.',
    enabled: false,
    requiresApiKey: true,
    apiKeyConfigured: false,
    maintenanceNotice: 'This tool is currently paused while an external background-removal service key is configured.',
    iconName: 'Wand2',
  },
  {
    id: 'upscaler',
    name: 'Image Upscaler & Enhancer',
    shortName: 'Image Upscaler & Enhancer',
    category: 'Image',
    badge: 'Paused',
    description: 'Paused until an external image-upscaling service key is configured by the site owner.',
    enabled: false,
    requiresApiKey: true,
    apiKeyConfigured: false,
    maintenanceNotice: 'This tool is currently paused while an external image-upscaling service key is configured.',
    iconName: 'Sparkles',
  },
  {
    id: 'vectorizer',
    name: 'Raster to SVG Vectorizer',
    shortName: 'Raster to SVG Vectorizer',
    category: 'Image',
    badge: 'Paused',
    description: 'Paused until an external SVG vectorization service key is configured by the site owner.',
    enabled: false,
    requiresApiKey: true,
    apiKeyConfigured: false,
    maintenanceNotice: 'This tool is currently paused while an external SVG vectorization service key is configured.',
    iconName: 'ImageIcon',
  },
  {
    id: 'svg-optimizer',
    name: 'SVG Optimizer',
    shortName: 'SVG Optimizer',
    category: 'Design & UX',
    badge: 'Browser Tool',
    description: 'Clean up SVG files by removing extra comments, metadata, empty groups, and optional decimal rounding.',
    enabled: true,
    iconName: 'Code2',
  },
  {
    id: 'favicon-generator',
    name: 'Favicon & App Icon Generator',
    shortName: 'Favicon & App Icon Generator',
    category: 'Design & UX',
    badge: 'Icon Package',
    description: 'Generate 16x16, 32x32, Apple Touch, and Android Chrome icons with site.webmanifest and HTML tags.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'open-graph-preview-designer',
    name: 'Open Graph Preview Designer',
    shortName: 'Open Graph Preview Designer',
    category: 'Design & UX',
    badge: 'Link Preview',
    description: 'Preview how links appear on search, Facebook, X, LinkedIn, Discord, and WhatsApp, and export a 1200x630 card.',
    enabled: true,
    iconName: 'Share2',
  },
  {
    id: 'color-contrast-checker',
    name: 'Color Contrast Checker',
    shortName: 'Color Contrast Checker',
    category: 'Design & UX',
    badge: 'WCAG 2.1 Check',
    description: 'Check text and background color pairs against WCAG 2.1 AA and AAA contrast thresholds.',
    enabled: true,
    iconName: 'Palette',
  },

  // 4. Branding & Sharing (3)
  {
    id: 'business-name-generator',
    name: 'Business Name Generator',
    shortName: 'Business Name Generator',
    category: 'Branding & Identity',
    badge: 'Name Ideas',
    description: 'Brainstorm brand name ideas from your keywords using browser-based word patterns. Check trademarks yourself.',
    enabled: true,
    iconName: 'Sparkles',
  },
  {
    id: 'qr-generator',
    name: 'QR Code Studio',
    shortName: 'QR Code Studio',
    category: 'Branding & Identity',
    badge: 'PNG & SVG',
    description: 'Create custom QR codes for links, Wi-Fi, contacts, SMS, phone, email, calendar, and text with logo support.',
    enabled: true,
    iconName: 'QrCode',
  },
  {
    id: 'whatsapp-link-generator',
    name: 'WhatsApp Link & QR Generator',
    shortName: 'WhatsApp Link & QR Generator',
    category: 'Branding & Identity',
    badge: 'wa.me Links',
    description: 'Build standard wa.me click-to-chat links with pre-filled messages, QR codes, and copyable button HTML.',
    enabled: true,
    iconName: 'Sparkles',
  },

  // 5. Documents & PDF (3)
  {
    id: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF Tools',
    category: 'Document',
    badge: 'Browser Tool',
    description: 'Merge multiple PDFs, split by page range, rotate, reorder, and extract selected pages in your browser.',
    enabled: true,
    iconName: 'Layers',
  },
  {
    id: 'pdf-tool',
    name: 'PDF Reducer & Signature Stamp',
    shortName: 'PDF Reducer & Signature Stamp',
    category: 'Document',
    badge: 'Browser Tool',
    description: 'Try reducing PDF file size safely (keeps original if larger) and place a visual signature stamp on pages.',
    enabled: true,
    iconName: 'FileText',
  },
  {
    id: 'pdf-to-word-converter',
    name: 'PDF to Word Converter',
    shortName: 'PDF to Word Converter',
    category: 'Document',
    badge: 'DOCX Export',
    description: 'Extract selectable text from text-based PDFs into an editable Word (.docx) file. No OCR for scans.',
    enabled: true,
    iconName: 'FileCheck',
  },

  // 6. Development & QA (2)
  {
    id: 'json-formatter-validator',
    name: 'JSON Formatter & Validator',
    shortName: 'JSON Formatter & Validator',
    category: 'Development & QA',
    badge: 'Browser Tool',
    description: 'Format, minify, inspect, and check JSON syntax with clear error locations and duplicate-key warnings.',
    enabled: true,
    iconName: 'Code2',
  },
  {
    id: 'website-launch-readiness',
    name: 'Website Launch Readiness Checklist',
    shortName: 'Website Launch Readiness Checklist',
    category: 'Development & QA',
    badge: 'Pre-Launch QA',
    description: 'Work through a practical pre-launch checklist and optionally fetch a public page to auto-check key basics.',
    enabled: true,
    iconName: 'CheckSquare',
  },

  // 7. Text & Security (2)
  {
    id: 'word-counter',
    name: 'Word Counter & Text Analyzer',
    shortName: 'Word Counter & Text Analyzer',
    category: 'Productivity',
    badge: 'Real-Time Stats',
    description: 'Count words, characters, sentences, paragraphs, reading time, and frequent keywords in real time.',
    enabled: true,
    iconName: 'FileText',
  },
  {
    id: 'password-generator',
    name: 'Password Generator',
    shortName: 'Password Generator',
    category: 'Productivity',
    badge: 'Browser Random',
    description: 'Create strong random passwords and memorable multi-word passphrases using browser randomness.',
    enabled: true,
    iconName: 'KeyRound',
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
