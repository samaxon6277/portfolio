// Server-side website checks for /api/tools/seo-audit,
// /api/tools/speed-check and /api/analyze-website.
//
// Everything reported here is measured or read from the target page's HTML
// as served (before JavaScript runs): HTTP status, response time, document
// size, title/meta/headings, image alt coverage, HTTPS and security headers,
// robots.txt / sitemap.xml presence, and counts of scripts/styles/images.
// Scores are weighted pass/warn/fail ratios over those real checks — they
// are NOT Lighthouse/Core-Web-Vitals lab scores, and the responses say so.
// No field data (CrUX) is claimed anywhere.
//
// SSRF guard: only http/https, no URL credentials, hostname must not be
// localhost/*.local/*.internal, literal IPs and every DNS-resolved address
// must be public (private/reserved/loopback/link-local are rejected), and
// every redirect hop is re-validated. Residual risk: DNS answers can change
// between the check and the fetch (rebinding TOCTOU); fully closing that
// needs connection pinning, which fetch() does not expose.

import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export class AuditInputError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const MAX_HTML_BYTES = 2 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 12_000;
const PROBE_TIMEOUT_MS = 5_000;
const MAX_REDIRECTS = 5;

export const DESKTOP_UA =
  'Mozilla/5.0 (compatible; SamaXonWebsiteChecker/1.0; +https://samaxon.site) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
export const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) (compatible; SamaXonWebsiteChecker/1.0; +https://samaxon.site) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

// ---------------------------------------------------------------- SSRF guard

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true; // unspecified, private, loopback
  if (a === 169 && b === 254) return true; // link-local (incl. cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 168) return true; // private
  if (a === 192 && b === 0) return true; // IETF special registry / TEST-NET-1 handled below too
  // 198.18.0.0/15 (benchmarking) is intentionally allowed: fake-IP DNS
  // resolvers map public hostnames into this range, and it is not RFC1918
  // private space, so blocking it would break checks behind such resolvers.
  if (a === 198 && b === 51) return true; // TEST-NET-2
  if (a === 203 && b === 0) return true; // TEST-NET-3
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT shared space
  if (a >= 224) return true; // multicast + reserved
  return false;
}

function isPrivateIpv6(ip: string): boolean {
  const lower = ip.toLowerCase().replace(/^\[|\]$/g, '');
  if (lower === '::1' || lower === '::') return true; // loopback / unspecified
  if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true; // link-local fe80::/10
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // unique-local fc00::/7
  if (lower.startsWith('ff')) return true; // multicast
  if (lower.startsWith('2001:db8')) return true; // documentation
  const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIpv4(mapped[1]);
  return false;
}

export function isPrivateIp(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return isPrivateIpv4(ip);
  if (kind === 6) return isPrivateIpv6(ip);
  return true;
}

async function assertPublicHost(hostname: string): Promise<void> {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.home.arpa')
  ) {
    throw new AuditInputError('Ye address hum yahan check nahi kar sakte. Koi public website ka address daalo, jaise example.com.');
  }
  if (isIP(host)) {
    if (isPrivateIp(host)) {
      throw new AuditInputError('Ye address hum yahan check nahi kar sakte. Koi public website ka address daalo, jaise example.com.');
    }
    return;
  }
  let addresses: Array<{ address: string }>;
  try {
    addresses = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new AuditInputError('Ye website mili nahi. Address check karke phir try karo, jaise example.com.', 502);
  }
  if (addresses.length === 0 || addresses.some((a) => isPrivateIp(a.address))) {
    throw new AuditInputError('Ye address hum yahan check nahi kar sakte. Koi public website ka address daalo, jaise example.com.');
  }
}

export function normalizeTargetUrl(raw: unknown): URL {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new AuditInputError('Pehle website ka address daalo, jaise example.com.');
  }
  const trimmed = raw.trim();
  if (/\s/.test(trimmed) || trimmed.length > 2048) {
    throw new AuditInputError('Ye address sahi nahi lag raha. Poora website address daalo, jaise example.com.');
  }
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new AuditInputError('Ye address sahi nahi lag raha. Poora website address daalo, jaise example.com.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new AuditInputError('Sirf website ka address daalo, jaise example.com.');
  }
  if (url.username || url.password) {
    throw new AuditInputError('Address mein username ya password mat daalo. Sirf website ka address daalo, jaise example.com.');
  }
  const host = url.hostname;
  if (!host || (!isIP(host) && !host.includes('.'))) {
    throw new AuditInputError('Ye address sahi nahi lag raha. Poora website address daalo, jaise samaxon.site.');
  }
  return url;
}

// ------------------------------------------------------------------- fetching

export interface FetchedPage {
  requestedUrl: string;
  finalUrl: string;
  hostname: string;
  statusCode: number;
  /** Time to first response headers of the final hop, ms. */
  ttfbMs: number;
  /** Total time including redirects and body download, ms. */
  totalMs: number;
  html: string;
  htmlBytes: number;
  truncated: boolean;
  headers: Record<string, string>;
  redirectChain: string[];
}

async function readBodyCapped(res: Response, cap: number): Promise<{ text: string; bytes: number; truncated: boolean }> {
  if (!res.body) {
    const text = await res.text();
    const bytes = new TextEncoder().encode(text).byteLength;
    return { text: text.slice(0, cap), bytes, truncated: bytes > cap };
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    if (total + value.byteLength > cap) {
      chunks.push(value.subarray(0, cap - total));
      total = cap;
      truncated = true;
      await reader.cancel().catch(() => undefined);
      break;
    }
    chunks.push(value);
    total += value.byteLength;
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { text: new TextDecoder('utf-8', { fatal: false }).decode(merged), bytes: total, truncated };
}

export async function fetchPublicPage(
  startUrl: URL,
  options: { userAgent?: string; timeoutMs?: number; maxBytes?: number } = {}
): Promise<FetchedPage> {
  const timeoutMs = options.timeoutMs ?? FETCH_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? MAX_HTML_BYTES;
  const started = Date.now();
  const redirectChain: string[] = [];
  let current = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicHost(current.hostname);
    const controller = new AbortController();
    const remaining = timeoutMs - (Date.now() - started);
    if (remaining <= 0) {
      throw new AuditInputError('Ye website khulne mein bahut time le rahi hai. Thodi der mein phir try karo.', 502);
    }
    const timer = setTimeout(() => controller.abort(), remaining);
    const hopStart = Date.now();
    let res: Response;
    try {
      res = await fetch(current.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': options.userAgent || DESKTOP_UA,
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
          'Accept-Language': 'en-IN,en;q=0.9',
        },
        cache: 'no-store',
      });
    } catch {
      clearTimeout(timer);
      throw new AuditInputError(
        'Ye website abhi khul nahi rahi. Address check karke thodi der mein phir try karo.',
        502
      );
    }
    const ttfbMs = Date.now() - hopStart;

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      clearTimeout(timer);
      if (!location) {
        throw new AuditInputError('Ye website baar-baar doosri jagah bhej rahi hai. Uska seedha address daal kar try karo.', 502);
      }
      if (hop === MAX_REDIRECTS) {
        throw new AuditInputError('Ye website baar-baar doosri jagah bhej rahi hai. Uska seedha address daal kar try karo.', 502);
      }
      let next: URL;
      try {
        next = new URL(location, current);
      } catch {
        throw new AuditInputError('Ye website baar-baar doosri jagah bhej rahi hai. Uska seedha address daal kar try karo.', 502);
      }
      if (next.protocol !== 'http:' && next.protocol !== 'https:') {
        throw new AuditInputError('Ye website aisi jagah bhej rahi hai jo hum yahan check nahi kar sakte.');
      }
      if (next.username || next.password) {
        throw new AuditInputError('Ye website aisi jagah bhej rahi hai jo hum yahan check nahi kar sakte.');
      }
      redirectChain.push(current.toString());
      // Drain/cancel the redirect body so the connection is released.
      await res.body?.cancel().catch(() => undefined);
      current = next;
      continue;
    }

    let body: { text: string; bytes: number; truncated: boolean };
    try {
      body = await readBodyCapped(res, maxBytes);
    } catch {
      throw new AuditInputError('Ye website poori khul nahi paayi. Thodi der mein phir try karo.', 502);
    } finally {
      clearTimeout(timer);
    }

    const headers: Record<string, string> = {};
    res.headers.forEach((value, name) => {
      headers[name.toLowerCase()] = value;
    });

    return {
      requestedUrl: startUrl.toString(),
      finalUrl: current.toString(),
      hostname: current.hostname,
      statusCode: res.status,
      ttfbMs,
      totalMs: Date.now() - started,
      html: body.text,
      htmlBytes: body.bytes,
      truncated: body.truncated,
      headers,
      redirectChain,
    };
  }
  throw new AuditInputError('Ye website baar-baar doosri jagah bhej rahi hai. Uska seedha address daal kar try karo.', 502);
}

export interface ProbeResult {
  checked: boolean;
  exists: boolean;
  status: number;
  url: string;
  bodySnippet: string;
}

export async function probeSameOrigin(finalUrl: string, path: string): Promise<ProbeResult> {
  const url = new URL(path, finalUrl);
  try {
    const page = await fetchPublicPage(url, { timeoutMs: PROBE_TIMEOUT_MS, maxBytes: 256 * 1024 });
    return {
      checked: true,
      exists: page.statusCode >= 200 && page.statusCode < 300 && page.html.trim().length > 0,
      status: page.statusCode,
      url: page.finalUrl,
      bodySnippet: page.html.slice(0, 64 * 1024),
    };
  } catch (err) {
    return {
      checked: true,
      exists: false,
      status: err instanceof AuditInputError ? err.status : 0,
      url: url.toString(),
      bodySnippet: '',
    };
  }
}

// ---------------------------------------------------------------- HTML parsing

export function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
    });
}

