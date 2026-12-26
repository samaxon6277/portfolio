// Helper module (outside /api): /api/tools/seo-audit
// Returns a unified payload matching WebsiteSeoAudit.tsx AND legacy consumers
// (WebsiteLaunchReadinessChecker, WebsiteAccessibilityAuditor, OpenGraphPreviewDesigner, SeoCompetitorGapAnalyzer, SeoGeoAeoResearchTool)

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

function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCharCode(code) : '';
    });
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
      return res.status(400).json({ success: false, error: 'Please enter a website URL to audit.' });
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
      return res.status(400).json({ success: false, error: 'We can only audit public website addresses.' });
    }

    const browserHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    };

    const startTime = Date.now();
    let response: Response | null = null;
    let html = '';
    let fetchError = '';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8500);

    try {
      response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: browserHeaders,
        redirect: 'follow',
      });
      html = await response.text();
      clearTimeout(timeoutId);
    } catch (e: any) {
      clearTimeout(timeoutId);
      fetchError = e?.name === 'AbortError'
        ? 'The website took too long to respond.'
        : 'We could not connect to that website right now.';
    }

    const responseTimeMs = Math.max(10, Date.now() - startTime);

    if (fetchError || !response) {
      return res.status(502).json({
        success: false,
        reachable: false,
        error: `${fetchError} Please check the URL and try again.`,
      });
    }

    // Optional quick checks for robots.txt & sitemap.xml (bounded to 1.5s)
    let hasRobotsTxt = false;
    let hasSitemapXml = false;
    await Promise.all([
      (async () => {
        const c = new AbortController();
        const t = setTimeout(() => c.abort(), 1500);
        try {
          const r = await fetch(`${parsedUrl.origin}/robots.txt`, { signal: c.signal, headers: { 'User-Agent': browserHeaders['User-Agent'] } });
          hasRobotsTxt = r.ok;
        } catch {} finally { clearTimeout(t); }
      })(),
      (async () => {
        const c = new AbortController();
        const t = setTimeout(() => c.abort(), 1500);
        try {
          const r = await fetch(`${parsedUrl.origin}/sitemap.xml`, { signal: c.signal, headers: { 'User-Agent': browserHeaders['User-Agent'] } });
          hasSitemapXml = r.ok;
        } catch {} finally { clearTimeout(t); }
      })(),
    ]);

    const headers = response.headers;
    const finalUrl = response.url || targetUrl;
    const isHttps = finalUrl.startsWith('https://');
    const statusCode = response.status;
    const hstsHeader = headers.get('strict-transport-security');
    const rawCompression = (headers.get('content-encoding') || 'none').toLowerCase();
    const compression = rawCompression === 'br' ? 'Brotli (br)' : rawCompression === 'gzip' ? 'Gzip' : rawCompression === 'deflate' ? 'Deflate' : rawCompression === 'none' ? 'Not compressed' : rawCompression;
    const cacheControl = headers.get('cache-control') || 'not set';
    const server = headers.get('server') || 'hidden';
    const xRobotsTag = headers.get('x-robots-tag') || 'none';

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim().replace(/\s+/g, ' ')) : '';

    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const metaDescription = descMatch ? decodeHtmlEntities(descMatch[1].trim()) : '';

    const metaKwMatch =
      html.match(/<meta[^>]+name=["']keywords["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']keywords["']/i);
    const metaKeywords = metaKwMatch ? decodeHtmlEntities(metaKwMatch[1].trim()) : '';

    const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
    const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';

    const robotsMatch = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
    const robotsMeta = robotsMatch ? robotsMatch[1].trim() : 'index, follow';

    const viewportMatch = html.match(/<meta[^>]+name=["']viewport["'][^>]+content=["']([^"']*)["']/i);
    const viewport = viewportMatch ? viewportMatch[1].trim() : '';

    const langMatch = html.match(/<html\b[^>]*\blang=["']?([a-zA-Z\-]+)["']?/i);
    const lang = langMatch ? langMatch[1].trim() : '';

    const charsetMatch = html.match(/<meta[^>]+charset=["']?([a-zA-Z0-9\-_]+)["']?/i);
    const charset = charsetMatch ? charsetMatch[1].trim() : 'utf-8';

    const authorMatch = html.match(/<meta[^>]+name=["']author["'][^>]+content=["']([^"']*)["']/i);
    const author = authorMatch ? decodeHtmlEntities(authorMatch[1].trim()) : '';

    const themeColorMatch = html.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']*)["']/i);
    const themeColor = themeColorMatch ? themeColorMatch[1].trim() : '';

    const hasFavicon = /<link[^>]+rel=["'](?:shortcut\s+)?icon["']/i.test(html);
    const hasAppleTouchIcon = /<link[^>]+rel=["']apple-touch-icon["']/i.test(html);
    const hreflangMatches = Array.from(html.matchAll(/<link[^>]+hreflang=["']([^"']+)["']/gi)).map((m) => m[1].trim()).filter(Boolean);
    const hreflangLanguages = Array.from(new Set(hreflangMatches));
    const hasHreflang = hreflangLanguages.length > 0;
    const robotsUrl = hasRobotsTxt ? `${parsedUrl.origin}/robots.txt` : '';
    const sitemapUrl = hasSitemapXml ? `${parsedUrl.origin}/sitemap.xml` : '';

    const getMeta = (attr: 'property' | 'name', key: string) => {
      const m =
        html.match(new RegExp(`<meta[^>]+${attr}=["']${key}["'][^>]+content=["']([^"']*)["']`, 'i')) ||
        html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${attr}=["']${key}["']`, 'i'));
      return m ? decodeHtmlEntities(m[1].trim()) : '';
    };

    const ogTitle = getMeta('property', 'og:title');
    const ogDescription = getMeta('property', 'og:description');
    const ogImage = getMeta('property', 'og:image');
    const ogType = getMeta('property', 'og:type');
    const ogUrl = getMeta('property', 'og:url');
    const ogSiteName = getMeta('property', 'og:site_name');
    const twitterCard = getMeta('name', 'twitter:card') || 'summary_large_image';
    const twitterTitle = getMeta('name', 'twitter:title');
    const twitterDescription = getMeta('name', 'twitter:description');
    const twitterImage = getMeta('name', 'twitter:image');

    const extractHeadings = (lvl: number) => {
      const re = new RegExp(`<h${lvl}[^>]*>([\\s\\S]*?)<\\/h${lvl}>`, 'gi');
      return (html.match(re) || []).map((m) => decodeHtmlEntities(m.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())).filter(Boolean);
    };
    const h1Texts = extractHeadings(1);
    const h2Texts = extractHeadings(2);
    const h3Texts = extractHeadings(3);
    const h4Count = (html.match(/<h4\b/gi) || []).length;
    const h5Count = (html.match(/<h5\b/gi) || []).length;
    const h6Count = (html.match(/<h6\b/gi) || []).length;

    const anchorMatches = html.match(/<a\b[^>]*href=["'][^"']+["'][^>]*>/gi) || [];
    let internalLinksCount = 0;
    let externalLinksCount = 0;
    let nofollowLinksCount = 0;
    for (const a of anchorMatches) {
      if (/rel=["'][^"']*nofollow/i.test(a)) nofollowLinksCount++;
      const hrefM = a.match(/href=["']([^"']+)["']/i);
      const href = hrefM ? hrefM[1] : '';
      if (/^https?:\/\//i.test(href) && !href.includes(parsedUrl.hostname)) {
        externalLinksCount++;
      } else {
        internalLinksCount++;
      }
    }

    const imgMatches = html.match(/<img\b[^>]*>/gi) || [];
    const totalImages = imgMatches.length;
    let imagesWithoutAlt = 0;
    let imagesWithEmptyAlt = 0;
    let lazyImagesCount = 0;
    let nextGenImagesCount = 0;
    const missingAltSample: string[] = [];

    for (const img of imgMatches) {
      if (/loading=["']lazy["']/i.test(img)) lazyImagesCount++;
      if (/\.(webp|avif|svg)(\?|["'\s>])/i.test(img)) nextGenImagesCount++;
      const altMatch = img.match(/\balt=(["'])(.*?)\1/i);
      if (!altMatch) {
        imagesWithoutAlt++;
        const srcM = img.match(/\bsrc=(["'])(.*?)\1/i);
        if (srcM && missingAltSample.length < 5) missingAltSample.push(srcM[2]);
      } else if (!altMatch[2].trim()) {
        imagesWithEmptyAlt++;
      }
    }

    const ldJsonBlocks = html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
    const schemaTypesSet = new Set<string>();
    for (const block of ldJsonBlocks) {
      const types = block.match(/"@type"\s*:\s*"([^"]+)"/g) || [];
      for (const t of types) {
        const m = t.match(/"@type"\s*:\s*"([^"]+)"/);
        if (m) schemaTypesSet.add(m[1]);
      }
    }
    const schemaTypes = Array.from(schemaTypesSet);
    const hasSchemaOrg = ldJsonBlocks.length > 0;

    const stripped = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
      .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z0-9#]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const allTokens = stripped.match(/[A-Za-z0-9][A-Za-z0-9'-]*/g) || [];
    const wordCount = allTokens.length;
    const words = stripped.toLowerCase().match(/\b[a-z]{4,20}\b/g) || [];
    const paragraphCount = (html.match(/<p\b/gi) || []).length;
    const estimatedReadingTimeMin = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 200)) : 0;
    const htmlByteSize = Buffer.byteLength(html, 'utf8');
    const htmlSizeKb = Math.round((htmlByteSize / 1024) * 10) / 10;
    const textByteSize = Buffer.byteLength(stripped, 'utf8');
    const textToHtmlRatio = htmlByteSize > 0 ? Math.round((textByteSize / htmlByteSize) * 100) : 0;

    const stopWords = new Set(['about', 'after', 'again', 'also', 'because', 'before', 'being', 'between', 'both', 'could', 'every', 'first', 'from', 'have', 'here', 'into', 'just', 'more', 'most', 'other', 'over', 'same', 'should', 'some', 'such', 'than', 'that', 'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'under', 'until', 'very', 'were', 'what', 'when', 'where', 'which', 'while', 'with', 'would', 'your', 'been', 'will', 'http', 'https', 'www']);
    const counts: Record<string, number> = {};
    for (const w of words) {
      if (!stopWords.has(w)) counts[w] = (counts[w] || 0) + 1;
    }
    const sortedKw = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topKeywordsUi = sortedKw.map(([word, count]) => ({
      word,
      count,
      density: wordCount ? `${((count / wordCount) * 100).toFixed(1)}%` : '0.0%',
    }));
    const topKeywordsLegacy = sortedKw.map(([keyword, count]) => ({
      keyword,
      count,
      density: wordCount ? Math.round((count / wordCount) * 1000) / 10 : 0,
    }));

    const hasDoctype = /<!doctype\s+html/i.test(html);
    const hasViewport = Boolean(viewport);
    const hasCharset = /<meta[^>]+charset=/i.test(html);
    const hasLang = Boolean(lang);

    let onPage = 100;
    let technical = 100;
    let social = 100;
    let content = 100;
    let links = 100;
    let securityScore = 100;
    let accessibilityScore = 100;

    type SeoIssue = {
      category: 'onpage' | 'technical' | 'social' | 'content' | 'links';
      severity: 'critical' | 'warning' | 'passed';
      title: string;
      description: string;
      recommendation: string;
      fixCode?: string;
    };
    const critical: SeoIssue[] = [];
    const warning: SeoIssue[] = [];
    const passed: SeoIssue[] = [];

    if (!title) {
      onPage -= 30;
      critical.push({
        category: 'onpage',
        severity: 'critical',
        title: 'Missing <title> Tag',
        description: 'No page title was found in the HTML head.',
        recommendation: 'Add a clear 50–60 character title describing the page.',
        fixCode: `<title>${parsedUrl.hostname} | Official Website</title>`,
      });
    } else if (title.length < 30 || title.length > 60) {
      onPage -= 12;
      warning.push({
        category: 'onpage',
        severity: 'warning',
        title: `Title Length Needs Tuning (${title.length} chars)`,
        description: `Recommended title length is 30–60 characters so search results display it clearly without cutting off. Yours is currently ${title.length} characters.`,
        recommendation: title.length < 30
          ? 'Expand your title with your main topic or business name so it sits between 30 and 60 characters.'
          : 'Trim your title to 60 characters or fewer so the ending is not cut off in search results.',
      });
    } else {
      passed.push({
        category: 'onpage',
        severity: 'passed',
        title: `Well-Sized Title Tag (${title.length} chars)`,
        description: `"${title}" fits cleanly in search results.`,
        recommendation: 'Keep your main keyword near the front.',
      });
    }

    if (!metaDescription) {
      onPage -= 25;
      critical.push({
        category: 'onpage',
        severity: 'critical',
        title: 'Missing Meta Description',
        description: 'Search engines will pick random page text as the preview snippet.',
        recommendation: 'Write a clear 120–160 character summary explaining why to click.',
        fixCode: `<meta name="description" content="Clear summary of what your business offers and why visitors should click." />`,
      });
    } else if (metaDescription.length < 120 || metaDescription.length > 160) {
      const isShort = metaDescription.length < 120;
      onPage -= 10;
      warning.push({
        category: 'onpage',
        severity: 'warning',
        title: `Meta Description ${isShort ? 'Too Short' : 'Too Long'} (${metaDescription.length} chars)`,
        description: `Ideal meta description length is 120–160 characters. Yours is currently ${metaDescription.length} characters.`,
        recommendation: isShort
          ? `Add roughly ${120 - metaDescription.length}–${160 - metaDescription.length} more characters explaining the main benefit to visitors.`
          : `Trim roughly ${metaDescription.length - 160} characters so Google does not cut off the ending in search results.`,
      });
    } else {
      passed.push({
        category: 'onpage',
        severity: 'passed',
        title: `Well-Sized Meta Description (${metaDescription.length} chars)`,
        description: 'Your snippet falls inside the ideal 120–160 character range for search results.',
        recommendation: 'Keep it aligned with the main page offer.',
      });
    }

    if (h1Texts.length === 0) {
      content -= 25;
      critical.push({
        category: 'content',
        severity: 'critical',
        title: 'Missing Primary H1 Heading',
        description: 'No main <h1> heading was found to tell readers and search engines the page topic.',
        recommendation: 'Add one clear <h1> heading near the top of the page.',
      });
    } else if (h1Texts.length > 1) {
      content -= 10;
      warning.push({
        category: 'content',
        severity: 'warning',
        title: `Multiple H1 Headings (${h1Texts.length} found)`,
        description: 'Using one main <h1> makes the page hierarchy clearer for search engines.',
        recommendation: 'Keep one <h1> and switch secondary headings to <h2>.',
      });
    } else {
      passed.push({
        category: 'content',
        severity: 'passed',
        title: 'Single Focus H1 Heading',
        description: `Main heading: "${h1Texts[0].slice(0, 60)}"`,
        recommendation: 'Use H2/H3 tags below it for subsections.',
      });
    }

    if (!isHttps) {
      technical -= 35;
      securityScore -= 40;
      critical.push({
        category: 'technical',
        severity: 'critical',
        title: 'Not Using HTTPS',
        description: 'Visitors may see a "Not Secure" warning in the browser.',
        recommendation: 'Enable an SSL certificate and redirect HTTP traffic to HTTPS.',
      });
    } else {
      passed.push({
        category: 'technical',
        severity: 'passed',
        title: 'HTTPS Encryption Active',
        description: 'Connections to this page are encrypted.',
        recommendation: 'Keep automatic SSL renewals turned on.',
      });
    }

    if (!hasViewport) {
      technical -= 20;
      critical.push({
        category: 'technical',
        severity: 'critical',
        title: 'Missing Mobile Viewport Tag',
        description: 'Phones may display a zoomed-out desktop version of this site.',
        recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.',
      });
    }

    if (!canonical) {
      technical -= 12;
      warning.push({
        category: 'technical',
        severity: 'warning',
        title: 'Missing Canonical URL',
        description: 'A canonical link tells search engines which version of the URL is the primary one.',
        recommendation: 'Add a self-referencing <link rel="canonical"> tag.',
        fixCode: `<link rel="canonical" href="${finalUrl}" />`,
      });
    } else {
      passed.push({
        category: 'technical',
        severity: 'passed',
        title: 'Canonical Tag Configured',
        description: `Points to ${canonical}.`,
        recommendation: 'Ensure it matches the preferred live URL.',
      });
    }

    if (!hasSchemaOrg) {
      technical -= 12;
      warning.push({
        category: 'technical',
        severity: 'warning',
        title: 'No Structured Data (Schema.org) Found',
        description: 'Adding JSON-LD helps search engines and AI answers understand your business.',
        recommendation: 'Add Organization or WebSite JSON-LD markup.',
      });
    } else {
      passed.push({
        category: 'technical',
        severity: 'passed',
        title: 'Structured Data Detected',
        description: `Schema types found: ${schemaTypes.join(', ') || 'JSON-LD'}.`,
        recommendation: 'Keep schema details synced with visible page content.',
      });
    }

    if (!ogTitle || !ogImage) {
      social -= 28;
      warning.push({
        category: 'social',
        severity: 'warning',
        title: 'Incomplete Social Preview Tags',
        description: 'Links shared on WhatsApp, LinkedIn, or X may appear without a rich image card.',
        recommendation: 'Set og:title, og:description, and a 1200×630 og:image.',
      });
    } else {
      passed.push({
        category: 'social',
        severity: 'passed',
        title: 'Social Share Preview Ready',
        description: 'OpenGraph title and image tags are configured.',
        recommendation: 'Refresh previews after major page updates.',
      });
    }

    if (imagesWithoutAlt > 0) {
      links -= Math.min(30, imagesWithoutAlt * 6);
      accessibilityScore -= Math.min(30, imagesWithoutAlt * 6);
      warning.push({
        category: 'links',
        severity: 'warning',
        title: `${imagesWithoutAlt} Image${imagesWithoutAlt === 1 ? '' : 's'} Missing Alt Text`,
        description: 'Descriptive alt text helps screen readers and image search.',
        recommendation: 'Add clear alt descriptions to informative images.',
      });
    } else if (totalImages > 0) {
      passed.push({
        category: 'links',
        severity: 'passed',
        title: 'All Images Have Alt Text',
        description: `Checked ${totalImages} image${totalImages === 1 ? '' : 's'} on this page.`,
        recommendation: 'Keep adding concise descriptions when uploading new media.',
      });
    }

    if (!hasLang) {
      accessibilityScore -= 10;
      warning.push({
        category: 'technical',
        severity: 'warning',
        title: 'Missing Language Attribute on <html>',
        description: 'Screen readers use the lang attribute to pronounce content accurately.',
        recommendation: 'Add lang="en" (or your primary language) to the <html> tag.',
      });
    }

    if (!hstsHeader) {
      securityScore -= 12;
    }

    onPage = Math.max(20, Math.min(100, onPage));
    technical = Math.max(20, Math.min(100, technical));
    social = Math.max(20, Math.min(100, social));
    content = Math.max(20, Math.min(100, content));
    links = Math.max(20, Math.min(100, links));
    securityScore = Math.max(20, Math.min(100, securityScore));
    accessibilityScore = Math.max(20, Math.min(100, accessibilityScore));

    const overall = Math.round(
      onPage * 0.25 + technical * 0.25 + content * 0.20 + social * 0.15 + links * 0.15
    );
    const grade = overall >= 90 ? 'A+' : overall >= 80 ? 'A' : overall >= 70 ? 'B' : overall >= 60 ? 'C' : overall >= 50 ? 'D' : 'F';
    const verdict =
      overall >= 88
        ? 'Strong SEO Foundation'
        : overall >= 72
        ? 'Good — Minor Fixes Left'
        : overall >= 55
        ? 'Needs Attention'
        : 'Critical Gaps Found';

    const metaCompat = {
      title,
      metaDescription,
      canonicalUrl: canonical,
      robots: robotsMeta,
      ogTitle: ogTitle || null,
      ogDescription: ogDescription || null,
      ogImage: ogImage || null,
      ogUrl: ogUrl || null,
      twitterCard,
      twitterTitle: twitterTitle || null,
      twitterImage: twitterImage || null,
      headings: {
        h1: h1Texts,
        h2Count: h2Texts.length,
        h3Count: h3Texts.length,
        outline: [
          ...h1Texts.slice(0, 3).map((text) => ({ level: 'H1' as const, text })),
          ...h2Texts.slice(0, 8).map((text) => ({ level: 'H2' as const, text })),
          ...h3Texts.slice(0, 8).map((text) => ({ level: 'H3' as const, text })),
        ],
      },
      images: {
        total: totalImages,
        missingAlt: imagesWithoutAlt,
        missingAltSample,
      },
      content: {
        wordCount,
        readingTimeMinutes: estimatedReadingTimeMin,
        textToHtmlRatio,
      },
      technical: {
        isHttps,
        hasDoctype,
        hasViewport,
        hasCharset,
        hasLang,
        hasJsonLd: hasSchemaOrg,
      },
    };

    const payload = {
      success: true,
      reachable: true,
      url: targetUrl,
      finalUrl,
      hostname: parsedUrl.hostname,
      statusCode,
      responseTimeMs,
      htmlSizeKb,
      timestamp: new Date().toISOString(),
      analyzedAt: new Date().toISOString(),
      grade,
      verdict,
      scores: {
        overall,
        onPage,
        technical,
        social,
        content,
        links,
        security: securityScore,
        accessibility: accessibilityScore,
      },
      serpPreview: {
        title: title || parsedUrl.hostname,
        description: metaDescription || `Explore ${parsedUrl.hostname} online.`,
        displayUrl: finalUrl,
        faviconUrl: `${parsedUrl.origin}/favicon.ico`,
      },
      metadata: {
        title,
        titleLength: title.length,
        metaDescription,
        metaDescriptionLength: metaDescription.length,
        metaKeywords,
        canonical,
        robotsMeta,
        viewport,
        lang,
        charset,
        author,
        themeColor,
        hasFavicon,
        hasAppleTouchIcon,
      },
      headings: {
        h1Count: h1Texts.length,
        h2Count: h2Texts.length,
        h3Count: h3Texts.length,
        h4Count,
        h5Count,
        h6Count,
        h1Texts,
        h2Texts,
        h3Texts,
      },
      contentMetrics: {
        wordCount,
        paragraphCount,
        estimatedReadingTimeMin,
        textToHtmlRatio,
        topKeywords: topKeywordsUi,
      },
      linksAndMedia: {
        internalLinksCount,
        externalLinksCount,
        nofollowLinksCount,
        totalImages,
        imagesWithoutAlt,
        imagesWithEmptyAlt,
        lazyImagesCount,
        nextGenImagesCount,
      },
      socialAndSchema: {
        ogTitle,
        ogDescription,
        ogImage,
        ogType,
        ogUrl,
        ogSiteName,
        twitterCard,
        twitterTitle,
        twitterDescription,
        twitterImage,
        hasSchemaOrg,
        schemaTypes,
      },
      technicalSignals: {
        isHttps,
        hasRobotsTxt,
        robotsUrl,
        hasSitemapXml,
        sitemapUrl,
        hasHreflang,
        hreflangLanguages,
        compression,
        cacheControl,
        server,
        xRobotsTag,
        hasHsts: Boolean(hstsHeader),
      },
      issues: {
        critical,
        warning,
        passed,
      },
      // Compatibility fields for Launch Readiness, Accessibility Auditor, OG Preview, Competitor Gap & GEO tools
      meta: metaCompat,
      data: { meta: metaCompat },
      keywords: {
        top: topKeywordsLegacy,
        missingCommercial: [],
      },
    };

    return res.status(200).json(payload);
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Something went wrong while running the SEO audit. Please try again in a moment.',
    });
  }
}
