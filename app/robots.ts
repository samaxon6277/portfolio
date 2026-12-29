import type { MetadataRoute } from 'next';

// Ported from the original public/robots.txt (admin disallow kept as a
// belt-and-braces rule even though admin is now a separate project).
export default function robots(): MetadataRoute.Robots {
  const disallow = ['/admin', '/control', '/service-portal'];
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: 'GPTBot', allow: '/', disallow },
      { userAgent: 'ClaudeBot', allow: '/', disallow },
      { userAgent: 'PerplexityBot', allow: '/', disallow },
      { userAgent: 'Google-Extended', allow: '/', disallow },
    ],
    sitemap: 'https://samaxon.site/sitemap.xml',
  };
}