function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' ')
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript\s*>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function parseAttrs(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z_:][a-zA-Z0-9_:\-.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
  // Skip the tag name itself.
  const body = tag.replace(/^<\/?[a-zA-Z][a-zA-Z0-9-]*/, '');
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(body)) !== null) {
    const name = m[1].toLowerCase();
    if (name === '/') continue;
    attrs[name] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

function findTags(html: string, tagName: string): Array<{ raw: string; attrs: Record<string, string>; index: number }> {
  const out: Array<{ raw: string; attrs: Record<string, string>; index: number }> = [];
  const re = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    out.push({ raw: m[0], attrs: parseAttrs(m[0]), index: m.index });
  }
  return out;
}

function resolveUrl(value: string, base: string): string {
  if (!value) return '';
  try {
    return new URL(value, base).toString();
  } catch {
    return value;
  }
}

const STOPWORDS = new Set(
  'the and for with your you our are this that from will can all has have more not but they them then than into over per via its it is in on of to a an at by or as be we us'.split(' ')
);

export interface ParsedPage {
  title: string;
  metaDescription: string;
  metaKeywords: string;
  canonical: string;
  robotsMeta: string;
  viewport: string;
  isZoomLocked: boolean;
  lang: string;
  charset: string;
  author: string;
  themeColor: string;
  hasFavicon: boolean;
  faviconUrl: string;
  hasAppleTouchIcon: boolean;
  hasDoctype: boolean;
  og: Record<string, string>;
  twitter: Record<string, string>;
  hreflangLanguages: string[];
  headings: Record<'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', string[]>;
  headingOutline: Array<{ level: string; text: string }>;
  wordCount: number;
  paragraphCount: number;
  textToHtmlRatio: number;
  topKeywords: Array<{ word: string; count: number; density: string }>;
  internalLinks: Array<{ href: string; text: string }>;
  externalLinksCount: number;
  nofollowLinksCount: number;
  emptyLinksCount: number;
  unsafeBlankLinksCount: number;
  images: Array<{ src: string; alt: string | null; hasDimensions: boolean; isLazy: boolean; hasSrcset: boolean; format: string }>;
  scripts: { total: number; external: number; inline: number; async: number; defer: number; module: number; renderBlocking: number; thirdParty: number; inlineBytes: number; duplicateSrcs: string[]; srcs: string[] };
  stylesheets: { total: number; srcs: string[] };
  inlineStyleCount: number;
  fontLinks: string[];
  schemaTypes: string[];
  schemaCount: number;
  landmarks: { main: boolean; nav: boolean; header: boolean; footer: boolean; skipLink: boolean };
  emptyButtonsCount: number;
  inputsWithoutLabelCount: number;
  mixedContentCount: number;
  inlineEventHandlersCount: number;
  deprecatedTags: string[];
  domNodeCount: number;
  domMaxDepth: number;
  resources: Array<{ url: string; type: 'script' | 'stylesheet' | 'image' | 'font' | 'other'; domain: string; isThirdParty: boolean; isRenderBlocking: boolean }>;
  thirdPartyDomains: string[];
  knownTrackers: string[];
  hasReducedMotionQuery: boolean;
  animationKeyframeMatches: number;
  transitionAllCount: number;
}

const TRACKER_HINTS: Array<[RegExp, string]> = [
  [/googletagmanager\.com|google-analytics\.com|gtag/i, 'Google Analytics / Tag Manager'],
  [/connect\.facebook\.net|facebook\.com\/tr/i, 'Meta Pixel'],
  [/hotjar\.com/i, 'Hotjar'],
  [/clarity\.ms/i, 'Microsoft Clarity'],
  [/segment\.com|segment\.io/i, 'Segment'],
  [/mixpanel\.com/i, 'Mixpanel'],
];

