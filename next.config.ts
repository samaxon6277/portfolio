import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Content-Security-Policy, tuned to what this site actually loads so the
 * public site, forms, chat and tools keep working:
 * - script-src 'self' + 'unsafe-inline': Next.js inline bootstrap and the
 *   JSON-LD block in app/layout.tsx. No external script origins are
 *   allowed. 'wasm-unsafe-eval' for pdfjs-dist (PDF tools); 'unsafe-eval'
 *   kept because some bundled tool libraries evaluate code at runtime.
 * - style/font: Google Fonts (fonts.googleapis.com / fonts.gstatic.com)
 *   plus inline styles used across components.
 * - img/media 'https:' + data:/blob:: Supabase Storage (logo/portfolio
 *   images), demo screenshots, and user-supplied image URLs in tools.
 * - connect-src 'https:' + wss:: Supabase REST/Realtime from the browser,
 *   plus the Website Analyzer / API Request Builder tools, which by design
 *   fetch arbitrary user-entered URLs and CORS proxies. This is the main
 *   deliberate permissiveness; script-src stays locked to 'self'.
 * - frame-src 'https:': Responsive Breakpoint Tester iframes arbitrary
 *   user-entered sites. frame-ancestors 'none' + X-Frame-Options DENY stop
 *   other sites embedding samaxon.site itself.
 * WhatsApp (wa.me) links are plain navigations, not subresources, so CSP
 * does not block them; form-action also allows wa.me/api.whatsapp.com.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  "connect-src 'self' https: wss: http://localhost:* http://127.0.0.1:*",
  "frame-src 'self' https:",
  "frame-ancestors 'none'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  // Only in production: on http://localhost this would rewrite dev
  // subresource URLs to https and break local development.
  ...(isProduction ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  // HSTS only in production so local http dev is never pinned to https.
  ...(isProduction
    ? [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
      ]
    : []),
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      { source: '/work', destination: '/projects', permanent: false },
      { source: '/start-project', destination: '/contact', permanent: false },
      { source: '/refund', destination: '/refund-policy', permanent: false },
    ];
  },
};

export default nextConfig;
