// Consolidated Vercel Serverless Function: /api/tools
// Dispatches to helper modules in server-lib/tools/ (outside /api so Vercel counts only 1 function):
// - /api/tools-generate-brief          & /api/tools/generate-brief          -> toolAction=generate-brief
// - /api/tools-seo-audit               & /api/tools/seo-audit               -> toolAction=seo-audit
// - /api/tools-seo                     & /api/tools/seo                     -> toolAction=seo
// - /api/tools-speed-check             & /api/tools/speed-check             -> toolAction=speed-check
// - /api/tools-generate-business-names & /api/tools/generate-business-names -> toolAction=generate-business-names
import generateBriefHandler from '../server-lib/tools/tools-generate-brief.js';
import seoAuditHandler from '../server-lib/tools/tools-seo-audit.js';
import seoCatalogHandler from '../server-lib/tools/tools-seo.js';
import speedCheckHandler from '../server-lib/tools/tools-speed-check.js';
import generateBusinessNamesHandler from '../server-lib/tools/tools-generate-business-names.js';
import {
  handleManageApiKeys,
  handleProcessImageTool,
  handleToolsStatus,
} from '../server-lib/tools/tools-api-proxy.js';

function parseUrl(req: any): URL {
  try {
    return new URL(String(req?.url || '/'), 'http://localhost');
  } catch {
    return new URL('/', 'http://localhost');
  }
}

function getToolAction(req: any, url: URL): string {
  const raw = req?.query?.toolAction;
  const fromQuery = Array.isArray(raw) ? raw[0] : raw;
  if (fromQuery && String(fromQuery).trim() !== '') {
    return String(fromQuery).trim().toLowerCase();
  }
  const fromSearch = url.searchParams.get('toolAction');
  if (fromSearch && fromSearch.trim() !== '') {
    return fromSearch.trim().toLowerCase();
  }

  const pathname = url.pathname.toLowerCase();
  if (pathname.includes('api-keys')) return 'api-keys';
  if (pathname.includes('process-image')) return 'process-image';
  if (pathname.endsWith('/status') || pathname.includes('tools-status')) return 'status';
  if (pathname.includes('generate-brief')) return 'generate-brief';
  if (pathname.includes('generate-business-names')) return 'generate-business-names';
  if (pathname.includes('seo-audit')) return 'seo-audit';
  if (pathname.includes('speed-check')) return 'speed-check';
  if (pathname.includes('tools-seo') || pathname.endsWith('/seo')) return 'seo';
  return '';
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const url = parseUrl(req);
    const action = getToolAction(req, url);

    switch (action) {
      case 'generate-brief':
        return await generateBriefHandler(req, res);
      case 'generate-business-names':
        return await generateBusinessNamesHandler(req, res);
      case 'seo-audit':
        return await seoAuditHandler(req, res);
      case 'seo':
        return await seoCatalogHandler(req, res);
      case 'speed-check':
        return await speedCheckHandler(req, res);
      case 'status':
        return await handleToolsStatus(req, res);
      case 'api-keys':
        return await handleManageApiKeys(req, res);
      case 'process-image':
        return await handleProcessImageTool(req, res);
      default:
        return res.status(404).json({
          success: false,
          error: 'This tool endpoint could not be found. Please refresh and try again.',
        });
    }
  } catch {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: 'Something went wrong, please try again in a moment.',
      });
    }
  }
}
