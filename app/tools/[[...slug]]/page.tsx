import type { Metadata } from 'next';
import Tools from '../../../src/views/Tools';

// Covers /tools, /tools/:toolId, /tools/category/:categoryId,
// /tools/:categoryId/:toolId and every /tools/<alias> route from the
// original App.tsx — the Tools page resolves the active tool from the
// pathname itself, and the router shim maps slug -> toolId/categoryId.
export const metadata: Metadata = {
  title: '26 Free Web, SEO, PDF, Image & Business Power Tools | SamaXon',
  description:
    'Access 26 curated web utilities for founders, marketers, and developers: Website Analyzer, SEO Audit, Image Compressor, PDF Suite, GST Invoice Generator, and more.',
  alternates: { canonical: 'https://samaxon.site/tools' },
};

export default function Page() {
  return <Tools />;
}