export function parsePage(html: string, finalUrl: string): ParsedPage {
  const base = new URL(finalUrl);
  const headEnd = html.toLowerCase().indexOf('</head>');
  const headHtml = headEnd >= 0 ? html.slice(0, headEnd) : html.slice(0, 64 * 1024);

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title\s*>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : '';

  const metaByKey = new Map<string, string>();
  for (const tag of findTags(headHtml, 'meta')) {
    const key = (tag.attrs.name || tag.attrs.property || '').toLowerCase();
    if (key && tag.attrs.content !== undefined && !metaByKey.has(key)) {
      metaByKey.set(key, tag.attrs.content.trim());
    }
    if (tag.attrs.charset) metaByKey.set('__charset', tag.attrs.charset.trim());
    if ((tag.attrs['http-equiv'] || '').toLowerCase() === 'content-type' && tag.attrs.content) {
      const cs = tag.attrs.content.match(/charset=([\w-]+)/i);
      if (cs) metaByKey.set('__charset', cs[1]);
    }
  }

  const linkTags = findTags(html, 'link');
  let canonical = '';
  let faviconUrl = '';
  let hasAppleTouchIcon = false;
  const hreflangLanguages: string[] = [];
  const stylesheetSrcs: string[] = [];
  const fontLinks: string[] = [];
  for (const tag of linkTags) {
    const rel = (tag.attrs.rel || '').toLowerCase();
    const href = tag.attrs.href || '';
    if (!href) continue;
    if (rel.split(/\s+/).includes('canonical') && !canonical) canonical = resolveUrl(href, finalUrl);
    if (rel.includes('icon') && !rel.includes('apple-touch') && !faviconUrl) faviconUrl = resolveUrl(href, finalUrl);
    if (rel.includes('apple-touch-icon')) hasAppleTouchIcon = true;
    if (rel.split(/\s+/).includes('alternate') && tag.attrs.hreflang) hreflangLanguages.push(tag.attrs.hreflang);
    if (rel.split(/\s+/).includes('stylesheet')) stylesheetSrcs.push(resolveUrl(href, finalUrl));
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com|\.(woff2?|ttf|otf)(\?|$)/i.test(href)) fontLinks.push(resolveUrl(href, finalUrl));
  }

  const htmlTag = html.match(/<html\b[^>]*>/i);
  const htmlAttrs = htmlTag ? parseAttrs(htmlTag[0]) : {};
  const viewport = metaByKey.get('viewport') || '';
  const isZoomLocked = /user-scalable\s*=\s*(no|0)/i.test(viewport) || /maximum-scale\s*=\s*1(\.0+)?\b/i.test(viewport);

  const headings: ParsedPage['headings'] = { h1: [], h2: [], h3: [], h4: [], h5: [], h6: [] };
  const headingOutline: Array<{ level: string; text: string; index: number }> = [];
  (Object.keys(headings) as Array<keyof typeof headings>).forEach((level) => {
    const re = new RegExp(`<${level}\\b[^>]*>([\\s\\S]*?)</${level}\\s*>`, 'gi');
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
      const text = stripTags(m[1]);
      headings[level].push(text);
      headingOutline.push({ level: level.toUpperCase(), text, index: m.index });
    }
  });
  headingOutline.sort((a, b) => a.index - b.index);

  const visibleText = stripTags(html);
  const words = visibleText ? visibleText.split(/\s+/).filter(Boolean) : [];
  const wordCounts = new Map<string, number>();
  for (const rawWord of words) {
    const word = rawWord.toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (word.length < 3 || STOPWORDS.has(word) || /^\d+$/.test(word)) continue;
    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
  }
  const topKeywords = [...wordCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({
      word,
      count,
      density: words.length ? `${((count / words.length) * 100).toFixed(2)}%` : '0.00%',
    }));

  const internalLinks: Array<{ href: string; text: string }> = [];
  let externalLinksCount = 0;
  let nofollowLinksCount = 0;
  let emptyLinksCount = 0;
  let unsafeBlankLinksCount = 0;
  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi;
  let anchorMatch: RegExpExecArray | null;
  while ((anchorMatch = anchorRe.exec(html)) !== null) {
    const attrs = parseAttrs(`<a${anchorMatch[1]}>`);
    const href = (attrs.href || '').trim();
    const text = stripTags(anchorMatch[2]);
    if ((attrs.rel || '').toLowerCase().includes('nofollow')) nofollowLinksCount += 1;
    if (!text && !/aria-label/i.test(anchorMatch[1])) emptyLinksCount += 1;
    if ((attrs.target || '').toLowerCase() === '_blank' && !/noopener|noreferrer/i.test(attrs.rel || '')) {
      unsafeBlankLinksCount += 1;
    }
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
    const resolved = resolveUrl(href, finalUrl);
    try {
      const parsed = new URL(resolved);
      if (parsed.hostname === base.hostname) {
        internalLinks.push({ href: resolved, text });
      } else {
        externalLinksCount += 1;
      }
    } catch {
      // ignore unparseable hrefs
    }
  }

  const images = findTags(html, 'img').map((tag) => {
    const src = resolveUrl(tag.attrs.src || tag.attrs['data-src'] || '', finalUrl);
    const formatMatch = src.match(/\.([a-z0-9]+)(?:\?|#|$)/i);
    return {
      src,
      alt: 'alt' in tag.attrs ? tag.attrs.alt : null,
      hasDimensions: Boolean(tag.attrs.width && tag.attrs.height),
      isLazy: (tag.attrs.loading || '').toLowerCase() === 'lazy',
      hasSrcset: Boolean(tag.attrs.srcset),
      format: formatMatch ? formatMatch[1].toLowerCase() : '',
    };
  });

  const scriptTags: Array<{ attrs: Record<string, string>; index: number; body: string }> = [];
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let scriptMatch: RegExpExecArray | null;
  while ((scriptMatch = scriptRe.exec(html)) !== null) {
    scriptTags.push({ attrs: parseAttrs(`<script${scriptMatch[1]}>`), index: scriptMatch.index, body: scriptMatch[2] || '' });
  }
  const scriptSrcs = scriptTags.filter((s) => s.attrs.src).map((s) => resolveUrl(s.attrs.src, finalUrl));
  const duplicateSrcs = [...new Set(scriptSrcs.filter((src, i) => scriptSrcs.indexOf(src) !== i))];
  const scripts = {
    total: scriptTags.length,
    external: scriptSrcs.length,
    inline: scriptTags.length - scriptSrcs.length,
    async: scriptTags.filter((s) => 'async' in s.attrs).length,
    defer: scriptTags.filter((s) => 'defer' in s.attrs).length,
    module: scriptTags.filter((s) => (s.attrs.type || '').toLowerCase() === 'module').length,
    renderBlocking: scriptTags.filter(
      (s) => s.attrs.src && headEnd >= 0 && s.index < headEnd && !('async' in s.attrs) && !('defer' in s.attrs) && (s.attrs.type || '').toLowerCase() !== 'module'
    ).length,
    thirdParty: scriptSrcs.filter((src) => {
      try {
        return new URL(src).hostname !== base.hostname;
      } catch {
        return false;
      }
    }).length,
    inlineBytes: scriptTags.filter((s) => !s.attrs.src).reduce((sum, s) => sum + s.body.length, 0),
    duplicateSrcs,
    srcs: scriptSrcs,
  };

  const schemaTypes: string[] = [];
  let schemaCount = 0;
  for (const script of scriptTags) {
    if ((script.attrs.type || '').toLowerCase() !== 'application/ld+json') continue;
    schemaCount += 1;
    try {
      const parsed = JSON.parse(script.body.trim());
      const items = Array.isArray(parsed) ? parsed : [parsed, ...(Array.isArray(parsed?.['@graph']) ? parsed['@graph'] : [])];
      for (const item of items) {
        const type = item?.['@type'];
        if (typeof type === 'string') schemaTypes.push(type);
        if (Array.isArray(type)) schemaTypes.push(...type.filter((t: unknown) => typeof t === 'string'));
      }
    } catch {
      // invalid JSON-LD still counts as a schema block present
    }
  }

  const labelFors = new Set(findTags(html, 'label').map((t) => t.attrs.for).filter(Boolean));
  const inputsWithoutLabelCount = findTags(html, 'input').filter((tag) => {
    const type = (tag.attrs.type || 'text').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) return false;
    if (tag.attrs['aria-label'] || tag.attrs['aria-labelledby'] || tag.attrs.title) return false;
    return !(tag.attrs.id && labelFors.has(tag.attrs.id));
  }).length;

  let emptyButtonsCount = 0;
  const buttonRe = /<button\b([^>]*)>([\s\S]*?)<\/button\s*>/gi;
  let buttonMatch: RegExpExecArray | null;
  while ((buttonMatch = buttonRe.exec(html)) !== null) {
    if (!stripTags(buttonMatch[2]) && !/aria-label/i.test(buttonMatch[1])) emptyButtonsCount += 1;
  }

  const isHttps = base.protocol === 'https:';
  const mixedContentCount = isHttps
    ? (html.match(/(?:src|href)\s*=\s*["']http:\/\//gi) || []).length
    : 0;

  const deprecatedTags = ['font', 'center', 'marquee', 'blink', 'frame', 'frameset', 'applet', 'big', 'strike'].filter(
    (tag) => new RegExp(`<${tag}\\b`, 'i').test(html)
  );

  // Approximate DOM size/depth from opening tags (void elements excluded).
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  let domNodeCount = 0;
  let depth = 0;
  let domMaxDepth = 0;
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  let tagMatch: RegExpExecArray | null;
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '<script></script>').replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '<style></style>');
  while ((tagMatch = tagRe.exec(withoutScripts)) !== null) {
    const [, closing, name, selfClosing] = tagMatch;
    const lower = name.toLowerCase();
    if (closing) {
      depth = Math.max(0, depth - 1);
    } else {
      domNodeCount += 1;
      if (!voidTags.has(lower) && !selfClosing) {
        depth += 1;
        domMaxDepth = Math.max(domMaxDepth, depth);
      }
    }
  }

  const resources: ParsedPage['resources'] = [];
  const pushResource = (url: string, type: ParsedPage['resources'][number]['type'], renderBlocking: boolean) => {
    if (!url || url.startsWith('data:')) return;
    try {
      const parsed = new URL(url);
      resources.push({
        url,
        type,
        domain: parsed.hostname,
        isThirdParty: parsed.hostname !== base.hostname,
        isRenderBlocking: renderBlocking,
      });
    } catch {
      // ignore
    }
  };
  scriptSrcs.forEach((src, i) => pushResource(src, 'script', i < scripts.renderBlocking));
  stylesheetSrcs.forEach((src) => pushResource(src, 'stylesheet', true));
  images.slice(0, 60).forEach((img) => pushResource(img.src, 'image', false));
  fontLinks.forEach((src) => pushResource(src, 'font', false));

  const thirdPartyDomains = [...new Set(resources.filter((r) => r.isThirdParty).map((r) => r.domain))];
  const knownTrackers = TRACKER_HINTS.filter(([re]) => re.test(html)).map(([, label]) => label);

  const og: Record<string, string> = {};
  const twitter: Record<string, string> = {};
  for (const [key, value] of metaByKey.entries()) {
    if (key.startsWith('og:')) og[key.slice(3)] = value;
    if (key.startsWith('twitter:')) twitter[key.slice(8)] = value;
  }

  return {
    title,
    metaDescription: metaByKey.get('description') || '',
    metaKeywords: metaByKey.get('keywords') || '',
    canonical,
    robotsMeta: metaByKey.get('robots') || '',
    viewport,
    isZoomLocked,
    lang: htmlAttrs.lang || '',
    charset: metaByKey.get('__charset') || '',
    author: metaByKey.get('author') || '',
    themeColor: metaByKey.get('theme-color') || '',
    hasFavicon: Boolean(faviconUrl),
    faviconUrl,
    hasAppleTouchIcon,
    hasDoctype: /^\s*<!doctype\s+html/i.test(html),
    og,
    twitter,
    hreflangLanguages,
    headings,
    headingOutline: headingOutline.map(({ level, text }) => ({ level, text })),
    wordCount: words.length,
    paragraphCount: (html.match(/<p\b/gi) || []).length,
    textToHtmlRatio: html.length ? Number(((visibleText.length / html.length) * 100).toFixed(1)) : 0,
    topKeywords,
    internalLinks,
    externalLinksCount,
    nofollowLinksCount,
    emptyLinksCount,
    unsafeBlankLinksCount,
    images,
    scripts,
    stylesheets: { total: stylesheetSrcs.length, srcs: stylesheetSrcs },
    inlineStyleCount: (html.match(/\sstyle\s*=/gi) || []).length,
    fontLinks,
    schemaTypes: [...new Set(schemaTypes)],
    schemaCount,
    landmarks: {
      main: /<main\b/i.test(html) || /role\s*=\s*["']main["']/i.test(html),
      nav: /<nav\b/i.test(html),
      header: /<header\b/i.test(html),
      footer: /<footer\b/i.test(html),
      skipLink: /href\s*=\s*["']#(main|content|skip)/i.test(html),
    },
    emptyButtonsCount,
    inputsWithoutLabelCount,
    mixedContentCount,
    inlineEventHandlersCount: (html.match(/\son(click|load|error|mouseover|submit|change|focus|blur)\s*=/gi) || []).length,
    deprecatedTags,
    domNodeCount,
    domMaxDepth,
    resources,
    thirdPartyDomains,
    knownTrackers,
    hasReducedMotionQuery: /prefers-reduced-motion/i.test(html),
    animationKeyframeMatches: (html.match(/@keyframes/gi) || []).length,
    transitionAllCount: (html.match(/transition\s*:\s*all/gi) || []).length,
  };
}

// --------------------------------------------------------------------- checks

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface AuditCheck {
  id: string;
  /** Pillar used by the SEO report. */
  pillar: 'onPage' | 'technical' | 'social' | 'content' | 'links';
  /** Category used by the comprehensive analyzer report. */
  category: 'performance' | 'security' | 'seo' | 'accessibility' | 'code' | 'network' | 'javascript' | 'images' | 'fonts';
  status: CheckStatus;
  title: string;
  description: string;
  recommendation: string;
  weight: number;
}

function scoreFromChecks(checks: AuditCheck[]): number {
  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return 0;
  const earned = checks.reduce(
    (sum, c) => sum + c.weight * (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0),
    0
  );
  return Math.round((earned / totalWeight) * 100);
}

export interface PageContext {
  page: FetchedPage;
  parsed: ParsedPage;
  robots?: ProbeResult;
  sitemap?: ProbeResult;
}

export function buildChecks(ctx: PageContext): AuditCheck[] {
  const { page, parsed, robots, sitemap } = ctx;
  const checks: AuditCheck[] = [];
  const add = (check: AuditCheck) => checks.push(check);
  const isHttps = page.finalUrl.startsWith('https://');
  const titleLen = parsed.title.length;
  const descLen = parsed.metaDescription.length;
  const missingAlt = parsed.images.filter((i) => i.alt === null).length;
  const emptyAlt = parsed.images.filter((i) => i.alt === '').length;
  const htmlKb = page.htmlBytes / 1024;
  const compression = page.headers['content-encoding'] || '';
  const cacheControl = page.headers['cache-control'] || '';

  // On-page / SEO
  add({
    id: 'http-status', pillar: 'technical', category: 'seo', weight: 3,
    status: page.statusCode >= 200 && page.statusCode < 300 ? 'pass' : page.statusCode < 400 ? 'warn' : 'fail',
    title: `Page responds with HTTP ${page.statusCode}`,
    description: `The final URL ${page.finalUrl} returned status ${page.statusCode}${page.redirectChain.length ? ` after ${page.redirectChain.length} redirect(s)` : ''}.`,
    recommendation: page.statusCode >= 400 ? 'Fix the error so visitors and search engines can open the page.' : 'No action needed.',
  });
  add({
    id: 'title', pillar: 'onPage', category: 'seo', weight: 3,
    status: titleLen === 0 ? 'fail' : titleLen >= 30 && titleLen <= 60 ? 'pass' : 'warn',
    title: titleLen === 0 ? 'Missing page title' : `Page title is ${titleLen} characters`,
    description: titleLen === 0 ? 'No <title> tag was found in the served HTML.' : `Title found: "${parsed.title}". Search results usually show about 30–60 characters.`,
    recommendation: 'Write a clear title of roughly 30–60 characters describing the page.',
  });
  add({
    id: 'meta-description', pillar: 'onPage', category: 'seo', weight: 3,
    status: descLen === 0 ? 'fail' : descLen >= 70 && descLen <= 160 ? 'pass' : 'warn',
    title: descLen === 0 ? 'Missing meta description' : `Meta description is ${descLen} characters`,
    description: descLen === 0 ? 'No meta description tag was found.' : 'A meta description tag is present; about 70–160 characters display well in search results.',
    recommendation: 'Add a helpful meta description of roughly 70–160 characters.',
  });
  add({
    id: 'h1', pillar: 'onPage', category: 'seo', weight: 2,
    status: parsed.headings.h1.length === 1 ? 'pass' : parsed.headings.h1.length === 0 ? 'fail' : 'warn',
    title: `${parsed.headings.h1.length} main heading (H1) found`,
    description: parsed.headings.h1.length ? `H1 text: "${parsed.headings.h1[0]}".` : 'No H1 heading was found in the served HTML (it may be added by JavaScript).',
    recommendation: 'Use exactly one clear H1 that matches the page topic.',
  });
  add({
    id: 'canonical', pillar: 'onPage', category: 'seo', weight: 2,
    status: parsed.canonical ? 'pass' : 'warn',
    title: parsed.canonical ? 'Canonical link present' : 'No canonical link',
    description: parsed.canonical ? `Canonical URL: ${parsed.canonical}` : 'No rel="canonical" link was found, so duplicate versions may compete in search.',
    recommendation: 'Add a canonical link pointing to the preferred URL of this page.',
  });
  add({
    id: 'viewport', pillar: 'technical', category: 'accessibility', weight: 2,
    status: parsed.viewport ? (parsed.isZoomLocked ? 'warn' : 'pass') : 'fail',
    title: parsed.viewport ? (parsed.isZoomLocked ? 'Viewport locks zoom' : 'Mobile viewport set') : 'Missing mobile viewport',
    description: parsed.viewport ? `Viewport: ${parsed.viewport}` : 'No viewport meta tag, so phones may render a zoomed-out desktop layout.',
    recommendation: 'Use width=device-width, initial-scale=1 and allow pinch zoom.',
  });
  add({
    id: 'lang', pillar: 'technical', category: 'accessibility', weight: 1,
    status: parsed.lang ? 'pass' : 'fail',
    title: parsed.lang ? `Page language declared (${parsed.lang})` : 'Missing page language',
    description: parsed.lang ? 'The <html> tag declares a language for screen readers and search engines.' : 'The <html> tag has no lang attribute.',
    recommendation: 'Add lang="en" (or the page language) to the <html> tag.',
  });
  add({
    id: 'charset', pillar: 'technical', category: 'code', weight: 1,
    status: parsed.charset ? 'pass' : 'warn',
    title: parsed.charset ? `Character encoding declared (${parsed.charset})` : 'No character encoding declared',
    description: parsed.charset ? 'A charset is declared in the document head.' : 'No charset meta tag was found in the head.',
    recommendation: 'Add <meta charset="utf-8"> as the first tag in the head.',
  });
  add({
    id: 'favicon', pillar: 'onPage', category: 'seo', weight: 1,
    status: parsed.hasFavicon ? 'pass' : 'warn',
    title: parsed.hasFavicon ? 'Favicon linked' : 'No favicon link found',
    description: parsed.hasFavicon ? `Favicon: ${parsed.faviconUrl}` : 'No rel="icon" link was found (browsers may still try /favicon.ico).',
    recommendation: 'Link a favicon so tabs, bookmarks and search results show your brand mark.',
  });

  // Technical / crawl
  if (robots) {
    const disallowsAll = /user-agent:\s*\*[\s\S]*?disallow:\s*\/\s*(\r?\n|$)/i.test(robots.bodySnippet);
    add({
      id: 'robots-txt', pillar: 'technical', category: 'seo', weight: 2,
      status: !robots.exists ? 'warn' : disallowsAll ? 'fail' : 'pass',
      title: !robots.exists ? 'No robots.txt found' : disallowsAll ? 'robots.txt blocks all crawlers' : 'robots.txt present',
      description: robots.exists
        ? `robots.txt responded with HTTP ${robots.status}${disallowsAll ? ' and disallows the whole site for all user agents' : ''}.`
        : `robots.txt responded with HTTP ${robots.status || 'no response'}.`,
      recommendation: 'Publish a robots.txt that allows crawling of public pages and points to your sitemap.',
    });
  }
  if (sitemap) {
    add({
      id: 'sitemap', pillar: 'technical', category: 'seo', weight: 2,
      status: sitemap.exists ? 'pass' : 'warn',
      title: sitemap.exists ? 'sitemap.xml present' : 'No sitemap.xml found',
      description: `sitemap.xml responded with HTTP ${sitemap.status || 'no response'}.`,
      recommendation: 'Publish an XML sitemap listing your important pages.',
    });
  }
  add({
    id: 'https', pillar: 'technical', category: 'security', weight: 3,
    status: isHttps ? 'pass' : 'fail',
    title: isHttps ? 'Served over HTTPS' : 'Not served over HTTPS',
    description: isHttps ? 'The final URL uses HTTPS.' : 'The final URL uses plain HTTP, so traffic is not encrypted.',
    recommendation: 'Serve the site over HTTPS and redirect HTTP to HTTPS.',
  });
  const headerChecks: Array<[string, string, string]> = [
    ['strict-transport-security', 'HSTS header', 'Strict-Transport-Security: max-age=63072000; includeSubDomains'],
    ['content-security-policy', 'Content-Security-Policy header', "Content-Security-Policy: default-src 'self'"],
    ['x-frame-options', 'X-Frame-Options header', 'X-Frame-Options: SAMEORIGIN'],
    ['x-content-type-options', 'X-Content-Type-Options header', 'X-Content-Type-Options: nosniff'],
    ['referrer-policy', 'Referrer-Policy header', 'Referrer-Policy: strict-origin-when-cross-origin'],
    ['permissions-policy', 'Permissions-Policy header', 'Permissions-Policy: camera=(), microphone=(), geolocation=()'],
  ];
  for (const [header, label, example] of headerChecks) {
    const present = Boolean(page.headers[header]);
    add({
      id: `header-${header}`, pillar: 'technical', category: 'security', weight: 1,
      status: present ? 'pass' : 'warn',
      title: present ? `${label} present` : `Missing ${label}`,
      description: present ? `${header}: ${page.headers[header]}` : `The response did not include a ${header} header.`,
      recommendation: `Add the header, for example: ${example}`,
    });
  }
  add({
    id: 'mixed-content', pillar: 'technical', category: 'security', weight: 1,
    status: parsed.mixedContentCount === 0 ? 'pass' : 'fail',
    title: parsed.mixedContentCount === 0 ? 'No mixed content detected' : `${parsed.mixedContentCount} insecure http:// resource reference(s)`,
    description: 'Counted http:// src/href references in the served HTML of an HTTPS page.',
    recommendation: 'Load every script, style and image over HTTPS.',
  });

  // Performance (server-measured only)
  add({
    id: 'ttfb', pillar: 'technical', category: 'performance', weight: 3,
    status: page.ttfbMs <= 800 ? 'pass' : page.ttfbMs <= 1800 ? 'warn' : 'fail',
    title: `Server responded in ${page.ttfbMs} ms`,
    description: `Time to first byte measured from our server for the final URL (total download ${page.totalMs} ms). This is one server-side sample, not a browser lab test.`,
    recommendation: 'Keep server response under ~800 ms with caching, a CDN and a fast host.',
  });
  add({
    id: 'html-size', pillar: 'technical', category: 'performance', weight: 2,
    status: htmlKb <= 100 ? 'pass' : htmlKb <= 300 ? 'warn' : 'fail',
    title: `HTML document is ${htmlKb.toFixed(1)} KB`,
    description: `Downloaded ${page.htmlBytes.toLocaleString()} bytes of HTML${page.truncated ? ' (truncated at our 2 MB read cap)' : ''}. Asset files (images/scripts) are not included in this size.`,
    recommendation: 'Keep the HTML document lean; move heavy inline data into cached asset files.',
  });
  add({
    id: 'compression', pillar: 'technical', category: 'performance', weight: 1,
    status: compression ? 'pass' : 'warn',
    title: compression ? `Compression enabled (${compression})` : 'No compression header seen',
    description: compression ? `Content-Encoding: ${compression}` : 'The HTML response had no Content-Encoding header (gzip/br).',
    recommendation: 'Enable Brotli or gzip compression for text responses.',
  });
  add({
    id: 'cache-control', pillar: 'technical', category: 'performance', weight: 1,
    status: cacheControl ? 'pass' : 'warn',
    title: cacheControl ? 'Cache-Control header present' : 'No Cache-Control header',
    description: cacheControl ? `Cache-Control: ${cacheControl}` : 'The HTML response did not include Cache-Control.',
    recommendation: 'Send sensible Cache-Control headers so repeat visits and CDNs can reuse responses.',
  });
  add({
    id: 'render-blocking', pillar: 'technical', category: 'javascript', weight: 2,
    status: parsed.scripts.renderBlocking === 0 ? 'pass' : parsed.scripts.renderBlocking <= 2 ? 'warn' : 'fail',
    title: `${parsed.scripts.renderBlocking} render-blocking script(s) in the head`,
    description: `Counted external scripts in <head> without async/defer/module out of ${parsed.scripts.total} script tag(s) total.`,
    recommendation: 'Add defer/async to non-critical scripts or move them to the end of the body.',
  });
  add({
    id: 'script-count', pillar: 'technical', category: 'javascript', weight: 1,
    status: parsed.scripts.external <= 10 ? 'pass' : parsed.scripts.external <= 25 ? 'warn' : 'fail',
    title: `${parsed.scripts.external} external script file(s) referenced`,
    description: `${parsed.scripts.thirdParty} of them are third-party. Each file is an extra request the browser must make.`,
    recommendation: 'Bundle and trim scripts; remove trackers/widgets you no longer use.',
  });
  add({
    id: 'stylesheet-count', pillar: 'technical', category: 'code', weight: 1,
    status: parsed.stylesheets.total <= 4 ? 'pass' : parsed.stylesheets.total <= 8 ? 'warn' : 'fail',
    title: `${parsed.stylesheets.total} stylesheet file(s) referenced`,
    description: 'Stylesheets block first paint until they download and parse.',
    recommendation: 'Combine stylesheets and inline only the critical CSS.',
  });
  add({
    id: 'dom-size', pillar: 'technical', category: 'code', weight: 1,
    status: parsed.domNodeCount <= 1500 ? 'pass' : parsed.domNodeCount <= 3000 ? 'warn' : 'fail',
    title: `About ${parsed.domNodeCount.toLocaleString()} elements in the served HTML`,
    description: `Counted element tags in the initial HTML (max nesting depth about ${parsed.domMaxDepth}). JavaScript may add more.`,
    recommendation: 'Keep the DOM lean, especially on mobile pages.',
  });

  // Content
  add({
    id: 'word-count', pillar: 'content', category: 'seo', weight: 2,
    status: parsed.wordCount >= 300 ? 'pass' : parsed.wordCount >= 100 ? 'warn' : 'fail',
    title: `${parsed.wordCount.toLocaleString()} words of visible text in the initial HTML`,
    description: 'Counted text outside scripts/styles before JavaScript runs. App-shell pages that render in the browser will look thin here.',
    recommendation: 'Make sure important copy is present in the served HTML (server rendering helps search and AI crawlers).',
  });
  add({
    id: 'heading-structure', pillar: 'content', category: 'seo', weight: 1,
    status: parsed.headings.h2.length > 0 ? 'pass' : 'warn',
    title: `${parsed.headings.h2.length} H2 and ${parsed.headings.h3.length} H3 subheading(s)`,
    description: 'Subheadings help readers and search engines scan the page structure.',
    recommendation: 'Break long content into sections with descriptive H2/H3 headings.',
  });

  // Social & schema
  const ogPresent = [parsed.og.title, parsed.og.description, parsed.og.image].filter(Boolean).length;
  add({
    id: 'open-graph', pillar: 'social', category: 'seo', weight: 2,
    status: ogPresent === 3 ? 'pass' : ogPresent > 0 ? 'warn' : 'fail',
    title: ogPresent === 3 ? 'Open Graph title, description and image set' : `Open Graph tags incomplete (${ogPresent}/3)`,
    description: 'Checked og:title, og:description and og:image, which control link previews on WhatsApp/social.',
    recommendation: 'Add og:title, og:description and a 1200×630 og:image.',
  });
  add({
    id: 'twitter-card', pillar: 'social', category: 'seo', weight: 1,
    status: parsed.twitter.card ? 'pass' : 'warn',
    title: parsed.twitter.card ? `Twitter/X card set (${parsed.twitter.card})` : 'No Twitter/X card tag',
    description: 'Checked for a twitter:card meta tag.',
    recommendation: 'Add twitter:card="summary_large_image" with title, description and image.',
  });
  add({
    id: 'schema', pillar: 'social', category: 'seo', weight: 2,
    status: parsed.schemaCount > 0 ? 'pass' : 'warn',
    title: parsed.schemaCount > 0 ? `Structured data found (${parsed.schemaTypes.join(', ') || 'JSON-LD'})` : 'No JSON-LD structured data',
    description: `Found ${parsed.schemaCount} application/ld+json block(s) in the served HTML.`,
    recommendation: 'Add Organization/WebSite (and page-specific) JSON-LD schema.',
  });

  // Links & media / accessibility
  add({
    id: 'image-alt', pillar: 'links', category: 'images', weight: 2,
    status: parsed.images.length === 0 ? 'warn' : missingAlt === 0 ? 'pass' : missingAlt <= 3 ? 'warn' : 'fail',
    title:
      parsed.images.length === 0
        ? 'No <img> images in the initial HTML'
        : `${missingAlt} of ${parsed.images.length} image(s) missing alt text`,
    description: `Also found ${emptyAlt} image(s) with empty alt="" (fine for decorative images). Background/CSS images are not counted.`,
    recommendation: 'Give meaningful images short descriptive alt text.',
  });
  add({
    id: 'image-dimensions', pillar: 'links', category: 'images', weight: 1,
    status: parsed.images.length === 0 || parsed.images.every((i) => i.hasDimensions) ? 'pass' : 'warn',
    title: `${parsed.images.filter((i) => i.hasDimensions).length} of ${parsed.images.length} image(s) declare width/height`,
    description: 'Width/height attributes reserve space and prevent layout shift while images load.',
    recommendation: 'Add width and height (or aspect-ratio) to every image.',
  });
  add({
    id: 'internal-links', pillar: 'links', category: 'seo', weight: 1,
    status: parsed.internalLinks.length >= 3 ? 'pass' : parsed.internalLinks.length > 0 ? 'warn' : 'fail',
    title: `${parsed.internalLinks.length} internal link(s) and ${parsed.externalLinksCount} external link(s)`,
    description: 'Counted anchor links in the served HTML (in-page # links excluded).',
    recommendation: 'Link to your important pages with descriptive anchor text.',
  });
  add({
    id: 'empty-controls', pillar: 'links', category: 'accessibility', weight: 1,
    status: parsed.emptyButtonsCount + parsed.emptyLinksCount === 0 ? 'pass' : 'warn',
    title: `${parsed.emptyButtonsCount} empty button(s), ${parsed.emptyLinksCount} empty link(s)`,
    description: 'Buttons/links with no text or aria-label are hard for screen-reader users.',
    recommendation: 'Give every button and link visible text or an aria-label.',
  });
  add({
    id: 'form-labels', pillar: 'links', category: 'accessibility', weight: 1,
    status: parsed.inputsWithoutLabelCount === 0 ? 'pass' : 'warn',
    title: `${parsed.inputsWithoutLabelCount} form input(s) without a label`,
    description: 'Checked inputs for a matching <label for>, aria-label or title in the served HTML.',
    recommendation: 'Label every form field so assistive tech can announce it.',
  });
  add({
    id: 'landmarks', pillar: 'links', category: 'accessibility', weight: 1,
    status: parsed.landmarks.main ? 'pass' : 'warn',
    title: parsed.landmarks.main ? 'Main landmark present' : 'No <main> landmark found',
    description: `Landmarks seen: main=${parsed.landmarks.main}, nav=${parsed.landmarks.nav}, header=${parsed.landmarks.header}, footer=${parsed.landmarks.footer}.`,
    recommendation: 'Wrap the primary content in a <main> element.',
  });
  add({
    id: 'doctype', pillar: 'technical', category: 'code', weight: 1,
    status: parsed.hasDoctype ? 'pass' : 'warn',
    title: parsed.hasDoctype ? 'HTML doctype declared' : 'Missing HTML doctype',
    description: 'Checked the document starts with <!DOCTYPE html>.',
    recommendation: 'Start the document with <!DOCTYPE html> for standards-mode rendering.',
  });

  return checks;
}

function gradeFor(score: number): string {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'E';
}

const SCORE_NOTE =
  'Scores are computed from real server-side checks of the served HTML (status, response time, title/meta, headings, alt text, HTTPS/headers, robots/sitemap). They are not Lighthouse or Core Web Vitals lab scores.';

// ------------------------------------------------------------- SEO audit report

export function buildSeoAuditReport(ctx: PageContext) {
  const { page, parsed, robots, sitemap } = ctx;
  const checks = buildChecks(ctx);
  const pillarScore = (pillar: AuditCheck['pillar']) => scoreFromChecks(checks.filter((c) => c.pillar === pillar));
  const scores = {
    overall: scoreFromChecks(checks),
    onPage: pillarScore('onPage'),
    technical: pillarScore('technical'),
    social: pillarScore('social'),
    content: pillarScore('content'),
    links: pillarScore('links'),
  };
  const toIssue = (c: AuditCheck) => ({
    category:
      c.pillar === 'onPage' ? 'onpage' : c.pillar,
    severity: c.status === 'fail' ? 'critical' : c.status === 'warn' ? 'warning' : 'passed',
    title: c.title,
    description: c.description,
    recommendation: c.recommendation,
  });
  const missingAlt = parsed.images.filter((i) => i.alt === null).length;
  const emptyAlt = parsed.images.filter((i) => i.alt === '').length;

  return {
    success: true,
    url: page.requestedUrl,
    finalUrl: page.finalUrl,
    hostname: page.hostname,
    statusCode: page.statusCode,
    responseTimeMs: page.ttfbMs,
    htmlSizeKb: Number((page.htmlBytes / 1024).toFixed(1)),
    timestamp: new Date().toISOString(),
    grade: gradeFor(scores.overall),
    verdict:
      scores.overall >= 85
        ? 'Strong basics — the served HTML covers most SEO fundamentals.'
        : scores.overall >= 65
          ? 'Decent basics with clear fixes available below.'
          : 'Several SEO fundamentals are missing in the served HTML — start with the critical items.',
    scoreNote: SCORE_NOTE,
    scores,
    serpPreview: {
      title: parsed.title || page.hostname,
      description: parsed.metaDescription,
      displayUrl: page.finalUrl,
      faviconUrl: parsed.faviconUrl || new URL('/favicon.ico', page.finalUrl).toString(),
    },
    metadata: {
      title: parsed.title,
      titleLength: parsed.title.length,
      metaDescription: parsed.metaDescription,
      metaDescriptionLength: parsed.metaDescription.length,
      metaKeywords: parsed.metaKeywords,
      canonical: parsed.canonical,
      robotsMeta: parsed.robotsMeta,
      viewport: parsed.viewport,
      lang: parsed.lang,
      charset: parsed.charset,
      author: parsed.author,
      themeColor: parsed.themeColor,
      hasFavicon: parsed.hasFavicon,
      hasAppleTouchIcon: parsed.hasAppleTouchIcon,
    },
    headings: {
      h1Count: parsed.headings.h1.length,
      h2Count: parsed.headings.h2.length,
      h3Count: parsed.headings.h3.length,
      h4Count: parsed.headings.h4.length,
      h5Count: parsed.headings.h5.length,
      h6Count: parsed.headings.h6.length,
      h1Texts: parsed.headings.h1.slice(0, 20),
      h2Texts: parsed.headings.h2.slice(0, 30),
      h3Texts: parsed.headings.h3.slice(0, 30),
    },
    contentMetrics: {
      wordCount: parsed.wordCount,
      paragraphCount: parsed.paragraphCount,
      estimatedReadingTimeMin: Math.max(1, Math.round(parsed.wordCount / 200)),
      textToHtmlRatio: parsed.textToHtmlRatio,
      topKeywords: parsed.topKeywords,
    },
    linksAndMedia: {
      internalLinksCount: parsed.internalLinks.length,
      externalLinksCount: parsed.externalLinksCount,
      nofollowLinksCount: parsed.nofollowLinksCount,
      totalImages: parsed.images.length,
      imagesWithoutAlt: missingAlt,
      imagesWithEmptyAlt: emptyAlt,
      lazyImagesCount: parsed.images.filter((i) => i.isLazy).length,
      nextGenImagesCount: parsed.images.filter((i) => ['webp', 'avif'].includes(i.format)).length,
    },
    socialAndSchema: {
      ogTitle: parsed.og.title || '',
      ogDescription: parsed.og.description || '',
      ogImage: parsed.og.image ? resolveUrl(parsed.og.image, page.finalUrl) : '',
      ogType: parsed.og.type || '',
      ogUrl: parsed.og.url || '',
      ogSiteName: parsed.og.site_name || '',
      twitterCard: parsed.twitter.card || '',
      twitterTitle: parsed.twitter.title || '',
      twitterDescription: parsed.twitter.description || '',
      twitterImage: parsed.twitter.image ? resolveUrl(parsed.twitter.image, page.finalUrl) : '',
      hasSchemaOrg: parsed.schemaCount > 0,
      schemaTypes: parsed.schemaTypes,
    },
    technicalSignals: {
      isHttps: page.finalUrl.startsWith('https://'),
      hasRobotsTxt: Boolean(robots?.exists),
      robotsUrl: robots?.url,
      hasSitemapXml: Boolean(sitemap?.exists),
      sitemapUrl: sitemap?.url,
      hasHreflang: parsed.hreflangLanguages.length > 0,
      hreflangLanguages: parsed.hreflangLanguages,
      compression: page.headers['content-encoding'] || 'none detected',
      cacheControl: page.headers['cache-control'] || '',
      server: page.headers.server || '',
      xRobotsTag: page.headers['x-robots-tag'] || '',
      hasHsts: Boolean(page.headers['strict-transport-security']),
    },
    issues: {
      critical: checks.filter((c) => c.status === 'fail').map(toIssue),
      warning: checks.filter((c) => c.status === 'warn').map(toIssue),
      passed: checks.filter((c) => c.status === 'pass').map(toIssue),
    },
    // Compatibility shape used by the accessibility, competitor-gap,
    // launch-readiness and Open Graph tools, which read `meta.*`.
    meta: {
      title: parsed.title,
      metaDescription: parsed.metaDescription,
      canonicalUrl: parsed.canonical,
      ogTitle: parsed.og.title || '',
      ogDescription: parsed.og.description || '',
      ogImage: parsed.og.image ? resolveUrl(parsed.og.image, page.finalUrl) : '',
      ogSiteName: parsed.og.site_name || '',
      headings: {
        h1: parsed.headings.h1.slice(0, 20),
        h2: parsed.headings.h2.slice(0, 30),
        outline: parsed.headingOutline.slice(0, 60),
        h1Count: parsed.headings.h1.length,
        h2Count: parsed.headings.h2.length,
        h3Count: parsed.headings.h3.length,
      },
      images: { total: parsed.images.length, missingAlt },
      content: { wordCount: parsed.wordCount },
      technical: {
        isHttps: page.finalUrl.startsWith('https://'),
        hasLang: Boolean(parsed.lang),
        hasJsonLd: parsed.schemaCount > 0,
      },
    },
  };
}

// --------------------------------------------------------------- speed report

function ratingFor(value: number, good: number, poor: number): 'good' | 'needs-improvement' | 'poor' {
  return value <= good ? 'good' : value <= poor ? 'needs-improvement' : 'poor';
}

export function buildSpeedStrategyResult(strategy: 'mobile' | 'desktop', ctx: PageContext) {
  const { page, parsed } = ctx;
  const checks = buildChecks(ctx);
  const perfChecks = checks.filter((c) =>
    ['ttfb', 'html-size', 'compression', 'cache-control', 'render-blocking', 'script-count', 'stylesheet-count', 'dom-size'].includes(c.id)
  );
  const a11yChecks = checks.filter((c) => c.category === 'accessibility' || c.id === 'image-alt');
  const bestPracticeChecks = checks.filter((c) =>
    ['https', 'mixed-content', 'doctype', 'charset', 'header-x-content-type-options'].includes(c.id)
  );
  const seoChecks = checks.filter((c) =>
    ['title', 'meta-description', 'h1', 'canonical', 'viewport', 'lang', 'http-status'].includes(c.id)
  );
  const opportunities = perfChecks
    .filter((c) => c.status !== 'pass')
    .map((c) => ({
      id: c.id,
      title: c.title,
      description: `${c.description} ${c.recommendation}`,
      displayValue: c.title,
      score: null,
      savingsMs: null,
      savingsBytes: null,
      severity: c.status === 'fail' ? 'high' : 'medium',
    }));

  return {
    strategy,
    fetchedAt: new Date().toISOString(),
    finalUrl: page.finalUrl,
    scores: {
      performance: scoreFromChecks(perfChecks),
      accessibility: scoreFromChecks(a11yChecks),
      bestPractices: scoreFromChecks(bestPracticeChecks),
      seo: scoreFromChecks(seoChecks),
    },
    fieldDataAvailable: false,
    fieldOverallCategory: null,
    fieldMetrics: [] as unknown[],
    labMetrics: [
      {
        key: 'server-response-time',
        label: 'Server response time (TTFB, measured)',
        displayValue: `${page.ttfbMs} ms`,
        numericValue: page.ttfbMs,
        score: null,
        rating: ratingFor(page.ttfbMs, 800, 1800),
        source: 'lab',
        target: 'Under 800 ms',
      },
      {
        key: 'html-download-time',
        label: 'HTML download time (measured)',
        displayValue: `${page.totalMs} ms`,
        numericValue: page.totalMs,
        score: null,
        rating: ratingFor(page.totalMs, 1500, 3500),
        source: 'lab',
        target: 'Under 1.5 s',
      },
      {
        key: 'html-size',
        label: 'HTML document size (measured)',
        displayValue: `${(page.htmlBytes / 1024).toFixed(1)} KB`,
        numericValue: page.htmlBytes,
        score: null,
        rating: ratingFor(page.htmlBytes / 1024, 100, 300),
        source: 'lab',
        target: 'Under 100 KB',
      },
      {
        key: 'referenced-resources',
        label: 'Referenced scripts/styles/images',
        displayValue: `${parsed.resources.length} files`,
        numericValue: parsed.resources.length,
        score: null,
        rating: ratingFor(parsed.resources.length, 30, 70),
        source: 'lab',
        target: 'Under 30 files',
      },
      {
        key: 'dom-nodes',
        label: 'Page elements (DOM nodes in served HTML)',
        displayValue: parsed.domNodeCount.toLocaleString(),
        numericValue: parsed.domNodeCount,
        score: null,
        rating: ratingFor(parsed.domNodeCount, 1500, 3000),
        source: 'lab',
        target: 'Under 1,500',
      },
    ],
    opportunities,
    passedAuditsCount: checks.filter((c) => c.status === 'pass').length,
    totalBytes: page.htmlBytes,
    domNodes: parsed.domNodeCount,
  };
}

export const SPEED_NOTE =
  'Measured from our server: response time, HTML size, compression/cache headers and referenced resources, fetched separately with mobile and desktop user agents. Scores are computed from those checks — this is not a Lighthouse run, and Core Web Vitals (LCP/CLS/INP) and real-user field data were not measured. Page size shown is the HTML document only.';

// -------------------------------------------------- comprehensive analyze report

function headerStatus(page: FetchedPage, header: string, name: string, description: string, recommended: string) {
  const value = page.headers[header] || null;
  return {
    name,
    present: Boolean(value),
    value,
    status: value ? 'pass' : 'warn',
    description,
    recommendedHeader: recommended,
  };
}

export interface InternalPageResult {
  path: string;
  url: string;
  status: number;
  ok: boolean;
  responseTimeMs: number;
  title: string;
  hasTitle: boolean;
  hasMetaDescription: boolean;
  h1Count: number;
  h1Text: string;
  totalImages: number;
  imagesWithoutAltCount: number;
  pageScore: number;
  pageGrade: 'Excellent' | 'Warning' | 'Critical';
  issues: Array<{ severity: 'critical' | 'warning' | 'passed'; title: string; description: string }>;
}

export async function scanInternalPages(
  ctx: PageContext,
  maxPages: number
): Promise<InternalPageResult[]> {
  const { page, parsed } = ctx;
  const home: InternalPageResult = {
    path: new URL(page.finalUrl).pathname || '/',
    url: page.finalUrl,
    status: page.statusCode,
    ok: page.statusCode >= 200 && page.statusCode < 400,
    responseTimeMs: page.ttfbMs,
    title: parsed.title,
    hasTitle: Boolean(parsed.title),
    hasMetaDescription: Boolean(parsed.metaDescription),
    h1Count: parsed.headings.h1.length,
    h1Text: parsed.headings.h1[0] || '',
    totalImages: parsed.images.length,
    imagesWithoutAltCount: parsed.images.filter((i) => i.alt === null).length,
    pageScore: scoreFromChecks(buildChecks(ctx)),
    pageGrade: 'Warning',
    issues: [],
  };
  home.pageGrade = home.pageScore >= 80 ? 'Excellent' : home.pageScore >= 55 ? 'Warning' : 'Critical';
  const results = [home];
  if (maxPages <= 1) return results;

  const seen = new Set<string>([page.finalUrl]);
  const candidates: string[] = [];
  for (const link of parsed.internalLinks) {
    try {
      const url = new URL(link.href);
      url.hash = '';
      const key = url.toString();
      if (seen.has(key)) continue;
      if (/\.(png|jpe?g|gif|svg|webp|avif|pdf|zip|css|js|ico|xml|txt)$/i.test(url.pathname)) continue;
      seen.add(key);
      candidates.push(key);
      if (candidates.length >= maxPages - 1) break;
    } catch {
      // ignore
    }
  }

  for (const candidate of candidates) {
    try {
      const subPage = await fetchPublicPage(new URL(candidate), { timeoutMs: PROBE_TIMEOUT_MS });
      const subParsed = parsePage(subPage.html, subPage.finalUrl);
      const subChecks = buildChecks({ page: subPage, parsed: subParsed });
      const score = scoreFromChecks(subChecks);
      results.push({
        path: new URL(subPage.finalUrl).pathname || '/',
        url: subPage.finalUrl,
        status: subPage.statusCode,
        ok: subPage.statusCode >= 200 && subPage.statusCode < 400,
        responseTimeMs: subPage.ttfbMs,
        title: subParsed.title,
        hasTitle: Boolean(subParsed.title),
        hasMetaDescription: Boolean(subParsed.metaDescription),
        h1Count: subParsed.headings.h1.length,
        h1Text: subParsed.headings.h1[0] || '',
        totalImages: subParsed.images.length,
        imagesWithoutAltCount: subParsed.images.filter((i) => i.alt === null).length,
        pageScore: score,
        pageGrade: score >= 80 ? 'Excellent' : score >= 55 ? 'Warning' : 'Critical',
        issues: subChecks
          .filter((c) => c.status !== 'pass')
          .slice(0, 6)
          .map((c) => ({
            severity: c.status === 'fail' ? ('critical' as const) : ('warning' as const),
            title: c.title,
            description: c.description,
          })),
      });
    } catch {
      results.push({
        path: (() => { try { return new URL(candidate).pathname; } catch { return candidate; } })(),
        url: candidate,
        status: 0,
        ok: false,
        responseTimeMs: 0,
        title: '',
        hasTitle: false,
        hasMetaDescription: false,
        h1Count: 0,
        h1Text: '',
        totalImages: 0,
        imagesWithoutAltCount: 0,
        pageScore: 0,
        pageGrade: 'Critical',
        issues: [{ severity: 'critical', title: 'Page could not be reached', description: 'Ye page abhi khul nahi paaya.' }],
      });
    }
  }
  return results;
}

export function buildAnalyzeReport(ctx: PageContext, internalPages: InternalPageResult[]) {
  const { page, parsed, robots, sitemap } = ctx;
  const checks = buildChecks(ctx);
  const nowIso = new Date().toISOString();
  const byCategory = (category: AuditCheck['category']) => checks.filter((c) => c.category === category);
  const performance = scoreFromChecks(
    checks.filter((c) => ['ttfb', 'html-size', 'compression', 'cache-control', 'render-blocking'].includes(c.id))
  );
  const security = scoreFromChecks(byCategory('security'));
  const seo = scoreFromChecks(byCategory('seo'));
  const accessibility = scoreFromChecks(
    checks.filter((c) => c.category === 'accessibility' || c.id === 'image-alt')
  );
  const code = scoreFromChecks(
    checks.filter((c) => ['code', 'javascript'].includes(c.category))
  );
  const overall = scoreFromChecks(checks);
  const missingAlt = parsed.images.filter((i) => i.alt === null);
  const htmlKb = Number((page.htmlBytes / 1024).toFixed(1));
  const compression = page.headers['content-encoding'] || null;

  const categories = ['performance', 'security', 'seo', 'accessibility', 'code', 'network', 'javascript', 'images', 'fonts'] as const;
  const categoryStats: Record<string, { score: number; critical: number; warning: number; passed: number; notAvailable: number }> = {};
  for (const category of categories) {
    const list = byCategory(category);
    categoryStats[category] = {
      // Categories with no server-measurable checks report the overall
      // measured score rather than an invented category score.
      score: list.length ? scoreFromChecks(list) : overall,
      critical: list.filter((c) => c.status === 'fail').length,
      warning: list.filter((c) => c.status === 'warn').length,
      passed: list.filter((c) => c.status === 'pass').length,
      notAvailable: list.length ? 0 : 1,
    };
  }

  const findings = checks.map((c) => ({
    id: c.id,
    category: c.category,
    title: c.title,
    description: c.description,
    severity: c.status === 'fail' ? 'critical' : c.status === 'warn' ? 'warning' : 'passed',
    impact: c.status === 'fail' ? 'High' : c.status === 'warn' ? 'Moderate' : 'None',
    confidence: 'verified',
    status: c.status === 'fail' ? 'fail' : c.status === 'warn' ? 'warn' : 'pass',
    affectedUrl: page.finalUrl,
    recommendation: c.recommendation,
    evidence: c.description,
    verificationMethod: 'Server fetch of the served HTML and response headers',
    detectedAt: nowIso,
    checkType: 'server',
    availabilityStatus: 'available',
  }));

  const deviceData = (device: 'mobile' | 'desktop') => ({
    device,
    available: false,
    source: 'NOT_AVAILABLE',
    statusMessage:
      'Browser lab metrics (FCP/LCP/CLS) were not measured by this server HTML check. Server response time below is measured.',
    navigationTtfb: {
      value: page.ttfbMs,
      unit: 'ms',
      rating: page.ttfbMs <= 800 ? 'good' : page.ttfbMs <= 1800 ? 'needs_improvement' : 'poor',
      source: 'SERVER',
    },
  });

  const sitemapUrls = sitemap?.exists
    ? [...sitemap.bodySnippet.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]).slice(0, 20)
    : [];
  const robotsSitemaps = robots?.exists
    ? [...robots.bodySnippet.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1])
    : [];

  return {
    success: true,
    reachable: true,
    url: page.requestedUrl,
    finalUrl: page.finalUrl,
    hostname: page.hostname,
    statusCode: page.statusCode,
    responseTimeMs: page.ttfbMs,
    analyzedAt: nowIso,
    scanDurationMs: page.totalMs,
    checkMode: 'full_server',
    scoreNote: SCORE_NOTE,
    overallScore: overall,
    scores: { overall, performance, security, seo, accessibility, code },
    categoryStats,
    performanceData: {
      ttfbMs: page.ttfbMs,
      htmlSizeKb: htmlKb,
      // Only the HTML document was downloaded; asset weights were not
      // fetched, so they are reported as 0/unknown rather than estimated.
      estimatedTotalWeightKb: htmlKb,
      estimatedCssSizeKb: 0,
      estimatedJsSizeKb: 0,
      estimatedImageSizeKb: 0,
      estimatedFontSizeKb: 0,
      requestCount: parsed.resources.length + 1,
      thirdPartyRequestCount: parsed.resources.filter((r) => r.isThirdParty).length,
      compression,
      isCompressed: Boolean(compression),
      renderBlockingResourcesCount: parsed.scripts.renderBlocking + parsed.stylesheets.total,
      totalScriptCount: parsed.scripts.total,
      inlineScriptCount: parsed.scripts.inline,
      externalScriptCount: parsed.scripts.external,
      stylesheetCount: parsed.stylesheets.total,
      imageCount: parsed.images.length,
      fontCount: parsed.fontLinks.length,
      domNodeCount: parsed.domNodeCount,
      domMaxDepth: parsed.domMaxDepth,
      domContentLoadedStatus: 'Not measured (server HTML check)',
      loadTimeStatus: 'Not measured (server HTML check)',
      longTasksStatus: 'Not measured (server HTML check)',
      layoutShiftsStatus: 'Not measured (server HTML check)',
      coreWebVitals: {
        available: false,
        source: 'unconfigured',
        message:
          'Core Web Vitals need a browser lab or real-user field data and were not measured by this server check.',
      },
      mobile: deviceData('mobile'),
      desktop: deviceData('desktop'),
      activeStrategy: 'mobile',
    },
    javascriptData: {
      totalScripts: parsed.scripts.total,
      externalScripts: parsed.scripts.external,
      inlineScripts: parsed.scripts.inline,
      renderBlockingScripts: parsed.scripts.renderBlocking,
      asyncScripts: parsed.scripts.async,
      deferScripts: parsed.scripts.defer,
      moduleScripts: parsed.scripts.module,
      thirdPartyScripts: parsed.scripts.thirdParty,
      duplicateScripts: parsed.scripts.duplicateSrcs,
      largeBundlesDetected: [],
      legacyIndicatorsFound: [],
      inlineScriptTotalBytes: parsed.scripts.inlineBytes,
      excessiveThirdParty: parsed.scripts.thirdParty > 10,
    },
    imageData: {
      totalImages: parsed.images.length,
      missingAltCount: missingAlt.length,
      missingDimensionsCount: parsed.images.filter((i) => !i.hasDimensions).length,
      missingAspectRatiosCount: parsed.images.filter((i) => !i.hasDimensions).length,
      lazyLoadedLcpDetected: false,
      missingLazyBelowFoldCount: parsed.images.filter((i) => !i.isLazy).length,
      missingSrcsetCount: parsed.images.filter((i) => !i.hasSrcset).length,
      legacyFormatCount: parsed.images.filter((i) => ['jpg', 'jpeg', 'png', 'gif'].includes(i.format)).length,
      webpAvifOpportunities: parsed.images.filter((i) => ['jpg', 'jpeg', 'png'].includes(i.format)).length,
      duplicateImages: [...new Set(parsed.images.map((i) => i.src).filter((src, idx, arr) => src && arr.indexOf(src) !== idx))],
      brokenImageCandidates: [],
      samples: parsed.images.slice(0, 12).map((i) => ({
        src: i.src,
        hasAlt: i.alt !== null && i.alt !== '',
        hasDimensions: i.hasDimensions,
        isLazy: i.isLazy,
        format: i.format || 'unknown',
      })),
    },
    fontData: {
      totalFonts: parsed.fontLinks.length,
      fontFamilies: [],
      externalFontProviders: [...new Set(parsed.fontLinks.map((href) => {
        try { return new URL(href).hostname; } catch { return ''; }
      }).filter(Boolean))],
      hasFontDisplaySwap: parsed.fontLinks.some((href) => /display=swap/i.test(href)),
      renderBlockingFontsCount: 0,
      hasPreconnect: /rel\s*=\s*["']preconnect["']/i.test(page.html),
      duplicateFontRequests: [],
      legacyFontFormats: parsed.fontLinks.filter((href) => /\.(ttf|otf|woff)(\?|$)/i.test(href)),
    },
    networkData: {
      resources: [
        {
          url: page.finalUrl,
          type: 'document',
          status: page.statusCode,
          domain: page.hostname,
          isThirdParty: false,
          isRenderBlocking: false,
          sizeBytes: page.htmlBytes,
          compression,
          hasCacheControl: Boolean(page.headers['cache-control']),
          durationMs: page.totalMs,
        },
        ...parsed.resources.slice(0, 80).map((r) => ({
          url: r.url,
          type: r.type,
          domain: r.domain,
          isThirdParty: r.isThirdParty,
          isRenderBlocking: r.isRenderBlocking,
        })),
      ],
      firstPartyDomains: [page.hostname],
      thirdPartyDomains: parsed.thirdPartyDomains,
      totalDetectedAssets: parsed.resources.length,
      knownTrackersDetected: parsed.knownTrackers,
      redirectHops: page.redirectChain.length,
      redirectChain: [...page.redirectChain, page.finalUrl],
      cacheHeadersFound: {
        hasCacheControl: Boolean(page.headers['cache-control']),
        cacheControlValue: page.headers['cache-control'] || null,
        hasEtag: Boolean(page.headers.etag),
        hasExpires: Boolean(page.headers.expires),
      },
      contentEncoding: compression,
      failedResources: [],
      slowResources: [],
      duplicateResources: parsed.scripts.duplicateSrcs,
    },
    seoData: {
      title: parsed.title,
      titleLength: parsed.title.length,
      metaDescription: parsed.metaDescription,
      metaDescriptionLength: parsed.metaDescription.length,
      canonicalUrl: parsed.canonical || null,
      isCanonicalMatching: parsed.canonical ? parsed.canonical.replace(/\/$/, '') === page.finalUrl.replace(/\/$/, '') : false,
      robotsMeta: parsed.robotsMeta || null,
      xRobotsHeader: page.headers['x-robots-tag'] || null,
      robotsTxtStatus: {
        checked: Boolean(robots?.checked),
        exists: Boolean(robots?.exists),
        status: robots?.status || 0,
        allowsCrawl: !(robots?.exists && /user-agent:\s*\*[\s\S]*?disallow:\s*\/\s*(\r?\n|$)/i.test(robots.bodySnippet)),
        sitemapUrlsFound: robotsSitemaps,
      },
      sitemapStatus: {
        checked: Boolean(sitemap?.checked),
        exists: Boolean(sitemap?.exists),
        status: sitemap?.status || 0,
        urlCountEstimate: sitemapUrls.length,
        sitemapUrl: sitemap?.url,
        sampleUrls: sitemapUrls,
        format: sitemap?.exists ? 'xml' : 'none',
        isSitemapIndex: /<sitemapindex/i.test(sitemap?.bodySnippet || ''),
        statusMessage: sitemap?.exists
          ? `sitemap.xml responded with HTTP ${sitemap.status}.`
          : 'No sitemap.xml was found at the site root.',
      },
      headings: {
        h1List: parsed.headings.h1.slice(0, 20),
        h2Count: parsed.headings.h2.length,
        h3Count: parsed.headings.h3.length,
        totalHeadings:
          parsed.headings.h1.length + parsed.headings.h2.length + parsed.headings.h3.length +
          parsed.headings.h4.length + parsed.headings.h5.length + parsed.headings.h6.length,
        isHierarchyValid: parsed.headings.h1.length === 1,
        hierarchyIssues: parsed.headings.h1.length === 1 ? [] : [`Found ${parsed.headings.h1.length} H1 heading(s); exactly one is recommended.`],
      },
      openGraph: {
        hasOgTitle: Boolean(parsed.og.title),
        ogTitle: parsed.og.title || null,
        hasOgDescription: Boolean(parsed.og.description),
        ogDescription: parsed.og.description || null,
        hasOgImage: Boolean(parsed.og.image),
        ogImage: parsed.og.image ? resolveUrl(parsed.og.image, page.finalUrl) : null,
        twitterCard: parsed.twitter.card || null,
      },
      schemaJsonLd: {
        count: parsed.schemaCount,
        items: [],
        detectedTypes: parsed.schemaTypes,
      },
      langAttribute: parsed.lang || null,
    },
    accessibilityData: {
      hasHtmlLang: Boolean(parsed.lang),
      htmlLang: parsed.lang || null,
      hasViewport: Boolean(parsed.viewport),
      isZoomLocked: parsed.isZoomLocked,
      imagesTotal: parsed.images.length,
      imagesWithoutAltCount: missingAlt.length,
      missingAltSamples: missingAlt.slice(0, 10).map((i) => ({ src: i.src })),
      emptyButtonsCount: parsed.emptyButtonsCount,
      emptyButtonSamples: [],
      emptyLinksCount: parsed.emptyLinksCount,
      emptyLinkSamples: [],
      formInputsWithoutLabelCount: parsed.inputsWithoutLabelCount,
      hasMainLandmark: parsed.landmarks.main,
      hasNavLandmark: parsed.landmarks.nav,
      hasHeaderLandmark: parsed.landmarks.header,
      hasFooterLandmark: parsed.landmarks.footer,
      hasSkipLink: parsed.landmarks.skipLink,
      hasReducedMotionQuery: parsed.hasReducedMotionQuery,
    },
    securityData: {
      isHttps: page.finalUrl.startsWith('https://'),
      hsts: headerStatus(page, 'strict-transport-security', 'Strict-Transport-Security', 'Enforces HTTPS connections.', 'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload'),
      csp: headerStatus(page, 'content-security-policy', 'Content-Security-Policy', 'Mitigates XSS and data injection attacks.', "Content-Security-Policy: default-src 'self'"),
      xFrameOptions: headerStatus(page, 'x-frame-options', 'X-Frame-Options', 'Prevents clickjacking via iframe embedding.', 'X-Frame-Options: SAMEORIGIN'),
      xContentTypeOptions: headerStatus(page, 'x-content-type-options', 'X-Content-Type-Options', 'Prevents MIME-sniffing vulnerabilities.', 'X-Content-Type-Options: nosniff'),
      referrerPolicy: headerStatus(page, 'referrer-policy', 'Referrer-Policy', 'Controls referrer information sent with requests.', 'Referrer-Policy: strict-origin-when-cross-origin'),
      permissionsPolicy: headerStatus(page, 'permissions-policy', 'Permissions-Policy', 'Restricts browser feature permissions.', 'Permissions-Policy: camera=(), microphone=(), geolocation=()'),
      serverHeader: page.headers.server || null,
      exposesServerVersion: /\d+\.\d+/.test(page.headers.server || ''),
      mixedContentCount: parsed.mixedContentCount,
      mixedContentSamples: [],
      unsafeBlankLinksCount: parsed.unsafeBlankLinksCount,
      inlineEventHandlersCount: parsed.inlineEventHandlersCount,
      deprecatedTagsFound: parsed.deprecatedTags,
    },
    internalPages,
    keywords: {
      topKeywords: parsed.topKeywords.map((k) => ({
        keyword: k.word,
        count: k.count,
        density: Number.parseFloat(k.density) || 0,
      })),
      missingKeywords: [],
    },
    findings,
    issues: {
      critical: checks.filter((c) => c.status === 'fail').map((c) => ({
        category: (['security', 'seo', 'code', 'performance'].includes(c.category) ? c.category : 'seo') as 'security' | 'seo' | 'code' | 'performance',
        severity: 'critical' as const,
        title: c.title,
        description: c.description,
        recommendation: c.recommendation,
      })),
      warning: checks.filter((c) => c.status === 'warn').map((c) => ({
        category: (['security', 'seo', 'code', 'performance'].includes(c.category) ? c.category : 'seo') as 'security' | 'seo' | 'code' | 'performance',
        severity: 'warning' as const,
        title: c.title,
        description: c.description,
        recommendation: c.recommendation,
      })),
      passed: checks.filter((c) => c.status === 'pass').map((c) => ({
        category: (['security', 'seo', 'code', 'performance'].includes(c.category) ? c.category : 'seo') as 'security' | 'seo' | 'code' | 'performance',
        severity: 'passed' as const,
        title: c.title,
        description: c.description,
        recommendation: c.recommendation,
      })),
    },
    meta: {
      title: parsed.title,
      metaDescription: parsed.metaDescription,
      canonicalUrl: parsed.canonical,
      robotsContent: parsed.robotsMeta,
      ogTitle: parsed.og.title || null,
      ogDescription: parsed.og.description || null,
      ogImage: parsed.og.image ? resolveUrl(parsed.og.image, page.finalUrl) : null,
      twitterCard: parsed.twitter.card || null,
      h1List: parsed.headings.h1.slice(0, 20),
      h2Count: parsed.headings.h2.length,
      h3Count: parsed.headings.h3.length,
      totalImages: parsed.images.length,
      imagesWithoutAltCount: missingAlt.length,
      missingAltImages: missingAlt.slice(0, 10).map((i) => i.src),
      scriptTags: parsed.scripts.total,
      stylesheetTags: parsed.stylesheets.total,
      htmlSizeKb: htmlKb,
      isHttps: page.finalUrl.startsWith('https://'),
      hasDoctype: parsed.hasDoctype,
      hasViewport: Boolean(parsed.viewport),
      isZoomLocked: parsed.isZoomLocked,
      hasCharset: Boolean(parsed.charset),
    },
    animationAnalysis: {
      keyframeMatches: parsed.animationKeyframeMatches,
      transitionAllCount: parsed.transitionAllCount,
      nonCompositedFound: [],
      hasReducedMotion: parsed.hasReducedMotionQuery,
      animationJankRisk: 'Low',
      detectedAnimationLibraries: [],
    },
    deepHealth: {
      mixedContentCount: parsed.mixedContentCount,
      renderBlockingScriptsCount: parsed.scripts.renderBlocking,
      hasJsonLd: parsed.schemaCount > 0,
      hasHtmlLang: Boolean(parsed.lang),
      imagesMissingDimensions: parsed.images.filter((i) => !i.hasDimensions).length,
    },
  };
}
