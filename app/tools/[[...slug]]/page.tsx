import type { Metadata } from 'next';
import Tools from '../../../src/views/Tools';
import { pageMetadata, toolCategoryMetadata, toolPageMetadata } from '../../_lib/page-metadata';
import { getAllCatalogTools, getAllCategories, getCatalogToolById } from '../../../src/data/toolsCatalog';

// Covers /tools, /tools/:toolId, /tools/category/:categoryId,
// /tools/:categoryId/:toolId and every /tools/<alias> route from the
// original App.tsx — the Tools page resolves the active tool from the
// pathname itself, and the router shim maps slug -> toolId/categoryId.
// Metadata is per-tool/category with a self-canonical (previously every
// tool page canonicalised to /tools with the overview title).

const OVERVIEW = {
  title: '26 Free Web, SEO, PDF, Image & Business Power Tools | SamaXon',
  description:
    'Access 26 curated web utilities for founders, marketers, and developers: Website Analyzer, SEO Audit, Image Compressor, PDF Suite, GST Invoice Generator, and more.',
};

/** /tools/<alias> segments the Tools view resolves to a live tool. */
const TOOL_ALIASES: Record<string, string> = {
  favicon: 'favicon-generator',
  'app-icon-generator': 'favicon-generator',
  'svg-minifier': 'svg-optimizer',
  'whatsapp-link': 'whatsapp-link-generator',
  'whatsapp-qr': 'whatsapp-link-generator',
  'color-contrast': 'color-contrast-checker',
  'contrast-checker': 'color-contrast-checker',
  'launch-readiness': 'website-launch-readiness',
  'project-scope': 'website-project-scope-builder',
  'open-graph': 'open-graph-preview-designer',
  'pdf-to-word': 'pdf-to-word-converter',
  password: 'password-generator',
  wordcount: 'word-counter',
  'json-formatter': 'json-formatter-validator',
  'json-validator': 'json-formatter-validator',
  'utm-builder': 'utm-campaign-url-builder',
  'seo-audit': 'website-seo-audit',
  'speed-checker': 'website-speed-checker',
  'project-brief': 'website-project-brief',
  'website-roi': 'roi-calculator',
  'qr-code': 'qr-generator',
  'name-generator': 'business-name-generator',
  invoice: 'invoice-generator',
  'image-compressor': 'compressor',
  'aeo-geo-research': 'seo-geo-aeo-research',
};

export function generateStaticParams(): { slug?: string[] }[] {
  const params: { slug?: string[] }[] = [{ slug: [] }];
  for (const category of getAllCategories()) {
    params.push({ slug: ['category', category.slug] });
  }
  for (const tool of getAllCatalogTools()) {
    params.push({ slug: [tool.id] });
    params.push({ slug: [tool.categoryId, tool.id] });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug = [] } = await params;
  const path = slug.length > 0 ? `/tools/${slug.join('/')}` : '/tools';

  if (slug.length === 0) {
    return pageMetadata({ ...OVERVIEW, path: '/tools' });
  }
  if (slug[0] === 'category' && slug[1]) {
    return toolCategoryMetadata(slug[1], path) ?? pageMetadata({ ...OVERVIEW, path: '/tools' });
  }
  // /tools/:categoryId/:toolId — tool is the last segment; /tools/:toolId likewise.
  const last = slug[slug.length - 1];
  const toolId = getCatalogToolById(last) ? last : TOOL_ALIASES[last] || last;
  if (getCatalogToolById(toolId) || slug.length === 1) {
    // Known tool (or a legacy/removed alias with curated metadata):
    // own title/description and a self-canonical for this exact URL.
    return toolPageMetadata(toolId, path);
  }
  return pageMetadata({ ...OVERVIEW, path: '/tools' });
}

export default function Page() {
  return <Tools />;
}
