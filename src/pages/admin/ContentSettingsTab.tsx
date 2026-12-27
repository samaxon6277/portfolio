import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderEdit, Sparkles, Check, Trash2, Plus, Edit2, Copy, Globe, EyeOff, Info, Award, FileText,
  Smartphone, X, Link as LinkIcon
} from 'lucide-react';
import { Service, PortfolioProject, Testimonial, BlogPost, PricingPlan } from '../../types';
import { DEFAULT_PRICING } from '../../utils/defaultData';
import { getStoredPricingPlans, fetchPricingPlansFromSupabase, savePricingPlansEverywhere } from '../../utils/useLiveSiteData';
import { PageSectionContent, WebsiteSettings } from '../../utils/mockAdminData';
import { compressImage, cropAndCompressImage } from '../../utils/imageCompressor';
import CustomSelect from '../../components/CustomSelect';
import { useCustomUi } from '../../context/CustomUiContext';

function SmartAdminThumbnail({ src, alt }: { src: string; alt: string }) {
  const [isPortrait, setIsPortrait] = useState<boolean>(false);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalHeight > naturalWidth * 1.05) {
      setIsPortrait(true);
    } else {
      setIsPortrait(false);
    }
  };

  return (
    <div className={`w-full rounded-xl overflow-hidden border border-[#D6B46A]/10 mb-3 transition-all duration-300 ${
      isPortrait
        ? 'aspect-[3/4] h-60 mx-auto'
        : 'aspect-[16/10] h-32'
    }`}>
      <img src={src} className="w-full h-full object-cover" alt={alt} onLoad={handleLoad} />
    </div>
  );
}

interface ContentSettingsTabProps {
  initialSubTab?: 'services' | 'portfolio' | 'testimonials' | 'pages' | 'blog' | 'legal' | 'pricing';
  onSubTabChange?: (tab: 'services' | 'portfolio' | 'testimonials' | 'pages' | 'blog' | 'legal' | 'pricing') => void;
  services: Service[];
  portfolioProjects: PortfolioProject[];
  testimonials: Testimonial[];
  pageSections: PageSectionContent[];
  blogs: BlogPost[];
  legalPages: any;
  onUpdateServices: (items: Service[]) => void;
  onUpdatePortfolio: (items: PortfolioProject[]) => void;
  onUpdateTestimonials: (items: Testimonial[]) => void;
  onUpdatePageSections: (items: PageSectionContent[]) => void;
  onUpdateBlogs: (items: BlogPost[]) => void;
  onUpdateLegalPages: (pages: any) => void;
}

