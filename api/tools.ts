// Consolidated Vercel Serverless Function: /api/tools
// Dispatches to helper modules in server-lib/tools/ (outside /api so Vercel counts only 1 function):
// - /api/tools-generate-brief & /api/tools/generate-brief -> toolAction=generate-brief
// - /api/tools-seo-audit      & /api/tools/seo-audit      -> toolAction=seo-audit
// - /api/tools-seo            & /api/tools/seo            -> toolAction=seo
// - /api/tools-speed-check    & /api/tools/speed-check    -> toolAction=speed-check
import generateBriefHandler from '../server-lib/tools/tools-generate-brief';
import seoAuditHandler from '../server-lib/tools/tools-seo-audit';
import seoCatalogHandler from '../server-lib/tools/tools-seo';
import speedCheckHandler from '../server-lib/tools/tools-speed-check';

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
  if (pathname.includes('generate-brief')) return 'generate-brief';
  if (pathname.includes('seo-audit')) return 'seo-audit';
  if (pathname.includes('speed-check')) return 'speed-check';
  if (pathname.includes('tools-seo') || pathname.endsWith('/seo')) return 'seo';
  return '';
}

export default async function handler(req: any, res: any) {
  const url = parseUrl(req);
  const action = getToolAction(req, url);

  switch (action) {
    case 'generate-brief':
      return generateBriefHandler(req, res);
    case 'seo-audit':
      return seoAuditHandler(req, res);
    case 'seo':
      return seoCatalogHandler(req, res);
    case 'speed-check':
      return speedCheckHandler(req, res);
    default:
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      if (req.method === 'OPTIONS') return res.status(204).end();
      return res.status(404).json({
        success: false,
        error: `Unknown tool action: ${action || 'none'}`,
      });
  }
}
