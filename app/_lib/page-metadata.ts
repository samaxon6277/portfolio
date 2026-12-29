import type { Metadata } from 'next';
import { getToolSeoContent } from '../../src/data/toolsSeoContent';
import { getCatalogToolById, getCategoryBySlug } from '../../src/data/toolsCatalog';

const SITE = 'https://samaxon.site';
const DEFAULT_OG_IMAGE = `${SITE}/og-image.jpg`;

export interface PageMetadataInput {
  title: string;
  description: string;
  /** Self-canonical path, e.g. '/pricing' or '/' for the homepage. */
  path: string;
  /** Absolute URL or site-relative path for OG/Twitter image. */
  image?: string;
  imageAlt?: string;
}

/**
 * Per-page metadata with its own title, description, self-canonical and
 * Open Graph / Twitter tags. Without this, pages inherit the homepage
 * canonical + OG url/title from app/layout.tsx.
 */
export function pageMetadata({ title, description, path, image, imageAlt }: PageMetadataInput): Metadata {
  const canonical = path === '/' ? `${SITE}/` : `${SITE}${path.startsWith('/') ? path : `/${path}`}`;
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : `${SITE}${image.startsWith('/') ? image : `/${image}`}`
    : DEFAULT_OG_IMAGE;
  const alt = imageAlt || title;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      siteName: 'SamaXon Digital Solutions',
      locale: 'en_IN',
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, secureUrl: ogImage, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@samaxon_studio',
      creator: '@samaxon_studio',
      title,
      description,
      images: [{ url: ogImage, alt }],
    },
  };
}