export default function ContentSettingsTab({
  initialSubTab = 'services',
  onSubTabChange,
  services, portfolioProjects, testimonials, pageSections, blogs, legalPages,
  onUpdateServices, onUpdatePortfolio, onUpdateTestimonials, onUpdatePageSections, onUpdateBlogs, onUpdateLegalPages
}: ContentSettingsTabProps) {
  const { showToast, showConfirm, showPrompt } = useCustomUi();
  const [subTab, setSubTab] = useState<'services' | 'portfolio' | 'testimonials' | 'pages' | 'blog' | 'legal' | 'pricing'>(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const changeSubTab = (tab: 'services' | 'portfolio' | 'testimonials' | 'pages' | 'blog' | 'legal' | 'pricing') => {
    setSubTab(tab);
    if (onSubTabChange) {
      onSubTabChange(tab);
    }
  };

  // Unified editing entity modals tracker
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [editingSection, setEditingSection] = useState<PageSectionContent | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);

  // States for pricing plans loaded from localStorage
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);

  useEffect(() => {
    let active = true;
    setPricingPlans(getStoredPricingPlans());
    fetchPricingPlansFromSupabase().then((remote) => {
      if (active && Array.isArray(remote) && remote.length > 0) {
        setPricingPlans(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSavePricingPlans = async (updatedPlans: PricingPlan[]) => {
    setPricingPlans(updatedPlans);
    const res = await savePricingPlansEverywhere(updatedPlans);
    if (res.savedToServer) {
      showToast('Pricing plans saved to Supabase!', 'success');
    } else {
      showToast(res.errorMessage || 'Could not save pricing plans to Supabase.', 'error');
    }
  };

  // States for thumbnail uploading & category tracking
  const [portfolioCategory, setPortfolioCategory] = useState<string>('all');
  
  // Custom aspect-ratio image cropper states
  const [rawUploadedImage, setRawUploadedImage] = useState<string | null>(null);
  const [selectedCropRatio, setSelectedCropRatio] = useState<'16:9' | '9:16' | '3:4' | '1:1' | 'original'>('16:9');
  const [isProcessingCrop, setIsProcessingCrop] = useState<boolean>(false);
  const [editingImageIsPortrait, setEditingImageIsPortrait] = useState<boolean>(false);
  
  // Create entity templates
  const handleAddService = () => {
    const newSrv: Service = {
      id: `srv-${Date.now()}`,
      title: 'Custom Web System',
      headline: 'High-Speed Engineering Discipline',
      category: 'websites',
      painPoint: 'Slow legacy workflows and low mobile conversion.',
      solutionCopy: 'Custom React & TypeScript architecture with 48-hour live working demo.',
      deliverables: ['48-Hour Live Prototype', 'Lighthouse 95+ Core Web Vitals', '100% Source Code Ownership'],
      ctaText: 'Request 48h Demo',
      benefitPoints: ['Zero page-builder bloat', 'Direct WhatsApp & CRM routing']
    };
    onUpdateServices([newSrv, ...services]);
  };

  const handleDuplicateService = (srv: Service) => {
    const dup: Service = {
      ...srv,
      id: `srv-${Date.now()}`,
      title: `${srv.title} (Copy)`
    };
    onUpdateServices([dup, ...services]);
  };

  const handleDeleteService = (srvId: string) => {
    showConfirm({
      title: 'Delete Service Entry?',
      message: 'Are you sure you want to delete this service discipline from the public capabilities grid?',
      confirmText: 'Yes, Delete',
      onConfirm: () => {
        onUpdateServices(services.filter(s => s.id !== srvId));
        showToast('Service deleted successfully.', 'success');
      }
    });
  };

  const handleAddProject = (
    category:
      | 'websites'
      | 'web-apps'
      | 'concept-demos'
      | 'apps'
      | 'brand-identity'
      | 'graphics'
      | 'automations'
      | 'bots'
      | 'admin-ready' = 'websites'
  ) => {
    let type = 'Custom Web Platform';
    let title = 'New Website Case Study';
    if (category === 'web-apps' || category === 'apps') {
      type = 'Full-Stack Web Application';
      title = 'New Web App Case Study';
    }
    if (category === 'concept-demos') {
      type = 'Interactive Concept Build';
      title = 'New Concept Demo';
    }
    if (category === 'automations') {
      type = 'Automated Workflow Pipeline';
      title = 'New Automation Case Study';
    }

    const newProj: PortfolioProject = {
      id: `proj-${Date.now()}`,
      title: title,
      type: type,
      sector: type,
      statusLabel: category === 'concept-demos' ? 'Concept Build' : 'Live Demo',
      category: category,
      problem: 'Manual workflow bottlenecks and slow mobile pages reduced conversion.',
      solution: 'Engineered a fast React application with interactive calculators and instant WhatsApp routing.',
      result: 'Sub-second mobile load times and direct inquiry capture.',
      highlights: [
        'Sub-second mobile page load',
        'Custom React & TypeScript architecture',
      ],
      techStack: ['React', 'TypeScript', 'Tailwind CSS'],
      liveUrl: '',
      visualTag: category,
      accentColor: '#6355E8'
    };
    onUpdatePortfolio([newProj, ...portfolioProjects]);
    setEditingProject(newProj);
  };

  const handleDeleteProject = (projId: string) => {
    showConfirm({
      title: 'Delete Case Study?',
      message: 'Are you sure you want to remove this project from the portfolio showcase?',
      confirmText: 'Delete Case Study',
      onConfirm: () => {
        onUpdatePortfolio(portfolioProjects.filter(p => p.id !== projId));
        showToast('Case study removed successfully.', 'success');
      }
    });
  };

  const handleAddTestimonial = () => {
    const newTest: Testimonial = {
      id: `test-${Date.now()}`,
      quote: 'SamaXon delivered our clickable 48-hour live prototype ahead of schedule and connected every inquiry directly to our WhatsApp and admin dashboard.',
      author: 'Verified Client',
      role: 'Founder',
      company: 'Delhi-NCR Business',
      founderNote: true
    };
    onUpdateTestimonials([newTest, ...testimonials]);
  };

  const handleDeleteTestimonial = (testId: string) => {
    showConfirm({
      title: 'Delete Client Review?',
      message: 'Remove this client review from the testimonials section?',
      confirmText: 'Remove Quote',
      onConfirm: () => {
        onUpdateTestimonials(testimonials.filter(t => t.id !== testId));
        showToast('Client review removed.', 'success');
      }
    });
  };

  const handleAddBlog = () => {
    const newBlog: BlogPost = {
      id: `blog-${Date.now()}`,
      title: 'How Sub-Second Mobile Load Times Improve High-Intent Lead Conversion',
      excerpt: 'Pre-rendered React architectures and clean Soft-3D interfaces outperform bloated page builders.',
      content: 'Modern buyers evaluate your operational credibility within the first two seconds of landing on your site...',
      author: 'Salman Khan · SamaXon Engineering',
      publishedAt: 'May 23, 2026',
      readTime: '5 min read'
    };
    onUpdateBlogs([newBlog, ...blogs]);
  };

  const handleDeleteBlog = (blogId: string) => {
    showConfirm({
      title: 'Delete Insight Post?',
      message: 'Are you sure you want to delete this article permanently?',
      confirmText: 'Delete Post',
      onConfirm: () => {
        onUpdateBlogs(blogs.filter(b => b.id !== blogId));
        showToast('Insight article deleted.', 'success');
      }
    });
  };

  const handleThumbnailFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setRawUploadedImage(reader.result);
          if (editingProject) {
            const cat = editingProject.category;
            if (cat === 'apps' || cat === 'bots') {
              setSelectedCropRatio('3:4');
            } else {
              setSelectedCropRatio('16:9');
            }
          } else {
            setSelectedCropRatio('16:9');
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCrop = async () => {
    if (!rawUploadedImage || !editingProject) return;
    setIsProcessingCrop(true);
    try {
      const croppedBase64 = await cropAndCompressImage(rawUploadedImage, selectedCropRatio, 1920, 0.95);
      setEditingProject({
        ...editingProject,
        thumbnailUrl: croppedBase64
      });
      setRawUploadedImage(null);
    } catch (err) {
      console.warn('Error processing high-res crop client-side:', err);
    } finally {
      setIsProcessingCrop(false);
    }
  };

  const handleServiceImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingService) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (typeof reader.result === 'string') {
        const compressed = await compressImage(reader.result, 1280, 0.88);
        setEditingService((prev) => (prev ? { ...prev, image: compressed } : prev));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleThumbnailUrlSubmit = () => {
    showPrompt({
      title: 'Thumbnail Image URL',
      message: 'Enter thumbnail image URL (HTTPS or /assets/...):',
      placeholder: '/assets/work/kasauli-crest-retreat.webp',
      confirmText: 'Set Thumbnail',
      onConfirm: (url) => {
        if (url.trim() && editingProject) {
          setEditingProject({ ...editingProject, thumbnailUrl: url.trim() });
        }
      }
    });
  };

  return (
    <div className="space-y-6" id="content-settings-manager">
      {/* Tab Header block */}
      <div className="s3d-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase text-[#4F46E5] tracking-widest font-bold">Studio Content Management</span>
          <h2 className="font-display text-2xl font-extrabold text-[#14171F] tracking-tight mt-0.5">Website Content Manager</h2>
        </div>
        
        {/* Sub-navigation controls touch-scrollable rail */}
        <div className="relative max-w-full overflow-x-auto scrollbar-none py-1">
          <div className="flex flex-nowrap items-center bg-[#E9ECF1] shadow-[var(--shadow-recessed)] p-1.5 rounded-2xl text-xs font-semibold gap-1 whitespace-nowrap" id="content-sub-navigator">
            {[
              { id: 'services', label: `Core Services (${services.length})` },
              { id: 'portfolio', label: 'Portfolio' },
              { id: 'pricing', label: 'Pricing Plans' },
              { id: 'testimonials', label: 'Client Reviews' },
              { id: 'pages', label: 'Page Copy' },
              { id: 'blog', label: 'Insights Blog' },
              { id: 'legal', label: 'Legal & Policies' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => changeSubTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
                  subTab === tab.id 
                    ? 'bg-white text-[#14171F] shadow-sm border border-white' 
                    : 'text-[#4A5264] hover:text-[#14171F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* --- SERVICES SUB MODE --- */}
      {subTab === 'services' && (
        <div className="space-y-4" id="subtab-services-view">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">Core Engineering Disciplines: {services.length}</span>
            <button 
              onClick={handleAddService}
              className="s3d-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service Discipline
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 text-left items-stretch">
            {services.map(srv => (
              <div key={srv.id} className="bg-white border border-slate-900/[0.08] rounded-[22px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.06)] p-5 gap-4 flex flex-col justify-between h-full">
                <div className="flex-1 flex flex-col">
                  {srv.image && (
                    <div className="w-full aspect-[16/9] rounded-xl overflow-hidden border border-slate-900/[0.06] bg-[#06132E] mb-3">
                      <img src={srv.image} alt={srv.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2 border-b border-[#E2E6EE] pb-3 mb-3">
                    <div className="min-w-0">
                      <h4 className="font-display font-bold text-base text-[#14171F]">{srv.title}</h4>
                      <span className="text-[11px] uppercase font-mono tracking-wider font-bold text-[#4F46E5] block mt-0.5">{srv.category}</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 border border-[#10B981]/20 bg-[#ECFDF5] text-[#059669] rounded-full shrink-0">
                      {srv.priceLabel || 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5264] leading-relaxed mb-3"><strong>Core Deliverables:</strong> {srv.deliverables.join(', ')}</p>
                  <p className="text-xs text-[#14171F]/80 italic mt-auto">“{srv.headline} — {srv.solutionCopy}”</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3.5 border-t border-[#E2E6EE]">
                  <button 
                    type="button"
                    onClick={() => setEditingService(srv)}
                    className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-[#4F46E5]" /> Edit
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleDuplicateService(srv)}
                    title="Duplicate Service Discipline"
                    aria-label={`Duplicate ${srv.title}`}
                    className="px-2.5 py-1.5 bg-[#F6F7FA] hover:bg-[#EEF2FF] border border-slate-900/[0.07] text-[#4A5264] hover:text-[#4F46E5] rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleDeleteService(srv.id)}
                    title="Delete Service Discipline"
                    aria-label={`Delete ${srv.title}`}
                    className="px-2.5 py-1.5 bg-[#F6F7FA] hover:bg-[#FEF2F2] border border-slate-900/[0.07] text-[#5B6475] hover:text-[#DC2626] rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- PORTFOLIO SUB MODE --- */}
      {subTab === 'portfolio' && (
        <div className="space-y-6" id="subtab-portfolio-view">
          <div className="s3d-card p-5 flex flex-wrap items-center justify-between gap-4 text-left">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All Projects' },
                { id: 'websites', label: 'Websites' },
                { id: 'web-apps', label: 'Web Apps' },
                { id: 'concept-demos', label: 'Concept Demos' },
                { id: 'apps', label: 'Mobile Apps' },
                { id: 'automations', label: 'AI & Automations' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setPortfolioCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    portfolioCategory === cat.id
                      ? 's3d-pill-indigo text-white'
                      : 'bg-[#F6F7FA] text-[#4A5264] border border-white hover:text-[#14171F]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => handleAddProject('websites')}
                className="s3d-btn-primary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Case Study
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {portfolioProjects
              .filter(p => portfolioCategory === 'all' || p.category === portfolioCategory)
              .map(proj => (
                <div key={proj.id} className="s3d-card p-5 space-y-4 flex flex-col justify-between transition-all">
                  <div>
                    <div className="flex items-start justify-between border-b border-[#E2E6EE] pb-3 mb-3">
                      <div>
                        <h4 className="font-display font-bold text-sm text-[#14171F]">{proj.title}</h4>
                        <span className="text-[11px] font-mono text-[#7C8598] block mt-0.5">{proj.type}</span>
                      </div>
                      <span className="text-[10px] uppercase font-mono font-bold px-2.5 py-1 bg-[#EEF2FF] text-[#4F46E5] rounded-lg border border-[#4F46E5]/15">
                        {proj.category}
                      </span>
                    </div>

                    {proj.thumbnailUrl && (
                      <SmartAdminThumbnail src={proj.thumbnailUrl} alt={proj.title} />
                    )}

                    <div className="space-y-1.5 text-xs text-[#4A5264]">
                      <p><strong>Problem:</strong> {proj.problem.slice(0, 110)}...</p>
                      <p><strong>Result:</strong> {proj.result}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-[#E2E6EE]">
                    <button 
                      onClick={() => setEditingProject(proj)}
                      className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3 text-[#4F46E5]" /> Edit Case Study
                    </button>
                    <button 
                      onClick={() => handleDeleteProject(proj.id)}
                      aria-label="Delete Case Study"
                      className="p-1.5 bg-[#F6F7FA] hover:bg-[#FEF2F2] border border-white text-[#7C8598] hover:text-[#DC2626] rounded-lg transition-colors cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* --- TESTIMONIALS SUB MODE --- */}
      {subTab === 'testimonials' && (
        <div className="space-y-4" id="subtab-testimonials-view">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">Verified Client Reviews: {testimonials.length}</span>
            <button 
              onClick={handleAddTestimonial}
              className="s3d-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Client Review
            </button>
          </div>

          {testimonials.length === 0 ? (
            <div className="s3d-card p-8 text-center text-xs text-[#5B6475]">
              No fake testimonials loaded. Click "Add Client Review" when you are ready to publish a verified client quote.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              {testimonials.map(t => (
                <div key={t.id} className="s3d-card p-5 space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between border-b border-[#E2E6EE] pb-3 mb-3">
                      <div>
                        <h4 className="font-display font-bold text-sm text-[#14171F]">{t.author}</h4>
                        <span className="text-[11px] text-[#7C8598] font-medium block mt-0.5">{t.role}, {t.company}</span>
                      </div>
                      {t.founderNote && (
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/15 rounded-full">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#4A5264] italic leading-relaxed font-sans">“{t.quote}”</p>
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-[#E2E6EE]">
                    <button 
                      onClick={() => setEditingTestimonial(t)}
                      className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3 text-[#4F46E5]" /> Edit Quote
                    </button>
                    <button 
                      onClick={() => handleDeleteTestimonial(t.id)}
                      aria-label="Delete Testimonial"
                      className="p-1.5 bg-[#F6F7FA] hover:bg-[#FEF2F2] border border-white text-[#7C8598] hover:text-[#DC2626] rounded-lg transition-colors cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* --- PAGES SECTIONS SUB MODE --- */}
      {subTab === 'pages' && (
        <div className="space-y-4 text-left" id="subtab-sections-view">
          <div className="s3d-card p-5 flex items-center gap-3">
            <Info className="w-5 h-5 text-[#4F46E5] shrink-0" />
            <p className="text-xs text-[#4A5264] leading-relaxed">
              Manage public page headlines and copy blocks below. Changes apply immediately across your live studio pages.
            </p>
          </div>

          <div className="s3d-card overflow-hidden">
            <div className="p-4 border-b border-[#E2E6EE] bg-[#F6F7FA] text-xs text-[#5B6475] font-bold">
              Page Section Copy Blocks
            </div>
            <div className="divide-y divide-[#E2E6EE]">
              {pageSections.map(sec => (
                <div key={sec.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F6F7FA]/60 transition-colors">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-[#EEF2FF] border border-[#4F46E5]/20 text-[#4F46E5] text-[10px] font-mono uppercase font-bold rounded-lg">
                        {sec.pageName}
                      </span>
                      <strong className="text-xs text-[#14171F] font-display uppercase tracking-wider">{sec.sectionKey} section</strong>
                    </div>
                    {sec.sectionSubtitle && <p className="text-[11px] text-[#5B6475] font-semibold">{sec.sectionSubtitle}</p>}
                    <h5 className="text-sm font-bold text-[#14171F]">{sec.sectionTitle}</h5>
                    <p className="text-xs text-[#4A5264] line-clamp-2 pr-4">{sec.content}</p>
                  </div>
                  <div>
                    <button 
                      onClick={() => setEditingSection(sec)}
                      className="s3d-btn-secondary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-[#4F46E5]" /> Edit Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- RECENT INSIGHTS BLOG MODE --- */}
      {subTab === 'blog' && (
        <div className="space-y-4" id="subtab-blog-view">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">Published Engineering Insights: {blogs.length}</span>
            <button 
              onClick={handleAddBlog}
              className="s3d-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Draft New Article
            </button>
          </div>

          <div className="s3d-card overflow-hidden text-left">
            <div className="divide-y divide-[#E2E6EE]">
              {blogs.map(post => (
                <div key={post.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-6 hover:bg-[#F6F7FA]/60 transition-colors">
                  <div className="space-y-1.5 max-w-xl">
                    <span className="text-[10px] font-mono uppercase bg-[#E9ECF1] text-[#4A5264] px-2.5 py-0.5 rounded-lg font-bold">
                      {post.readTime}
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#14171F]">{post.title}</h4>
                    <p className="text-xs text-[#4A5264]">{post.excerpt}</p>
                    <span className="text-[11px] text-[#7C8598] block">Published: {post.publishedAt} — by {post.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setEditingBlog(post)}
                      className="s3d-btn-secondary px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3 text-[#4F46E5]" /> Edit Post
                    </button>
                    <button 
                      onClick={() => handleDeleteBlog(post.id)}
                      className="p-2 bg-[#F6F7FA] hover:bg-rose-50 border border-white text-[#7C8598] hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- LEGAL PAGES DISCLOSURES SUB MODE --- */}
      {subTab === 'legal' && (
        <div className="space-y-6 text-left" id="subtab-legal-view">
          <div className="s3d-card p-6 space-y-6">
            <span className="text-xs font-bold text-[#4F46E5] block border-b border-[#E2E6EE] pb-2">Legal &amp; Policy Disclosures</span>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(['privacy', 'terms', 'refund'] as const).map((key) => {
                const item = legalPages[key] || { title: key, lastUpdated: 'March 2026', content: '' };
                return (
                  <div key={key} className="bg-[#F6F7FA] border border-white rounded-2xl p-5 flex flex-col justify-between min-h-[210px] shadow-xs">
                    <div>
                      <h4 className="text-sm font-bold text-[#14171F] font-display">{item.title}</h4>
                      <span className="text-[11px] font-mono text-[#7C8598] block mt-0.5">Updated: {item.lastUpdated}</span>
                      <p className="text-xs text-[#4A5264] mt-3 line-clamp-4 leading-relaxed">{item.content}</p>
                    </div>
                    <button 
                      onClick={() => {
                        showPrompt({
                          title: `Edit ${item.title}`,
                          message: `Update ${item.title} body text:`,
                          defaultValue: item.content,
                          confirmText: 'Save Policy',
                          onConfirm: (nextContent) => {
                            onUpdateLegalPages({
                              ...legalPages,
                              [key]: { ...item, content: nextContent, lastUpdated: 'May 2026' }
                            });
                            showToast(`${item.title} updated.`, 'success');
                          }
                        });
                      }}
                      className="s3d-btn-secondary w-full text-center py-2 text-xs font-semibold mt-4 cursor-pointer"
                    >
                      Edit {item.title}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* --- PRICING PLANS SUB MODE (SYNCED TO ₹15,000 / ₹35,000 / ₹80,000+) --- */}
      {subTab === 'pricing' && (
        <div className="space-y-6 text-left" id="subtab-pricing-view">
          <div className="s3d-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EE] pb-4">
              <div>
                <span className="text-xs font-semibold text-[#4F46E5] block">Public Pricing Tiers (Synced across Home &amp; Pricing)</span>
                <p className="text-xs text-[#5B6475] mt-0.5">Customize your 3 official studio tiers (From ₹15,000 Starter · From ₹35,000 Growth · From ₹80,000 Custom/App).</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSavePricingPlans(DEFAULT_PRICING);
                    showToast('Pricing plans synced to official ₹15k / ₹35k / ₹80k+ studio tiers.', 'success');
                  }}
                  className="s3d-btn-secondary px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  Reset to Official 3 Tiers
                </button>
                <button 
                  onClick={() => {
                    const newPlan: PricingPlan = {
                      id: `price-${Date.now()}`,
                      name: 'Custom Tier',
                      price: 'From ₹15,000',
                      subtitle: 'High-Speed Conversion Website',
                      features: ['48-Hour Live Clickable Demo', 'Tactile Soft-3D Light UI', 'Direct WhatsApp & CRM routing', '100% Source Code Ownership'],
                      popular: false,
                      deliveryTime: '48h Demo · 1–2 Weeks',
                      sortOrder: pricingPlans.length + 1
                    };
                    const updated = [...pricingPlans, newPlan];
                    handleSavePricingPlans(updated);
                    setEditingPlan(newPlan);
                  }}
                  className="s3d-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Pricing Tier
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pricingPlans.map((plan) => (
                <div 
                  key={plan.id} 
                  className={`rounded-2xl p-5 space-y-4 flex flex-col justify-between transition-all relative border ${
                    plan.popular
                      ? 'border-indigo-300 bg-white shadow-[0_14px_30px_-10px_rgba(79,70,229,0.15)]'
                      : 'border-white bg-[#F6F7FA] shadow-xs'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 bg-[#E9ECF1] rounded-lg text-[#4A5264]">
                        Tier 0{plan.sortOrder}
                      </span>
                      {plan.popular && (
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold">
                          Most Popular
                        </span>
                      )}
                    </div>

                    {plan.eyebrow && (
                      <div className="text-[11px] font-semibold text-[#4F46E5]">{plan.eyebrow}</div>
                    )}
                    <h4 className="font-display font-bold text-base text-[#14171F]">{plan.name}</h4>
                    <div className="text-xl font-display font-extrabold text-[#4F46E5]">
                      {plan.price}
                    </div>
                    {plan.priceRange && (
                      <p className="text-[11.5px] font-semibold text-[#4A5264]">{plan.priceRange}</p>
                    )}
                    <p className="text-xs text-[#5B6475] font-medium">{plan.deliveryTime}</p>
                    <p className="text-xs text-[#4A5264] leading-relaxed">{plan.subtitle}</p>

                    <div className="border-t border-[#E2E6EE] pt-3 mt-2 space-y-1.5">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-[#4F46E5] font-bold block mb-1">Included Deliverables:</span>
                      {plan.features.map((feat, fi) => (
                        <div key={fi} className="flex gap-2 items-start text-xs text-[#4A5264]">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#E2E6EE] pt-3.5 mt-2">
                    <button 
                      onClick={() => setEditingPlan(plan)}
                      className="s3d-btn-secondary px-3.5 py-1.5 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Edit Tier
                    </button>
                    <button 
                      onClick={() => {
                        showConfirm({
                          title: 'Remove Pricing Package?',
                          message: `Delete the "${plan.name}" pricing tier?`,
                          confirmText: 'Yes, Delete',
                          onConfirm: () => {
                            const updated = pricingPlans.filter(p => p.id !== plan.id);
                            handleSavePricingPlans(updated);
                            showToast('Pricing package deleted.', 'success');
                          }
                        });
                      }}
                      className="p-2 bg-white hover:bg-rose-50 border border-slate-200/70 text-[#7C8598] hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT MODAL OVERLAYS DIRECT CONTROLS --- */}
      <AnimatePresence>
        {/* EDITING SERVICE MODAL */}
        {editingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setEditingService(null)} className="fixed inset-0 bg-slate-950/40" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white border border-white rounded-3xl p-6 w-full max-w-2xl shadow-2xl space-y-4 text-left my-8 z-10">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <h4 className="font-display font-bold text-base text-[#14171F]">Update Service Discipline</h4>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-3.5 text-xs max-h-[65vh] overflow-y-auto pr-1">
                {/* Service Image Upload + URL */}
                <div className="space-y-2 border border-[#E2E6EE] bg-[#F6F7FA] p-3.5 rounded-2xl">
                  <span className="text-xs font-semibold text-[#4F46E5] block">Service Cover Image</span>
                  {editingService.image && (
                    <div className="relative w-full aspect-[16/9] max-h-40 rounded-xl overflow-hidden border border-slate-200 bg-[#06132E]">
                      <img src={editingService.image} alt={editingService.title} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setEditingService({ ...editingService, image: '' })}
                        className="absolute top-2 right-2 px-2.5 py-1 bg-rose-600 text-white text-[11px] font-semibold rounded-lg shadow hover:bg-rose-700 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editingService.image || ''}
                      onChange={e => setEditingService({ ...editingService, image: e.target.value })}
                      placeholder="/assets/services/... or https://..."
                      className="s3d-input sm:col-span-2 w-full px-3 py-2"
                    />
                    <label className="s3d-btn-secondary px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap">
                      <span>Upload Image</span>
                      <input type="file" accept="image/*" onChange={handleServiceImageFileChange} className="sr-only" />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Service Title</label>
                    <input type="text" value={editingService.title} onChange={e => setEditingService({ ...editingService, title: e.target.value })} className="s3d-input w-full px-3.5 py-2" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Category</label>
                    <CustomSelect
                      value={editingService.category || 'Build'}
                      onChange={val => setEditingService({ ...editingService, category: val })}
                      options={[
                        { value: 'Build', label: 'Build' },
                        { value: 'Design', label: 'Design' },
                        { value: 'Automate', label: 'Automate' },
                        { value: 'Grow & Audit', label: 'Grow & Audit' },
                        { value: 'End-to-End', label: 'End-to-End' },
                      ]}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Headline / Card Benefit</label>
                  <input type="text" value={editingService.headline} onChange={e => setEditingService({ ...editingService, headline: e.target.value })} className="s3d-input w-full px-3.5 py-2" />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Client Pain Point / Best For</label>
                  <input type="text" value={editingService.painPoint} onChange={e => setEditingService({ ...editingService, painPoint: e.target.value })} className="s3d-input w-full px-3.5 py-2" />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Description / SamaXon Solution</label>
                  <textarea rows={2} value={editingService.solutionCopy} onChange={e => setEditingService({ ...editingService, solutionCopy: e.target.value })} className="s3d-input w-full px-3.5 py-2 outline-none" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Price Label</label>
                    <input
                      type="text"
                      value={editingService.priceLabel || ''}
                      onChange={e => setEditingService({ ...editingService, priceLabel: e.target.value })}
                      placeholder="From ₹15,000"
                      className="s3d-input w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Price Note</label>
                    <input
                      type="text"
                      value={editingService.priceNote || ''}
                      onChange={e => setEditingService({ ...editingService, priceNote: e.target.value })}
                      placeholder="Optional note"
                      className="s3d-input w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Delivery Timeline</label>
                    <input
                      type="text"
                      value={editingService.timeline || ''}
                      onChange={e => setEditingService({ ...editingService, timeline: e.target.value })}
                      placeholder="7–10 days"
                      className="s3d-input w-full px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">CTA Button Label</label>
                    <input
                      type="text"
                      value={editingService.ctaText || ''}
                      onChange={e => setEditingService({ ...editingService, ctaText: e.target.value })}
                      placeholder="Request 48h Demo"
                      className="s3d-input w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">CTA Link</label>
                    <input
                      type="text"
                      value={editingService.ctaUrl || ''}
                      onChange={e => setEditingService({ ...editingService, ctaUrl: e.target.value })}
                      placeholder="/contact?service=..."
                      className="s3d-input w-full px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Deliverables (one per line)</label>
                  <textarea
                    rows={4}
                    value={(editingService.deliverables || []).join('\n')}
                    onChange={e =>
                      setEditingService({
                        ...editingService,
                        deliverables: e.target.value.split('\n').map(line => line.trim()).filter(Boolean),
                      })
                    }
                    placeholder="48-Hour Live Prototype"
                    className="s3d-input w-full px-3.5 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E6EE]">
                <button type="button" onClick={() => setEditingService(null)} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button type="button" onClick={() => {
                  onUpdateServices(services.map(s => s.id === editingService.id ? editingService : s));
                  setEditingService(null);
                }} className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer">Save Changes</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* EDITING PRICING PLAN MODAL */}
        {editingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setEditingPlan(null)} className="fixed inset-0 bg-slate-950/40" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white border border-white rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 text-left my-8 z-10">
              <h4 className="font-display font-bold text-base text-[#14171F]">Update Pricing Tier</h4>
              
              <div className="space-y-3 text-xs max-h-[60vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Tier Name</label>
                    <input type="text" value={editingPlan.name} onChange={e => setEditingPlan({ ...editingPlan, name: e.target.value })} className="s3d-input w-full px-3 py-2" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Price Label</label>
                    <input type="text" value={editingPlan.price} onChange={e => setEditingPlan({ ...editingPlan, price: e.target.value })} className="s3d-input w-full px-3 py-2" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Homepage Eyebrow Label</label>
                    <input type="text" value={editingPlan.eyebrow || ''} onChange={e => setEditingPlan({ ...editingPlan, eyebrow: e.target.value })} placeholder="e.g. Growing Businesses" className="s3d-input w-full px-3 py-2" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Typical Range</label>
                    <input type="text" value={editingPlan.priceRange || ''} onChange={e => setEditingPlan({ ...editingPlan, priceRange: e.target.value })} placeholder="e.g. Typical range: ₹35,000 – ₹75,000" className="s3d-input w-full px-3 py-2" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Subtitle</label>
                  <input type="text" value={editingPlan.subtitle} onChange={e => setEditingPlan({ ...editingPlan, subtitle: e.target.value })} className="s3d-input w-full px-3 py-2" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Delivery Timeline</label>
                    <input type="text" value={editingPlan.deliveryTime} onChange={e => setEditingPlan({ ...editingPlan, deliveryTime: e.target.value })} className="s3d-input w-full px-3 py-2" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Sort Order</label>
                    <input type="number" value={editingPlan.sortOrder} onChange={e => setEditingPlan({ ...editingPlan, sortOrder: parseInt(e.target.value) || 1 })} className="s3d-input w-full px-3 py-2" />
                  </div>
                </div>

                <div className="py-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingPlan({ ...editingPlan, popular: !editingPlan.popular })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      editingPlan.popular
                        ? 'bg-[#EEF2FF] border-[#4F46E5]/30 text-[#4F46E5]'
                        : 'bg-[#F6F7FA] border-white text-[#4A5264]'
                    }`}
                  >
                    <span className="text-xs font-semibold">
                      Mark as Most Popular Tier
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      editingPlan.popular ? 'bg-[#4F46E5] text-white' : 'bg-[#E9ECF1] text-[#7C8598]'
                    }`}>
                      {editingPlan.popular ? 'Featured' : 'Standard'}
                    </span>
                  </button>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Included Features (One per line)</label>
                  <textarea 
                    rows={5} 
                    value={editingPlan.features.join('\n')} 
                    onChange={e => setEditingPlan({ ...editingPlan, features: e.target.value.split('\n').filter(Boolean) })} 
                    className="s3d-input w-full px-3 py-2 font-sans text-xs outline-none"
                    placeholder="Enter one feature statement per line"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E6EE]">
                <button onClick={() => setEditingPlan(null)} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button 
                  onClick={() => {
                    const updated = pricingPlans.map(p => p.id === editingPlan.id ? editingPlan : p);
                    handleSavePricingPlans(updated);
                    setEditingPlan(null);
                    showToast('Pricing tier saved!', 'success');
                  }} 
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  Save Pricing Tier
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* EDITING OUTCOME PORTFOLIO MODAL */}
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setEditingProject(null)} className="fixed inset-0 bg-slate-950/40" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white border border-white rounded-3xl p-6 w-full max-w-2xl shadow-2xl space-y-4 text-left my-8 z-10">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <h4 className="font-display font-bold text-base text-[#14171F]">Update Portfolio Case Study</h4>
                <button 
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-3.5 text-xs max-h-[65vh] overflow-y-auto pr-1">
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Project Name</label>
                  <input type="text" value={editingProject.title} onChange={e => setEditingProject({ ...editingProject, title: e.target.value })} className="s3d-input w-full px-3 py-2" />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Sector / Type</label>
                    <input
                      type="text"
                      value={editingProject.sector || editingProject.type}
                      onChange={e => setEditingProject({ ...editingProject, sector: e.target.value, type: e.target.value })}
                      className="s3d-input w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Category</label>
                    <CustomSelect 
                      value={editingProject.category} 
                      onChange={val => setEditingProject({ ...editingProject, category: val as any })}
                      options={[
                        { value: 'websites', label: 'Websites' },
                        { value: 'web-apps', label: 'Web Apps' },
                        { value: 'concept-demos', label: 'Concept Demos' },
                        { value: 'apps', label: 'Mobile Apps' },
                        { value: 'automations', label: 'AI & Automations' }
                      ]}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Status Label</label>
                    <CustomSelect
                      value={editingProject.statusLabel || 'Concept Build'}
                      onChange={val => setEditingProject({ ...editingProject, statusLabel: val as PortfolioProject['statusLabel'] })}
                      options={[
                        { value: 'Live Demo', label: 'Live Demo' },
                        { value: 'Concept Build', label: 'Concept Build' },
                        { value: 'Client Deployment', label: 'Client Deployment' },
                      ]}
                    />
                  </div>
                </div>

                {/* --- IMAGE THUMBNAIL UPLOADER + URL --- */}
                <div className="space-y-2.5 border border-[#E2E6EE] bg-[#F6F7FA] p-3.5 rounded-2xl">
                  <span className="text-xs font-semibold text-[#4F46E5] block">Project Showcase Image</span>
                  
                  {editingProject.thumbnailUrl ? (
                    <div className="space-y-2">
                      <div className={`relative rounded-xl overflow-hidden border border-slate-200 group transition-all duration-300 ${
                        editingImageIsPortrait
                          ? 'aspect-[3/4] h-60 mx-auto'
                          : 'aspect-[16/9] h-40 w-full'
                      }`}>
                        <img 
                          src={editingProject.thumbnailUrl} 
                          alt="Cover Preview" 
                          className="w-full h-full object-cover" 
                          onLoad={e => setEditingImageIsPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05)} 
                        />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <label className="px-3 py-1.5 bg-white text-[#14171F] text-xs font-semibold rounded-lg shadow hover:bg-slate-100 transition-colors cursor-pointer">
                            Replace
                            <input type="file" accept="image/*" onChange={handleThumbnailFileChange} className="sr-only" />
                          </label>
                          <button 
                            type="button" 
                            onClick={() => setEditingProject({ ...editingProject, thumbnailUrl: undefined })}
                            className="px-3 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-lg shadow hover:bg-rose-700 transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      <label className="border border-dashed border-indigo-300 hover:border-indigo-500 bg-white rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors group">
                        <Smartphone className="w-6 h-6 text-[#4F46E5] mb-1" />
                        <span className="text-xs font-bold text-[#14171F]">Upload mockup screenshot</span>
                        <span className="text-[11px] text-[#7C8598]">Click to browse local image (with crop assistant)</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleThumbnailFileChange} 
                          className="sr-only" 
                        />
                      </label>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editingProject.thumbnailUrl || ''}
                      onChange={e => setEditingProject({ ...editingProject, thumbnailUrl: e.target.value })}
                      placeholder="/assets/work/... or https://..."
                      className="s3d-input sm:col-span-2 w-full px-3 py-2"
                    />
                    <button
                      type="button"
                      onClick={handleThumbnailUrlSubmit}
                      className="s3d-btn-secondary w-full py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LinkIcon className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Set URL
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Live / Demo URL</label>
                  <input
                    type="text"
                    value={editingProject.liveUrl || ''}
                    onChange={e => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                    placeholder="https://demo.example.com or /contact"
                    className="s3d-input w-full px-3 py-2"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Problem / Public Summary</label>
                  <textarea rows={2} value={editingProject.problem} onChange={e => setEditingProject({ ...editingProject, problem: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Solution</label>
                  <textarea rows={2} value={editingProject.solution} onChange={e => setEditingProject({ ...editingProject, solution: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Result / Metrics Label</label>
                  <input type="text" value={editingProject.result} onChange={e => setEditingProject({ ...editingProject, result: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Architecture Highlights (one per line)</label>
                  <textarea
                    rows={3}
                    value={(editingProject.highlights || []).join('\n')}
                    onChange={e =>
                      setEditingProject({
                        ...editingProject,
                        highlights: e.target.value.split('\n').map(line => line.trim()).filter(Boolean),
                      })
                    }
                    placeholder="Sub-second mobile page load"
                    className="s3d-input w-full px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={(editingProject.techStack || []).join(', ')}
                    onChange={e =>
                      setEditingProject({
                        ...editingProject,
                        techStack: e.target.value.split(',').map(item => item.trim()).filter(Boolean),
                      })
                    }
                    placeholder="React, TypeScript, Tailwind CSS"
                    className="s3d-input w-full px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3.5 border-t border-[#E2E6EE]">
                <button type="button" onClick={() => setEditingProject(null)} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button 
                  type="button"
                  onClick={() => {
                    onUpdatePortfolio(portfolioProjects.map(p => p.id === editingProject.id ? editingProject : p));
                    setEditingProject(null);
                  }} 
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  Save Case Study
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* EDITING SECTION CONTENT */}
        {editingSection && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setEditingSection(null)} className="absolute inset-0 bg-slate-950/40" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white border border-white rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 text-left z-10">
              <h4 className="font-display font-bold text-base text-[#14171F]">Update Page Section Copy</h4>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Section Headline</label>
                  <input type="text" value={editingSection.sectionTitle} onChange={e => setEditingSection({ ...editingSection, sectionTitle: e.target.value })} className="s3d-input w-full px-3 py-2" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Section Description</label>
                  <textarea rows={4} value={editingSection.content} onChange={e => setEditingSection({ ...editingSection, content: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none leading-relaxed" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setEditingSection(null)} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button onClick={() => {
                  onUpdatePageSections(pageSections.map(s => s.id === editingSection.id ? editingSection : s));
                  setEditingSection(null);
                  showToast('Section copy updated.', 'success');
                }} className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer">Save Section</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* INTERACTIVE ASPECT RATIO & QUALITY CROPPER MODAL */}
        {rawUploadedImage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-xs font-sans" id="cropper-lab-portal">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 0.6 }} 
              exit={{ opacity: 0 }} 
              onClick={() => { if (!isProcessingCrop) setRawUploadedImage(null); }} 
              className="absolute inset-0 bg-slate-950/60" 
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }} 
              className="relative bg-white text-[#14171F] border border-white rounded-[32px] p-6 w-full max-w-2xl shadow-2xl flex flex-col justify-between max-h-[95vh] z-10"
            >
              <div className="flex items-start justify-between border-b border-[#E2E6EE] pb-4">
                <div>
                  <span className="text-xs font-semibold text-[#4F46E5] block text-left">Aspect Ratio &amp; Sharp Crop Assistant</span>
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#14171F] mt-0.5 text-left">Frame Portfolio Screenshot</h3>
                </div>
                
                {!isProcessingCrop && (
                  <button 
                    onClick={() => setRawUploadedImage(null)}
                    className="p-1.5 bg-[#E9ECF1] text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="py-5 flex flex-col md:flex-row gap-5 items-stretch">
                <div className="flex-1 bg-[#E9ECF1] rounded-2xl flex flex-col items-center justify-center p-4 relative min-h-[220px] max-h-[300px] overflow-hidden">
                  <div className={`overflow-hidden rounded-xl border border-indigo-400 transition-all duration-300 relative shadow-md bg-white ${
                    selectedCropRatio === '16:9' ? 'aspect-video w-full max-w-[280px]' :
                    selectedCropRatio === '9:16' ? 'aspect-[9/16] h-48' :
                    selectedCropRatio === '3:4' ? 'aspect-[3/4] h-48' :
                    selectedCropRatio === '1:1' ? 'aspect-square h-44' : 'w-full max-h-48 object-contain'
                  }`}>
                    <img src={rawUploadedImage} className="w-full h-full object-cover" alt="Crop Viewport Content" />
                  </div>
                </div>

                <div className="w-full md:w-64 space-y-2 flex flex-col justify-center text-left">
                  <span className="text-xs font-semibold text-slate-600 block">Aspect Ratio Presets</span>
                  {[
                    { id: '16:9', title: '16:9 Widescreen', desc: 'Websites & desktop dashboards' },
                    { id: '3:4', title: '3:4 Portrait', desc: 'Mobile apps & vertical views' },
                    { id: '1:1', title: '1:1 Square', desc: 'Balanced card preview' },
                    { id: 'original', title: 'Keep Original', desc: 'No cropping applied' }
                  ].map(option => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedCropRatio(option.id as any)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        selectedCropRatio === option.id 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                          : 'bg-[#F6F7FA] border-slate-200/70 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <div>
                        <h5 className="text-xs font-bold leading-tight">{option.title}</h5>
                        <p className={`text-[10px] mt-0.5 ${selectedCropRatio === option.id ? 'text-indigo-100' : 'text-slate-500'}`}>{option.desc}</p>
                      </div>
                      {selectedCropRatio === option.id && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E6EE]">
                <button
                  type="button"
                  disabled={isProcessingCrop}
                  onClick={() => setRawUploadedImage(null)}
                  className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isProcessingCrop}
                  onClick={handleApplyCrop}
                  className="s3d-btn-primary px-6 py-2 text-xs font-semibold cursor-pointer"
                >
                  {isProcessingCrop ? 'Processing...' : 'Confirm & Apply Crop'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
