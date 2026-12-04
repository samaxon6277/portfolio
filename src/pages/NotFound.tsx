import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Compass, MessageSquare } from 'lucide-react';
import SEO from '../components/SEO';
import { getAllCatalogTools } from '../data/toolsCatalog';

export default function NotFound() {
  const totalToolsCount = getAllCatalogTools().length;
  return (
    <div
      className="bg-[#EEF0F4] min-h-screen pt-28 pb-20 flex items-center justify-center"
      id="not-found-page"
    >
      <SEO
        title="404: Page Not Found | SamaXon Digital Solutions"
        description="The requested page could not be found on SamaXon Digital Solutions."
        canonicalPath="/404"
        noindex={true}
      />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full">
        <div className="bento-surface p-8 sm:p-12 text-center space-y-6">
          <div className="inline-flex items-center gap-2 soft-pill-inset px-4 py-1.5 text-[12px] font-semibold text-[#6355E8]">
            <span>404 &middot; Page Not Found</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-6xl sm:text-7xl font-bold text-[#171A24] tracking-tight">
              404
            </h1>
            <h2 className="text-2xl font-bold text-[#171A24]">
              We couldn&rsquo;t find that page.
            </h2>
            <p className="text-[15px] text-[#5B6475] max-w-md mx-auto leading-relaxed">
              The link you followed may have moved or no longer exists. Use one of the quick paths below to continue.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/" className="soft-cta-dark px-6 py-3 text-[14px]" id="not-found-home-btn">
              <Home className="w-4 h-4" strokeWidth={2} />
              <span>Back to Home</span>
            </Link>

            <Link
              to="/services"
              className="soft-pill px-5 py-3 text-[14px]"
              id="not-found-services-btn"
            >
              <Compass className="w-4 h-4 text-[#6355E8]" strokeWidth={1.9} />
              <span>Explore Services</span>
            </Link>

            <Link
              to="/tools"
              className="soft-pill px-5 py-3 text-[14px]"
              id="not-found-contact-btn"
            >
              <MessageSquare className="w-4 h-4 text-[#10B981]" strokeWidth={1.9} />
              <span>{totalToolsCount} Free Tools</span>
            </Link>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6475] hover:text-[#171A24] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
