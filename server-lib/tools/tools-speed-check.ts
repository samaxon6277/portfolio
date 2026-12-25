// Helper module (outside /api): /api/tools/speed-check
// Returns the exact SpeedCheckReport contract expected by WebsiteSpeedChecker.tsx

function isPrivateOrLocalIp(hostname: string): boolean {
  if (!hostname) return true;
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1' || lower === '::1' || lower === '0.0.0.0') return true;
  if (lower.endsWith('.local') || lower.endsWith('.internal')) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(lower)) return true;
  return false;
}

function getGradeAndVerdict(score: number): { grade: string; verdict: string } {
  if (score >= 90) return { grade: 'A+', verdict: 'Lightning Fast' };
  if (score >= 82) return { grade: 'A', verdict: 'Fast & Healthy' };
  if (score >= 70) return { grade: 'B', verdict: 'Good — Room to Tune' };
  if (score >= 58) return { grade: 'C', verdict: 'Moderate Bottlenecks' };
  if (score >= 45) return { grade: 'D', verdict: 'Needs Speed Tuning' };
  return { grade: 'F', verdict: 'Slow — High Drop-Off Risk' };
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    let rawUrl = '';
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      rawUrl = body.url;
    } else {
      rawUrl = req.query?.url;
    }

    if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
      return res.status(400).json({ success: false, error: 'Please enter a website URL to test.' });
    }

    let targetUrl = rawUrl.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return res.status(400).json({ success: false, error: 'Please enter a valid website address, like example.com.' });
    }

    if (isPrivateOrLocalIp(parsedUrl.hostname)) {
      return res.status(400).json({ success: false, error: 'We can only test public website addresses.' });
    }

    const browserHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'no-cache',
    };

    const startTimestamp = Date.now();
    let response: Response | null = null;
    let html = '';
    let fetchError = '';
    let ttfbMs = 0;

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 9000);

    try {
      response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: browserHeaders,
        redirect: 'follow',
      });
      ttfbMs = Math.max(25, Date.now() - startTimestamp);
      html = await response.text();
      clearTimeout(timerId);
    } catch (e: any) {
      clearTimeout(timerId);
      fetchError = e?.name === 'AbortError'
        ? 'The website took too long to respond.'
        : 'We could not connect to that website right now.';
    }

    const totalLoadMs = Math.max(ttfbMs + 10, Date.now() - startTimestamp);

    if (fetchError || !response) {
      return res.status(502).json({
        success: false,
        reachable: false,
        error: `${fetchError} Please double-check the URL and try again.`,
      });
    }

    const contentDownloadMs = Math.max(5, totalLoadMs - ttfbMs);
    const headers = response.headers;
    const compression = (headers.get('content-encoding') || 'none').toLowerCase();
    const cacheControl = headers.get('cache-control') || 'not set';
    const server = headers.get('server') || 'hidden';

    const rawByteLength = Buffer.byteLength(html, 'utf8');
    const htmlSizeKb = Math.round((rawByteLength / 1024) * 10) / 10;

    const scriptMatches = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>|<script\b[^>]*\/>/gi) || [];
    const totalScripts = scriptMatches.length;
    const externalScripts = scriptMatches.filter((s) => /\bsrc=/i.test(s)).length;
    const inlineScripts = Math.max(0, totalScripts - externalScripts);
    const asyncOrDeferScripts = scriptMatches.filter((s) => /\b(defer|async|type=["']module["'])\b/i.test(s)).length;

    const headBlock = (html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || '';
    const headScripts = headBlock.match(/<script\b[^>]*>([\s\S]*?)<\/script>|<script\b[^>]*\/>/gi) || [];
    const renderBlockingScripts = headScripts.filter((s) => {
      const hasSrc = /\bsrc=/i.test(s);
      const isDeferred = /\b(defer|async|type=["']module["'])\b/i.test(s);
      return hasSrc && !isDeferred;
    }).length;

    const stylesheetMatches = html.match(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi) || [];
    const totalStylesheets = stylesheetMatches.length;
    const inlineStyleBlocks = (html.match(/<style\b[^>]*>/gi) || []).length;

    const imgMatches = html.match(/<img\b[^>]*>/gi) || [];
    const totalImages = imgMatches.length;
    const lazyImages = imgMatches.filter((img) => /loading=["']lazy["']/i.test(img)).length;
    const nextGenImages = imgMatches.filter((img) => /\.(webp|avif|svg)(\?|["'\s>])/i.test(img)).length;
    const imagesMissingDimensions = imgMatches.filter(
      (img) => !(/\bwidth=/i.test(img) && /\bheight=/i.test(img))
    ).length;

    const totalFonts = (html.match(/rel=["']preload["'][^>]+as=["']font["']|fonts\.googleapis\.com/gi) || []).length;
    const preconnectCount = (html.match(/rel=["']preconnect["']/gi) || []).length;
    const preloadCount = (html.match(/rel=["']preload["']/gi) || []).length;
    const iframesCount = (html.match(/<iframe\b/gi) || []).length;
    const domElementsCount = (html.match(/<[a-z][a-z0-9]*\b/gi) || []).length;
    const totalRequestsEstimate = 1 + externalScripts + totalStylesheets + totalImages + totalFonts + iframesCount;

    const estimatedFcpMs = Math.round(ttfbMs + renderBlockingScripts * 160 + totalStylesheets * 70 + 120);
    const estimatedLcpMs = Math.round(estimatedFcpMs + Math.min(1800, htmlSizeKb * 5.5) + (totalImages > 0 ? 220 : 80));
    const estimatedDomInteractiveMs = Math.round(ttfbMs + contentDownloadMs + renderBlockingScripts * 120 + Math.min(900, domElementsCount * 0.4));

    let perfScore = 100;
    if (ttfbMs > 1000) perfScore -= 24;
    else if (ttfbMs > 500) perfScore -= 12;
    else if (ttfbMs > 300) perfScore -= 5;

    if (estimatedLcpMs > 3000) perfScore -= 22;
    else if (estimatedLcpMs > 2000) perfScore -= 12;
    else if (estimatedLcpMs > 1200) perfScore -= 5;

    if (renderBlockingScripts > 3) perfScore -= 16;
    else if (renderBlockingScripts > 0) perfScore -= 8;

    if (compression === 'none') perfScore -= 12;
    if (imagesMissingDimensions > 3) perfScore -= 8;
    if (domElementsCount > 1500) perfScore -= 8;
    if (htmlSizeKb > 150) perfScore -= 8;

    perfScore = Math.max(20, Math.min(100, perfScore));
    const { grade, verdict } = getGradeAndVerdict(perfScore);

    const recommendations: Array<{
      severity: 'high' | 'medium' | 'passed';
      title: string;
      impact: string;
      description: string;
      fix: string;
    }> = [];

    if (ttfbMs <= 400) {
      recommendations.push({
        severity: 'passed',
        title: `Fast Server Response (${ttfbMs} ms)`,
        impact: 'Healthy',
        description: 'Your server started sending the page quickly, helping visitors see content right away.',
        fix: 'Keep edge caching and CDN routing enabled to stay under 400 ms.',
      });
    } else {
      recommendations.push({
        severity: ttfbMs > 800 ? 'high' : 'medium',
        title: `Slow Server Response (${ttfbMs} ms TTFB)`,
        impact: `Save ~${Math.round(ttfbMs * 0.55)} ms`,
        description: 'Visitors wait longer before the browser even starts drawing your page.',
        fix: 'Serve HTML from a global edge CDN cache and trim slow server-side database queries.',
      });
    }

    if (compression === 'none') {
      recommendations.push({
        severity: 'high',
        title: 'Enable Brotli or Gzip Compression',
        impact: `Save ~${Math.round(htmlSizeKb * 0.65)} KB`,
        description: 'This HTML page arrived uncompressed, making mobile downloads heavier than needed.',
        fix: 'Turn on Brotli (or Gzip) compression on your hosting provider or CDN.',
      });
    } else {
      recommendations.push({
        severity: 'passed',
        title: `Compression Enabled (${compression})`,
        impact: 'Healthy',
        description: 'The server compresses HTML responses to speed up downloads on mobile networks.',
        fix: 'No change needed — Brotli/Gzip is working.',
      });
    }

    if (renderBlockingScripts > 0) {
      recommendations.push({
        severity: renderBlockingScripts > 2 ? 'high' : 'medium',
        title: `Defer ${renderBlockingScripts} Render-Blocking Script${renderBlockingScripts === 1 ? '' : 's'}`,
        impact: `Save ~${renderBlockingScripts * 150} ms`,
        description: 'Scripts loaded synchronously inside <head> pause the page from rendering.',
        fix: 'Add the "defer" or "async" attribute to non-critical scripts, or use type="module".',
      });
    } else {
      recommendations.push({
        severity: 'passed',
        title: 'No Render-Blocking Scripts in <head>',
        impact: 'Healthy',
        description: 'Scripts do not pause initial HTML painting.',
        fix: 'Keep using deferred or module scripts for fast startup.',
      });
    }

    if (imagesMissingDimensions > 0) {
      recommendations.push({
        severity: 'medium',
        title: `Add Width & Height to ${imagesMissingDimensions} Image${imagesMissingDimensions === 1 ? '' : 's'}`,
        impact: 'Better Stability',
        description: 'Missing image dimensions can cause text and buttons to jump while images load.',
        fix: 'Set explicit width/height attributes or CSS aspect-ratio classes on every <img>.',
      });
    }

    if (totalImages > 0 && nextGenImages < totalImages) {
      recommendations.push({
        severity: 'medium',
        title: 'Convert Remaining Images to WebP or AVIF',
        impact: 'Smaller Payload',
        description: `${totalImages - nextGenImages} of ${totalImages} images use older formats that load slower on mobile.`,
        fix: 'Export hero and card images as optimized WebP or AVIF files.',
      });
    }

    if (domElementsCount > 1500) {
      recommendations.push({
        severity: 'medium',
        title: `Large Page Structure (${domElementsCount} Elements)`,
        impact: 'Smoother Scrolling',
        description: 'Very large DOM trees take longer for phones to lay out and scroll smoothly.',
        fix: 'Simplify nested wrapper divs and lazy-render off-screen sections.',
      });
    }

    return res.status(200).json({
      success: true,
      reachable: true,
      url: targetUrl,
      finalUrl: response.url || targetUrl,
      hostname: parsedUrl.hostname,
      statusCode: response.status,
      timestamp: new Date().toISOString(),
      performanceScore: perfScore,
      grade,
      verdict,
      timings: {
        ttfbMs,
        contentDownloadMs,
        totalLoadMs,
        estimatedFcpMs,
        estimatedLcpMs,
        estimatedDomInteractiveMs,
      },
      payload: {
        htmlSizeKb,
        compression,
        cacheControl,
        server,
        totalRequestsEstimate,
        domElementsCount,
      },
      resources: {
        totalScripts,
        externalScripts,
        inlineScripts,
        renderBlockingScripts,
        asyncOrDeferScripts,
        totalStylesheets,
        inlineStyleBlocks,
        totalImages,
        lazyImages,
        nextGenImages,
        imagesMissingDimensions,
        totalFonts,
        preconnectCount,
        preloadCount,
        iframesCount,
      },
      recommendations,
    });
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Something went wrong while testing this website. Please try again in a moment.',
    });
  }
}