/** Titles/descriptions for legacy tool alias routes not in the live catalog. */
const LEGACY_TOOL_META: Record<string, { title: string; description: string }> = {
  'accessibility-auditor': {
    title: 'Free Website Accessibility Auditor Online | SamaXon Tools',
    description: 'Check a web page for common accessibility issues — contrast, alt text, labels and heading order — with SamaXon’s free tools suite.',
  },
  'age-calculator': {
    title: 'Free Age Calculator Online — Exact Age from Date of Birth | SamaXon',
    description: 'Calculate exact age in years, months and days from a date of birth, free online with SamaXon’s tools suite.',
  },
  'api-request-builder': {
    title: 'Free API Request Builder Online | SamaXon Tools',
    description: 'Build and test HTTP API requests with headers, query params and JSON bodies in SamaXon’s free developer tools suite.',
  },
  'canonical-url-validator': {
    title: 'Free Canonical URL Validator Online | SamaXon Tools',
    description: 'Validate canonical tags and URL consistency for SEO with SamaXon’s free website tools suite.',
  },
  'client-discovery': {
    title: 'Free Client Discovery Questionnaire | SamaXon Tools',
    description: 'Structure a client discovery questionnaire for website and app projects with SamaXon’s free planning tools.',
  },
  'competitor-analyzer': {
    title: 'Free SEO Competitor Gap Analyzer | SamaXon Tools',
    description: 'Compare your website against competitors and spot SEO content gaps with SamaXon’s free analysis tools.',
  },
  'content-brief': {
    title: 'Free Website Content Brief Generator | SamaXon Tools',
    description: 'Draft a clear website content brief — pages, sections and messaging — with SamaXon’s free planning tools.',
  },
  'cron-explainer': {
    title: 'Free Cron Expression Explainer Online | SamaXon Tools',
    description: 'Paste a cron expression and read what schedule it describes, free in SamaXon’s developer tools suite.',
  },
  'cron-generator': {
    title: 'Free Cron Expression Generator Online | SamaXon Tools',
    description: 'Generate cron expressions for scheduled jobs with a visual builder in SamaXon’s free developer tools.',
  },
  'css-animation': {
    title: 'Free CSS Animation Builder Online | SamaXon Tools',
    description: 'Build CSS keyframe animations visually and copy production-ready code from SamaXon’s free design tools.',
  },
  'css-animation-builder': {
    title: 'Free CSS Animation Builder Online | SamaXon Tools',
    description: 'Build CSS keyframe animations visually and copy production-ready code from SamaXon’s free design tools.',
  },
  'design-system': {
    title: 'Free Design System Generator Online | SamaXon Tools',
    description: 'Generate a starter design system — colours, type scale and spacing tokens — with SamaXon’s free design tools.',
  },
  glassmorphism: {
    title: 'Free Glassmorphism & Neumorphism Generator | SamaXon Tools',
    description: 'Create glassmorphism and neumorphism CSS with live preview in SamaXon’s free design tools suite.',
  },
  'glassmorphism-neumorphism-generator': {
    title: 'Free Glassmorphism & Neumorphism Generator Online | SamaXon',
    description: 'Create glassmorphism and neumorphism CSS with live preview and copy-ready code in SamaXon’s free design tools.',
  },
  'image-steganography': {
    title: 'Free Image Steganography Tool Online | SamaXon Tools',
    description: 'Hide and reveal text messages inside images in your browser with SamaXon’s free tools suite.',
  },
  steganography: {
    title: 'Free Steganography Tool — Hide Text in Images | SamaXon',
    description: 'Hide and reveal text messages inside images in your browser with SamaXon’s free tools suite.',
  },
  'internal-links': {
    title: 'Free Internal Link Planner for SEO | SamaXon Tools',
    description: 'Plan internal links between your pages to strengthen topical structure with SamaXon’s free SEO tools.',
  },
  'jwt-debugger': {
    title: 'Free JWT Debugger & Decoder Online | SamaXon Tools',
    description: 'Decode and inspect JSON Web Token headers, payloads and expiry in your browser with SamaXon’s free developer tools.',
  },
  'jwt-decoder': {
    title: 'Free JWT Decoder Online | SamaXon Tools',
    description: 'Decode JSON Web Tokens and inspect claims instantly in your browser with SamaXon’s free developer tools.',
  },
  'markdown-to-html': {
    title: 'Free Markdown to HTML Converter Online | SamaXon Tools',
    description: 'Convert Markdown to clean HTML with live preview in SamaXon’s free developer tools suite.',
  },
  'privacy-builder': {
    title: 'Free Website Privacy Policy Builder | SamaXon Tools',
    description: 'Draft a website privacy policy outline for your business with SamaXon’s free planning tools.',
  },
  'regex-tester': {
    title: 'Free Regex Tester Online | SamaXon Tools',
    description: 'Test regular expressions against sample text with match highlighting in SamaXon’s free developer tools.',
  },
  'responsive-tester': {
    title: 'Free Responsive Breakpoint Tester | SamaXon Tools',
    description: 'Preview how a website behaves across responsive breakpoints with SamaXon’s free design and QA tools.',
  },
};

/** Metadata for a tool route, from the existing tool SEO content/catalog. */
export function toolPageMetadata(toolId: string, path: string, titleOverride?: string): Metadata {
  const seo = getToolSeoContent(toolId);
  const catalog = getCatalogToolById(toolId);
  const legacy = LEGACY_TOOL_META[toolId];
  const title =
    titleOverride ||
    seo?.pageTitle || legacy?.title || (catalog ? `Free ${catalog.name} Online | SamaXon Tools` : undefined);
  const description = seo?.metaDescription || legacy?.description || catalog?.description;
  if (!title || !description) {
    return pageMetadata({
      title: '26 Free Web, SEO, PDF, Image & Business Power Tools | SamaXon',
      description:
        'Access 26 curated web utilities for founders, marketers, and developers: Website Analyzer, SEO Audit, Image Compressor, PDF Suite, GST Invoice Generator, and more.',
      path,
    });
  }
  return pageMetadata({
    title,
    description,
    path,
    image: catalog ? `/assets/tools/${toolId}.webp` : undefined,
    imageAlt: seo?.name || catalog?.name || title,
  });
}

export function toolCategoryMetadata(categorySlug: string, path: string): Metadata | null {
  const category = getCategoryBySlug(categorySlug);
  if (!category) return null;
  return pageMetadata({ title: category.seoTitle, description: category.seoDescription, path });
}
