import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Lock,
  ChevronRight,
} from 'lucide-react';
import {
  ToolCategory,
  getAllCategories,
  getToolsForCategory,
  generateCategoryBreadcrumbSchema,
  generateCategoryCollectionSchema,
} from '../../data/toolsCatalog';
import SEO from '../SEO';
import { ToolCard } from './common/ToolCard';

interface CategoryDetailViewProps {
  category: ToolCategory;
}

export const CategoryDetailView: React.FC<CategoryDetailViewProps> = ({ category }) => {
  const tools = getToolsForCategory(category.id);
  const allCategories = getAllCategories();
  const otherCategories = allCategories.filter((c) => c.id !== category.id);

  const breadcrumbSchema = generateCategoryBreadcrumbSchema(category);
  const collectionSchema = generateCategoryCollectionSchema(category, tools);

  return (
    <div className="min-h-screen bg-[#EEF0F4] text-[#171A24] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <SEO
        title={category.seoTitle}
        description={category.seoDescription}
        canonicalPath={`/tools/category/${category.slug}`}
        keywords={category.seoKeywords}
        schemas={[breadcrumbSchema, collectionSchema]}
      />

      <div className="max-w-7xl mx-auto space-y-10">
        {/* Navigation Breadcrumbs & Back Action */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5B6475] overflow-x-auto py-1"
          >
            <Link to="/" className="hover:text-[#171A24] transition-colors shrink-0">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
            <Link
              to="/tools"
              className="hover:text-[#171A24] font-bold text-[#6355E8] transition-colors shrink-0"
            >
              Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C95A6] shrink-0" />
            <span className="font-bold text-[#171A24] shrink-0">{category.name}</span>
          </nav>

          <Link
            to="/tools"
            className="soft-pill-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-bold shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>Back to All Tools</span>
          </Link>
        </div>

        {/* Category Header Banner */}
        <header className="soft-bento-card p-6 sm:p-10 relative overflow-hidden">
          <div className="relative z-10 max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#6355E8] text-xs font-mono font-bold uppercase tracking-wider border border-slate-900/[0.06]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Category Suite</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#171A24] text-xs font-mono font-bold border border-slate-900/[0.06]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                {tools.length} Practical {tools.length === 1 ? 'Tool' : 'Tools'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#10B981]/10 text-xs font-mono font-bold text-[#059669]">
                <Lock className="w-3 h-3" />
                <span>100% Client-Side Privacy</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#171A24] tracking-tight">
              {category.name}
            </h1>

            <p className="text-base text-[#5B6475] leading-relaxed max-w-3xl">
              {category.shortDescription}
            </p>

            <p className="text-xs sm:text-sm text-[#8C95A6] leading-relaxed max-w-3xl pt-1">
              {category.purpose}
            </p>
          </div>
        </header>

        {/* Tools Grid Section */}
        <section aria-labelledby="category-tools-heading" className="space-y-6">
          <div>
            <h2
              id="category-tools-heading"
              className="text-xl sm:text-2xl font-bold font-display text-[#171A24]"
            >
              Available Tools in {category.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6475] mt-1">
              Select any tool below to launch it immediately in your local browser workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>

        {/* Related Categories Navigation */}
        <section
          aria-labelledby="other-categories-heading"
          className="pt-8 border-t border-slate-900/[0.06] space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2
              id="other-categories-heading"
              className="text-lg sm:text-xl font-bold font-display text-[#171A24]"
            >
              Explore Other Categories
            </h2>
            <Link
              to="/tools"
              className="text-xs font-bold text-[#6355E8] hover:underline inline-flex items-center gap-1"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {otherCategories.map((otherCat) => (
              <Link
                key={otherCat.id}
                to={`/tools/category/${otherCat.slug}`}
                className="soft-card-elevated p-4 flex items-center justify-between group transition-all hover:-translate-y-0.5"
              >
                <div>
                  <h3 className="text-sm font-bold font-display text-[#171A24] group-hover:text-[#6355E8] transition-colors">
                    {otherCat.name}
                  </h3>
                  <p className="text-xs text-[#8C95A6] mt-0.5">
                    {otherCat.toolIds.length} Tools Available
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8C95A6] group-hover:text-[#6355E8] group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>
        </section>

        {/* Compact SEO & Educational Footnote */}
        <footer className="soft-bento-card p-6 sm:p-8 text-xs text-[#5B6475] space-y-2.5">
          <div className="flex items-center gap-2 text-[#6355E8] font-mono font-bold uppercase tracking-wider text-[11px]">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            <span>Zero Server Footprint &amp; Client-Side Privacy Guarantee</span>
          </div>
          <p className="leading-relaxed">
            All tools in the <strong className="text-[#171A24]">{category.name}</strong> category
            operate directly inside your browser using modern WebAssembly, Canvas API, and HTML5
            sandbox architectures. Your files, documents, code payloads, and credentials never leave
            your device.
          </p>
        </footer>
      </div>
    </div>
  );
};
