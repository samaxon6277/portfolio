import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderEdit, Sparkles, Check, Trash2, Plus, Edit2, Copy, Globe, EyeOff, Info, Award, FileText,
  Smartphone, X, Link as LinkIcon, RotateCcw, ChevronLeft, ChevronRight, History, Upload, AlertTriangle
} from 'lucide-react';
import { Service, PortfolioProject, ProjectScreenshot, Testimonial, BlogPost, PricingPlan } from '../../types';
import { DEFAULT_PRICING } from '../../utils/defaultData';
import { getStoredPricingPlans, fetchPricingPlansFromSupabase, savePricingPlansEverywhere } from '../../utils/useLiveSiteData';
import { PageSectionContent, WebsiteSettings } from '../../utils/mockAdminData';
import { compressImage, cropAndCompressImage, compressScreenshot } from '../../utils/imageCompressor';
import { uploadPortfolioScreenshotToStorage } from '../../utils/supabaseSiteConfig';
import { getValidLiveUrl } from '../../data/projects';
import CustomSelect from '../../components/CustomSelect';
import { useCustomUi } from '../../context/CustomUiContext';
import { DEFAULT_LEGAL_PAGES } from '../../data/defaultLegalPages';

function normalizeDisplayServiceTitle(raw?: string): string {
  return (raw || '').replace(/\bGraphic Designing\b/gi, 'Graphic Design').trim();
}

const TRASH_STORAGE_KEY = 'samaxon_admin_soft_delete_trash_v1';
const LEGAL_HISTORY_KEY = 'samaxon_legal_version_history_v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

interface SoftDeletedItem {
  trashId: string;
  entityType: 'service' | 'portfolio' | 'testimonial' | 'blog' | 'pricing';
  label: string;
  deletedAt: number;
  payload: any;
}

interface LegalVersion {
  id: string;
  key: 'privacy' | 'terms' | 'refund';
  title: string;
  content: string;
  lastUpdated: string;
  savedAt: string;
}

const SERVICE_CATEGORIES = [
  { value: 'Build', label: 'Build' },
  { value: 'Design', label: 'Design' },
  { value: 'Automate', label: 'Automate' },
  { value: 'Grow & Audit', label: 'Grow & Audit' },
  { value: 'End-to-End', label: 'End-to-End' },
];

function normalizeServiceCategory(raw?: string): string {
  const s = (raw || '').trim().toLowerCase();
  if (s === 'build' || s === 'websites' || s === 'web-apps' || s === 'apps' || s === 'development') return 'Build';
  if (s === 'design' || s === 'brand' || s === 'brand-identity' || s === 'graphics' || s === 'ui/ux') return 'Design';
  if (s === 'automate' || s === 'automations' || s === 'bots' || s === 'ai') return 'Automate';
  if (s === 'grow & audit' || s === 'grow' || s === 'seo' || s === 'audit') return 'Grow & Audit';
  if (s === 'end-to-end' || s === 'full-stack') return 'End-to-End';
  return 'Build';
}

const DEFAULT_PAGE_COPY_BLOCKS: PageSectionContent[] = [
  {
    id: 'home-hero-copy',
    pageName: 'Home',
    sectionKey: 'hero',
    sectionSubtitle: 'Primary Headline & Positioning',
    sectionTitle: 'Modern Websites, Apps & Automation — Live Demo in 48 Hours',
    content: 'See a clickable working concept for your business before committing your full budget. Transparent one-time pricing starting from ₹15,000.',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'services-pricing-copy',
    pageName: 'Services',
    sectionKey: 'intro',
    sectionSubtitle: 'Transparent Pricing Framing',
    sectionTitle: 'Clear One-Time Project Pricing. Zero Hidden Retainers.',
    content: 'Launch Website from ₹15,000 · Growth Site & Web App from ₹35,000 · Apps & AI Systems from ₹80,000. Full source code ownership on every build.',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'contact-intro-copy',
    pageName: 'Contact',
    sectionKey: 'header',
    sectionSubtitle: 'Lead Intake Assurance',
    sectionTitle: 'Tell Us Your Goal — Get a Straight Reply Within 2 Hours',
    content: 'Direct founder consultation during IST business hours (10 AM – 8 PM). Request a 48-hour live demo or share your scope on WhatsApp.',
    displayOrder: 3,
    isVisible: true,
  },
];

function loadTrashItems(): SoftDeletedItem[] {
  try {
    const raw = localStorage.getItem(TRASH_STORAGE_KEY);
    if (!raw) return [];
    const list: SoftDeletedItem[] = JSON.parse(raw);
    const now = Date.now();
    return Array.isArray(list) ? list.filter((i) => now - i.deletedAt < THIRTY_DAYS_MS) : [];
  } catch {
    return [];
  }
}

function saveTrashItems(items: SoftDeletedItem[]) {
  try {
    localStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {}
}

function loadLegalHistory(): LegalVersion[] {
  try {
    const raw = localStorage.getItem(LEGAL_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLegalHistory(history: LegalVersion[]) {
  try {
    localStorage.setItem(LEGAL_HISTORY_KEY, JSON.stringify(history.slice(0, 40)));
  } catch {}
}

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

  // Unified editing entity modals tracker + draft flag (Add always opens draft first, never instant publish)
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isNewServiceDraft, setIsNewServiceDraft] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isNewProjectDraft, setIsNewProjectDraft] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [isNewTestimonialDraft, setIsNewTestimonialDraft] = useState(false);
  const [editingSection, setEditingSection] = useState<PageSectionContent | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [isNewBlogDraft, setIsNewBlogDraft] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [isNewPlanDraft, setIsNewPlanDraft] = useState(false);

  // Legal editor modal + version history
  const [editingLegal, setEditingLegal] = useState<{
    key: 'privacy' | 'terms' | 'refund';
    title: string;
    lastUpdated: string;
    content: string;
  } | null>(null);
  const [legalHistory, setLegalHistory] = useState<LegalVersion[]>(() => loadLegalHistory());

  // Soft-delete 30-day Trash & Restore
  const [trashItems, setTrashItems] = useState<SoftDeletedItem[]>(() => loadTrashItems());
  const [showTrashDrawer, setShowTrashDrawer] = useState(false);

  // Full-screen swipeable photo gallery (Play Store style) for review photos
  const [galleryState, setGalleryState] = useState<{ images: { src: string; caption: string }[]; index: number } | null>(null);
  const galleryTouchStartX = React.useRef<number | null>(null);

  const pushToTrash = (entityType: SoftDeletedItem['entityType'], label: string, payload: any) => {
    const next: SoftDeletedItem[] = [
      { trashId: `trash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, entityType, label, deletedAt: Date.now(), payload },
      ...trashItems,
    ];
    setTrashItems(next);
    saveTrashItems(next);
  };

  const restoreFromTrash = (item: SoftDeletedItem) => {
    if (item.entityType === 'service') onUpdateServices([item.payload, ...services]);
    if (item.entityType === 'portfolio') onUpdatePortfolio([item.payload, ...portfolioProjects]);
    if (item.entityType === 'testimonial') onUpdateTestimonials([item.payload, ...testimonials]);
    if (item.entityType === 'blog') onUpdateBlogs([item.payload, ...blogs]);
    if (item.entityType === 'pricing') handleSavePricingPlans([...pricingPlans, item.payload]);
    const next = trashItems.filter((t) => t.trashId !== item.trashId);
    setTrashItems(next);
    saveTrashItems(next);
    showToast(`Restored "${item.label}"!`, 'success');
  };

  const effectivePageSections = pageSections && pageSections.length > 0 ? pageSections : DEFAULT_PAGE_COPY_BLOCKS;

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
  const [croppingShotId, setCroppingShotId] = useState<string | null>(null);
  const [selectedCropRatio, setSelectedCropRatio] = useState<'16:9' | '9:16' | '3:4' | '1:1' | 'original'>('16:9');
  const [isProcessingCrop, setIsProcessingCrop] = useState<boolean>(false);
  const [isUploadingShots, setIsUploadingShots] = useState<boolean>(false);
  const [newShotUrlInput, setNewShotUrlInput] = useState<string>('');
  const [isUploadingDesktopHero, setIsUploadingDesktopHero] = useState<boolean>(false);
  const [desktopHeroUrlInput, setDesktopHeroUrlInput] = useState<string>('');
  const [pagesInput, setPagesInput] = useState<string>('');

  const normalizeProjectScreenshots = (proj: PortfolioProject): ProjectScreenshot[] => {
    const out: ProjectScreenshot[] = [];
    const seen = new Set<string>();
    const push = (shot: ProjectScreenshot) => {
      const url = (shot.url || '').trim();
      if (!url || seen.has(url)) return;
      seen.add(url);
      out.push({
        id: shot.id || `shot-${Date.now()}-${out.length}`,
        url,
        caption: shot.caption || '',
        device: shot.device || 'auto',
      });
    };
    if (Array.isArray(proj.screenshots)) {
      proj.screenshots.forEach(push);
    }
    if (proj.thumbnailUrl && proj.thumbnailUrl.trim() && !seen.has(proj.thumbnailUrl.trim())) {
      out.unshift({
        id: `${proj.id}-cover`,
        url: proj.thumbnailUrl.trim(),
        caption: '',
        device: 'auto',
      });
    }
    return out;
  };

  const applyProjectScreenshots = (nextShots: ProjectScreenshot[]) => {
    setEditingProject((prev) =>
      prev
        ? {
            ...prev,
            screenshots: nextShots,
            thumbnailUrl: nextShots[0]?.url || '',
          }
        : prev
    );
  };
  
  // Create entity drafts — NEVER instant-publish to live site until user clicks Save!
  const handleAddService = () => {
    const newSrv: Service = {
      id: `srv-${Date.now()}`,
      title: '',
      headline: '',
      category: 'Build',
      painPoint: '',
      solutionCopy: '',
      deliverables: ['48-Hour Live Prototype', 'Mobile-First Responsive Build', '100% Source Code Ownership'],
      priceLabel: 'From ₹15,000',
      priceNote: 'One-time build fee',
      timeline: '7–10 days',
      ctaText: 'Request 48h Demo',
      ctaUrl: '/contact',
      benefitPoints: ['Zero page-builder bloat', 'Direct WhatsApp & CRM routing']
    };
    setIsNewServiceDraft(true);
    setEditingService(newSrv);
  };

  const handleDuplicateService = (srv: Service) => {
    const dup: Service = {
      ...srv,
      category: normalizeServiceCategory(srv.category),
      id: `srv-${Date.now()}`,
      title: `${srv.title} (Copy)`
    };
    setIsNewServiceDraft(true);
    setEditingService(dup);
    showToast('Draft copy opened — click Save Changes to publish.', 'info');
  };

  const handleDeleteService = (srvId: string) => {
    const target = services.find(s => s.id === srvId);
    showConfirm({
      title: 'Move Service to Trash?',
      message: `"${target?.title || 'This service'}" will be removed from the live site and kept in Trash for 30 days so you can restore it anytime.`,
      confirmText: 'Move to Trash',
      onConfirm: () => {
        if (target) pushToTrash('service', target.title, target);
        onUpdateServices(services.filter(s => s.id !== srvId));
        showToast('Moved to Trash (recoverable for 30 days).', 'success');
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
    if (category === 'web-apps' || category === 'apps') type = 'Full-Stack Web Application';
    if (category === 'concept-demos') type = 'Interactive Concept Build';
    if (category === 'automations') type = 'Automated Workflow Pipeline';

    const newProj: PortfolioProject = {
      id: `proj-${Date.now()}`,
      title: '',
      type,
      sector: type,
      statusLabel: category === 'concept-demos' ? 'Concept Build' : 'Live Site',
      category,
      problem: '',
      solution: '',
      result: '',
      highlights: ['Sub-second mobile page load', 'Custom React & TypeScript architecture'],
      techStack: ['React', 'TypeScript', 'Tailwind CSS'],
      liveUrl: '',
      thumbnailUrl: '',
      desktopHeroUrl: '',
      pageCount: undefined,
      pages: [],
      screenshots: [],
      visualTag: category,
      accentColor: '#6355E8'
    };
    setNewShotUrlInput('');
    setDesktopHeroUrlInput('');
    setPagesInput('');
    setIsNewProjectDraft(true);
    setEditingProject(newProj);
  };

  const handleDeleteProject = (projId: string) => {
    const target = portfolioProjects.find(p => p.id === projId);
    showConfirm({
      title: 'Move Case Study to Trash?',
      message: `"${target?.title || 'This project'}" will be kept in Trash for 30 days so you can restore it anytime.`,
      confirmText: 'Move to Trash',
      onConfirm: () => {
        if (target) pushToTrash('portfolio', target.title, target);
        onUpdatePortfolio(portfolioProjects.filter(p => p.id !== projId));
        showToast('Case study moved to Trash (30-day restore).', 'success');
      }
    });
  };

  const handleAddTestimonial = () => {
    const newTest: Testimonial = {
      id: `test-${Date.now()}`,
      quote: '',
      author: '',
      role: 'Founder',
      company: '',
      founderNote: false,
    };
    setIsNewTestimonialDraft(true);
    setEditingTestimonial(newTest);
  };

  const handleDeleteTestimonial = (testId: string) => {
    const target = testimonials.find(t => t.id === testId);
    showConfirm({
      title: 'Move Client Review to Trash?',
      message: `"${target?.author || 'This review'}" will be saved in Trash for 30 days.`,
      confirmText: 'Move to Trash',
      onConfirm: () => {
        if (target) pushToTrash('testimonial', target.author || 'Client Review', target);
        onUpdateTestimonials(testimonials.filter(t => t.id !== testId));
        showToast('Review moved to Trash (30-day restore).', 'success');
      }
    });
  };

  const handleAddBlog = () => {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const newBlog: BlogPost = {
      id: `blog-${Date.now()}`,
      title: '',
      excerpt: '',
      content: '',
      author: 'Salman Khan · SamaXon Engineering',
      publishedAt: today,
      readTime: '4 min read'
    };
    setIsNewBlogDraft(true);
    setEditingBlog(newBlog);
  };

  const handleDeleteBlog = (blogId: string) => {
    const target = blogs.find(b => b.id === blogId);
    showConfirm({
      title: 'Move Article to Trash?',
      message: `"${target?.title || 'This article'}" will be saved in Trash for 30 days.`,
      confirmText: 'Move to Trash',
      onConfirm: () => {
        if (target) pushToTrash('blog', target.title || 'Insight Post', target);
        onUpdateBlogs(blogs.filter(b => b.id !== blogId));
        showToast('Article moved to Trash (30-day restore).', 'success');
      }
    });
  };

  const handleTestimonialPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTestimonial) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (typeof reader.result === 'string') {
        const compressed = await compressImage(reader.result, 1200, 0.84);
        const existingPhotos: string[] = Array.isArray((editingTestimonial as any).photos)
          ? (editingTestimonial as any).photos
          : (editingTestimonial as any).photoUrl
          ? [(editingTestimonial as any).photoUrl]
          : [];
        const updatedPhotos = [compressed, ...existingPhotos].slice(0, 6);
        setEditingTestimonial({
          ...editingTestimonial,
          photoUrl: compressed,
          photos: updatedPhotos,
        } as any);
        showToast('Photo auto-resized & compressed for fast loading.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMultiScreenshotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0 || !editingProject) return;
    setIsUploadingShots(true);
    try {
      const readAsDataUrl = (file: File) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read failed')));
          reader.onerror = () => reject(new Error('Read failed'));
          reader.readAsDataURL(file);
        });

      const added: ProjectScreenshot[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isImage =
          (file.type && file.type.startsWith('image/')) ||
          /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name);
        if (!isImage) continue;

        const raw = await readAsDataUrl(file);
        const compressed = await compressScreenshot(raw, 1280, 0.78);
        const stored = await uploadPortfolioScreenshotToStorage(compressed, file.name);
        const finalUrl = stored.success && stored.publicUrl ? stored.publicUrl : compressed;
        const cleanLabel = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();

        added.push({
          id: `shot-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          url: finalUrl,
          caption: cleanLabel,
          device: 'auto',
        });
      }

      if (added.length > 0) {
        setEditingProject((prev) => {
          if (!prev) return prev;
          const merged = [...normalizeProjectScreenshots(prev)];
          const existingUrls = new Set(merged.map((s) => s.url));
          added.forEach((shot) => {
            if (!existingUrls.has(shot.url)) {
              existingUrls.add(shot.url);
              merged.push(shot);
            }
          });
          return {
            ...prev,
            screenshots: merged,
            thumbnailUrl: merged[0]?.url || '',
          };
        });
        showToast(
          `Added ${added.length} ${added.length === 1 ? 'screenshot' : 'screenshots'}. Click Save to publish all of them.`,
          'success'
        );
      } else {
        showToast('No supported image files were selected.', 'error');
      }
    } catch {
      showToast('Could not read one of the selected images. Please try again.', 'error');
    } finally {
      setIsUploadingShots(false);
      e.target.value = '';
    }
  };

  const handleAddScreenshotByUrl = () => {
    if (!editingProject) return;
    const url = newShotUrlInput.trim();
    if (!url || (!/^https?:\/\//i.test(url) && !url.startsWith('/') && !url.startsWith('data:image/'))) {
      showToast('Enter a valid image link starting with https:// or /assets/.', 'error');
      return;
    }
    const currentShots = normalizeProjectScreenshots(editingProject);
    const nextShots: ProjectScreenshot[] = [
      ...currentShots,
      {
        id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url,
        caption: '',
        device: 'auto',
      },
    ];
    applyProjectScreenshots(nextShots);
    setNewShotUrlInput('');
    showToast('Screenshot link added to gallery.', 'success');
  };

  const handleDesktopHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    const isImage =
      (file.type && file.type.startsWith('image/')) ||
      /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name);
    if (!isImage) {
      showToast('Please select a valid image file (PNG, JPG, or WebP).', 'error');
      e.target.value = '';
      return;
    }
    setIsUploadingDesktopHero(true);
    try {
      const raw = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read failed'));
        reader.onerror = () => reject(new Error('Read failed'));
        reader.readAsDataURL(file);
      });
      const compressed = await compressScreenshot(raw, 1600, 0.85);
      const stored = await uploadPortfolioScreenshotToStorage(compressed, `hero-${file.name}`);
      const finalUrl = stored.success && stored.publicUrl ? stored.publicUrl : compressed;
      setEditingProject((prev) => (prev ? { ...prev, desktopHeroUrl: finalUrl } : prev));
      setDesktopHeroUrlInput('');
      showToast('Desktop hero screenshot uploaded. Click Save to publish.', 'success');
    } catch {
      showToast('Could not upload that desktop hero image. Please try again.', 'error');
    } finally {
      setIsUploadingDesktopHero(false);
      e.target.value = '';
    }
  };

  const handleSetDesktopHeroByUrl = () => {
    if (!editingProject) return;
    const url = desktopHeroUrlInput.trim();
    if (!url || (!/^https?:\/\//i.test(url) && !url.startsWith('/') && !url.startsWith('data:image/'))) {
      showToast('Enter a valid image link starting with https:// or /assets/.', 'error');
      return;
    }
    setEditingProject({ ...editingProject, desktopHeroUrl: url });
    setDesktopHeroUrlInput('');
    showToast('Desktop hero link updated. Click Save to publish.', 'success');
  };

  const handleMoveScreenshot = (idx: number, direction: -1 | 1) => {
    if (!editingProject) return;
    const currentShots = [...normalizeProjectScreenshots(editingProject)];
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= currentShots.length) return;
    const [moved] = currentShots.splice(idx, 1);
    currentShots.splice(targetIdx, 0, moved);
    applyProjectScreenshots(currentShots);
  };

  const handleMakeCoverScreenshot = (idx: number) => {
    if (!editingProject || idx <= 0) return;
    const currentShots = [...normalizeProjectScreenshots(editingProject)];
    const [chosen] = currentShots.splice(idx, 1);
    currentShots.unshift(chosen);
    applyProjectScreenshots(currentShots);
    showToast('Cover screenshot updated.', 'info');
  };

  const handleApplyCrop = async () => {
    if (!rawUploadedImage || !editingProject) return;
    setIsProcessingCrop(true);
    try {
      const croppedBase64 = await cropAndCompressImage(rawUploadedImage, selectedCropRatio, 1600, 0.88);
      const currentShots = normalizeProjectScreenshots(editingProject);
      if (croppingShotId && currentShots.some((s) => s.id === croppingShotId)) {
        applyProjectScreenshots(
          currentShots.map((s) => (s.id === croppingShotId ? { ...s, url: croppedBase64 } : s))
        );
      } else {
        applyProjectScreenshots([
          { id: `shot-${Date.now()}`, url: croppedBase64, caption: '', device: 'auto' },
          ...currentShots,
        ]);
      }
      setRawUploadedImage(null);
      setCroppingShotId(null);
    } catch {
      showToast('Could not crop that image. Please try another screenshot.', 'error');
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
          <div className="flex flex-wrap items-center gap-3 mt-0.5">
            <h2 className="font-display text-2xl font-extrabold text-[#14171F] tracking-tight">Website Content Manager</h2>
            {trashItems.length > 0 && (
              <button
                type="button"
                onClick={() => setShowTrashDrawer(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold cursor-pointer hover:bg-amber-100"
              >
                <RotateCcw className="w-3 h-3" />
                Trash ({trashItems.length})
              </button>
            )}
          </div>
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
                      <h4 className="font-display font-bold text-base text-[#14171F]">{normalizeDisplayServiceTitle(srv.title)}</h4>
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
                    onClick={() => {
                      setIsNewServiceDraft(false);
                      setEditingService({
                        ...srv,
                        title: normalizeDisplayServiceTitle(srv.title),
                        category: normalizeServiceCategory(srv.category),
                        priceLabel: srv.priceLabel || 'From ₹15,000',
                        priceNote: srv.priceNote || '',
                        timeline: srv.timeline || '',
                        ctaText: srv.ctaText || 'Request 48h Demo',
                        ctaUrl: srv.ctaUrl || '/contact',
                        deliverables: Array.isArray(srv.deliverables) ? srv.deliverables : [],
                      });
                    }}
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
              .map(proj => {
                const shotCount = normalizeProjectScreenshots(proj).length;
                const coverUrl =
                  (proj.desktopHeroUrl || '').trim() ||
                  normalizeProjectScreenshots(proj)[0]?.url;
                const hasLive = Boolean(getValidLiveUrl(proj.liveUrl));
                return (
                  <div key={proj.id} className="s3d-card p-5 space-y-4 flex flex-col justify-between transition-all">
                    <div>
                      <div className="flex items-start justify-between gap-3 border-b border-[#E2E6EE] pb-3 mb-3">
                        <div className="min-w-0">
                          <h4 className="font-display font-bold text-sm text-[#14171F] truncate">{proj.title}</h4>
                          <span className="text-[11px] text-[#5B6475] block mt-0.5 truncate">
                            {proj.sector || proj.type} · {proj.category} · {shotCount} {shotCount === 1 ? 'screen' : 'screens'}
                          </span>
                        </div>
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                          hasLive ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#EEF2FF] text-[#4F46E5]'
                        }`}>
                          {hasLive ? 'Live URL Set' : proj.statusLabel || 'Draft'}
                        </span>
                      </div>

                      {coverUrl ? (
                        <SmartAdminThumbnail src={coverUrl} alt={proj.title} />
                      ) : (
                        <div className="w-full aspect-[16/10] h-32 rounded-xl bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF] to-[#F8FAFC] border border-indigo-100 text-[#1E1B4B] flex flex-col justify-end p-4 mb-3">
                          <span className="text-[11px] font-semibold text-[#4F46E5]">{proj.sector || proj.type}</span>
                          <span className="font-display font-bold text-sm leading-tight truncate">{proj.title}</span>
                        </div>
                      )}

                      <div className="space-y-1.5 text-xs text-[#4A5264]">
                        <p className="line-clamp-2">{proj.problem || 'No description added yet.'}</p>
                        {hasLive && (
                          <a
                            href={getValidLiveUrl(proj.liveUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#4F46E5] font-semibold hover:underline"
                          >
                            <Globe className="w-3.5 h-3.5" /> Open Live Site
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-4 border-t border-[#E2E6EE]">
                      <button
                        type="button"
                        onClick={() => {
                          const hydratedShots = normalizeProjectScreenshots(proj);
                          setNewShotUrlInput('');
                          setDesktopHeroUrlInput('');
                          setPagesInput(Array.isArray(proj.pages) ? proj.pages.join('\n') : '');
                          setIsNewProjectDraft(false);
                          setEditingProject({
                            ...proj,
                            desktopHeroUrl: (proj.desktopHeroUrl || '').trim(),
                            pages: Array.isArray(proj.pages) ? proj.pages : [],
                            screenshots: hydratedShots,
                            thumbnailUrl: hydratedShots[0]?.url || '',
                          });
                        }}
                        className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3 text-[#4F46E5]" /> Edit Project
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.id)}
                        aria-label="Delete Case Study"
                        className="p-1.5 bg-[#F6F7FA] hover:bg-[#FEF2F2] border border-white text-[#7C8598] hover:text-[#DC2626] rounded-lg transition-colors cursor-pointer ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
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
                    {(() => {
                      const photos: string[] = Array.isArray((t as any).photos)
                        ? (t as any).photos
                        : (t as any).photoUrl
                        ? [(t as any).photoUrl]
                        : [];
                      if (photos.length === 0) return null;
                      return (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {photos.map((src, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setGalleryState({
                                  images: photos.map((p) => ({ src: p, caption: `${t.author} — ${t.company || 'Client'}` })),
                                  index: idx,
                                })
                              }
                              className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 hover:border-[#4F46E5] transition-all cursor-pointer shrink-0"
                              title="Tap to open full-screen gallery"
                            >
                              <img src={src} alt={`${t.author} photo ${idx + 1}`} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-[#E2E6EE]">
                    <button 
                      onClick={() => {
                        setIsNewTestimonialDraft(false);
                        setEditingTestimonial({ ...t });
                      }}
                      className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3 text-[#4F46E5]" /> Edit Quote
                    </button>
                    <button 
                      onClick={() => handleDeleteTestimonial(t.id)}
                      aria-label="Delete Testimonial"
                      className="px-2.5 py-1.5 bg-transparent hover:bg-[#FEF2F2] text-[#9AA3B5] hover:text-[#DC2626] rounded-lg transition-colors cursor-pointer ml-auto text-[11px] flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Trash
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
              Manage public page headlines and copy blocks below. Saving updates your live copy safely without wiping empty sections.
            </p>
          </div>

          <div className="s3d-card overflow-hidden">
            <div className="p-4 border-b border-[#E2E6EE] bg-[#F6F7FA] text-xs text-[#5B6475] font-bold">
              Page Section Copy Blocks ({effectivePageSections.length})
            </div>
            <div className="divide-y divide-[#E2E6EE]">
              {effectivePageSections.map(sec => (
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
                      onClick={() => setEditingSection({ ...sec })}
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

      {/* --- LEGAL PAGES DISCLOSURES SUB MODE (Full Prefill + Large Textarea + Version History) --- */}
      {subTab === 'legal' && (
        <div className="space-y-6 text-left" id="subtab-legal-view">
          <div className="s3d-card p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EE] pb-3">
              <div>
                <span className="text-xs font-bold text-[#4F46E5] block">Legal &amp; Policy Disclosures</span>
                <p className="text-xs text-[#5B6475] mt-0.5">Opens a full editor with version history so saving never wipes a policy.</p>
              </div>
              {legalHistory.length > 0 && (
                <span className="text-[11px] font-mono text-[#5B6475] bg-[#F6F7FA] px-2.5 py-1 rounded-full">
                  {legalHistory.length} saved versions
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(['privacy', 'terms', 'refund'] as const).map((key) => {
                const fallback = DEFAULT_LEGAL_PAGES[key];
                const rawItem = legalPages?.[key];
                const item = {
                  title: rawItem?.title?.trim() || fallback.title,
                  lastUpdated: rawItem?.lastUpdated?.trim() || fallback.lastUpdated,
                  content: rawItem?.content?.trim() ? rawItem.content : fallback.content,
                };
                const verCount = legalHistory.filter((h) => h.key === key).length;
                return (
                  <div key={key} className="bg-[#F6F7FA] border border-white rounded-2xl p-5 flex flex-col justify-between min-h-[210px] shadow-xs">
                    <div>
                      <h4 className="text-sm font-bold text-[#14171F] font-display">{item.title}</h4>
                      <span className="text-[11px] font-mono text-[#7C8598] block mt-0.5">
                        Updated: {item.lastUpdated} {verCount > 0 ? `· ${verCount} backups` : ''}
                      </span>
                      <p className="text-xs text-[#4A5264] mt-3 line-clamp-4 leading-relaxed">
                        {item.content}
                      </p>
                    </div>
                    <button 
                      type="button"
                      onClick={() =>
                        setEditingLegal({
                          key,
                          title: item.title,
                          lastUpdated: item.lastUpdated,
                          content: item.content,
                        })
                      }
                      className="s3d-btn-secondary w-full text-center py-2.5 text-xs font-semibold mt-4 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-[#4F46E5]" />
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
                  type="button"
                  onClick={() => {
                    const newPlan: PricingPlan = {
                      id: `price-${Date.now()}`,
                      name: '',
                      price: 'From ₹15,000',
                      eyebrow: 'New Offer',
                      priceRange: 'Typical range: ₹15,000 – ₹35,000',
                      subtitle: '',
                      features: ['48-Hour Live Clickable Demo', '100% Source Code Ownership'],
                      popular: false,
                      deliveryTime: '48h Demo · 1–2 Weeks',
                      sortOrder: pricingPlans.length + 1
                    };
                    setIsNewPlanDraft(true);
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
                          title: 'Move Pricing Tier to Trash?',
                          message: `"${plan.name}" will be moved to Trash for 30 days.`,
                          confirmText: 'Move to Trash',
                          onConfirm: () => {
                            pushToTrash('pricing', plan.name, plan);
                            const updated = pricingPlans.filter(p => p.id !== plan.id);
                            handleSavePricingPlans(updated);
                            showToast('Pricing tier moved to Trash (30-day restore).', 'success');
                          }
                        });
                      }}
                      className="px-2.5 py-1.5 bg-transparent hover:bg-rose-50 text-[#9AA3B5] hover:text-rose-600 rounded-xl transition-colors cursor-pointer text-[11px] flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Trash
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
                <div>
                  <h4 className="font-display font-bold text-base text-[#14171F]">
                    {isNewServiceDraft ? 'New Service (Draft)' : 'Edit Service Discipline'}
                  </h4>
                  {isNewServiceDraft && (
                    <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                      Draft only — nothing goes live until you click Publish Draft Live.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => { setEditingService(null); setIsNewServiceDraft(false); }}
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
                <button type="button" onClick={() => { setEditingService(null); setIsNewServiceDraft(false); }} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button type="button" onClick={() => {
                  if (!editingService.title.trim()) {
                    showToast('Please enter a Service Title before saving.', 'error');
                    return;
                  }
                  if (!editingService.category?.trim()) {
                    showToast('Please choose a Category before saving.', 'error');
                    return;
                  }
                  const original = services.find(s => s.id === editingService.id);
                  const safeService: Service = {
                    ...original,
                    ...editingService,
                    title: editingService.title.trim(),
                    category: normalizeServiceCategory(editingService.category),
                    priceLabel: editingService.priceLabel?.trim() || original?.priceLabel || '',
                    priceNote: editingService.priceNote?.trim() ?? original?.priceNote ?? '',
                    timeline: editingService.timeline?.trim() || original?.timeline || '',
                    ctaText: editingService.ctaText?.trim() || original?.ctaText || 'Request 48h Demo',
                    ctaUrl: editingService.ctaUrl?.trim() || original?.ctaUrl || '/contact',
                    image: editingService.image !== undefined ? editingService.image : original?.image,
                  };
                  if (isNewServiceDraft || !original) {
                    onUpdateServices([safeService, ...services]);
                    showToast('New service published live!', 'success');
                  } else {
                    onUpdateServices(services.map(s => s.id === safeService.id ? safeService : s));
                    showToast('Service updated safely!', 'success');
                  }
                  setEditingService(null);
                  setIsNewServiceDraft(false);
                }} className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer">
                  {isNewServiceDraft ? 'Publish Draft Live' : 'Save Changes'}
                </button>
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
                <button onClick={() => { setEditingPlan(null); setIsNewPlanDraft(false); }} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button 
                  onClick={() => {
                    if (!editingPlan.name.trim() || !editingPlan.price.trim()) {
                      showToast('Tier Name and Price are required.', 'error');
                      return;
                    }
                    const exists = pricingPlans.some(p => p.id === editingPlan.id);
                    const updated = isNewPlanDraft || !exists
                      ? [...pricingPlans, editingPlan]
                      : pricingPlans.map(p => p.id === editingPlan.id ? editingPlan : p);
                    handleSavePricingPlans(updated);
                    setEditingPlan(null);
                    setIsNewPlanDraft(false);
                  }} 
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {isNewPlanDraft ? 'Publish Pricing Tier' : 'Save Pricing Tier'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* EDITING OUTCOME PORTFOLIO MODAL */}
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => { setEditingProject(null); setIsNewProjectDraft(false); }} className="fixed inset-0 bg-slate-950/40" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white border border-white rounded-3xl p-6 w-full max-w-3xl shadow-2xl space-y-4 text-left my-8 z-10">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <div>
                  <h4 className="font-display font-bold text-base text-[#14171F]">
                    {isNewProjectDraft ? 'New Project (Draft)' : 'Edit Project & Gallery'}
                  </h4>
                  {isNewProjectDraft && (
                    <p className="text-[11px] text-amber-700 mt-0.5">
                      Draft only — nothing goes live until you click Publish Project.
                    </p>
                  )}
                </div>
                <button 
                  type="button"
                  onClick={() => { setEditingProject(null); setIsNewProjectDraft(false); }}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-4 text-xs max-h-[68vh] overflow-y-auto pr-1">
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Project Name *</label>
                  <input type="text" value={editingProject.title} onChange={e => setEditingProject({ ...editingProject, title: e.target.value })} placeholder="e.g. Kasauli Crest Hotel" className="s3d-input w-full px-3 py-2" />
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
                      value={
                        editingProject.statusLabel === 'Live Demo'
                          ? 'Live Site'
                          : editingProject.statusLabel || 'Concept Build'
                      }
                      onChange={val => setEditingProject({ ...editingProject, statusLabel: val as PortfolioProject['statusLabel'] })}
                      options={[
                        { value: 'Live Site', label: 'Live Site' },
                        { value: 'Concept Build', label: 'Concept Build' },
                        { value: 'Client Deployment', label: 'Client Deployment' },
                      ]}
                    />
                  </div>
                </div>

                {/* --- DESKTOP HERO SCREENSHOT (CARD COVER) --- */}
                <div className="space-y-3 border border-[#E2E6EE] bg-[#F6F7FA] p-4 rounded-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#14171F] block">
                        Desktop hero screenshot
                      </span>
                      <span className="text-[11px] text-[#5B6475]">
                        Landscape PC hero shown full-bleed on project cards. Falls back to the first screenshot if left empty.
                      </span>
                    </div>
                    <label className="s3d-btn-primary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingDesktopHero ? 'Uploading...' : editingProject.desktopHeroUrl ? 'Replace Hero' : 'Upload Hero'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingDesktopHero}
                        onChange={handleDesktopHeroUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {editingProject.desktopHeroUrl ? (
                    <div className="relative aspect-[16/10] max-w-md rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
                      <img
                        src={editingProject.desktopHeroUrl}
                        alt={`${editingProject.title || 'Project'} desktop hero preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingProject({ ...editingProject, desktopHeroUrl: '' })}
                        title="Remove desktop hero"
                        aria-label="Remove desktop hero screenshot"
                        className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={desktopHeroUrlInput}
                      onChange={(e) => setDesktopHeroUrlInput(e.target.value)}
                      placeholder="Or paste desktop hero URL (https://... or /assets/...)"
                      className="s3d-input sm:col-span-2 w-full px-3 py-2"
                    />
                    <button
                      type="button"
                      onClick={handleSetDesktopHeroByUrl}
                      className="s3d-btn-secondary w-full py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LinkIcon className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Set Hero URL
                    </button>
                  </div>
                </div>

                {/* --- MULTI-SCREENSHOT GALLERY MANAGER --- */}
                {(() => {
                  const galleryShots = normalizeProjectScreenshots(editingProject);
                  return (
                    <div className="space-y-3 border border-[#E2E6EE] bg-[#F6F7FA] p-4 rounded-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-[#14171F] block">
                            Project Screenshots ({galleryShots.length})
                          </span>
                          <span className="text-[11px] text-[#5B6475]">
                            First screenshot is the card cover. Upload multiple screenshots — desktop &amp; phone frames are detected automatically.
                          </span>
                        </div>
                        <label className="s3d-btn-primary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{isUploadingShots ? 'Optimizing...' : 'Upload Screenshots'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={isUploadingShots}
                            onChange={handleMultiScreenshotUpload}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {galleryShots.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {galleryShots.map((shot, idx) => (
                            <div
                              key={shot.id}
                              className="bg-white border border-slate-200/80 rounded-xl p-2.5 space-y-2"
                            >
                              <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-slate-100">
                                <img
                                  src={shot.url}
                                  alt={shot.caption || `Screenshot ${idx + 1}`}
                                  className="w-full h-full object-contain bg-slate-900/5"
                                />
                                <span className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  idx === 0 ? 'bg-[#4F46E5] text-white' : 'bg-slate-900/75 text-white'
                                }`}>
                                  {idx === 0 ? 'Card Cover' : `#${idx + 1}`}
                                </span>
                                <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveScreenshot(idx, -1)}
                                    title="Move earlier"
                                    aria-label="Move screenshot earlier"
                                    className="w-6 h-6 rounded-md bg-white/95 hover:bg-white text-slate-800 disabled:opacity-35 flex items-center justify-center shadow-xs cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === galleryShots.length - 1}
                                    onClick={() => handleMoveScreenshot(idx, 1)}
                                    title="Move later"
                                    aria-label="Move screenshot later"
                                    className="w-6 h-6 rounded-md bg-white/95 hover:bg-white text-slate-800 disabled:opacity-35 flex items-center justify-center shadow-xs cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = galleryShots.filter((s) => s.id !== shot.id);
                                      applyProjectScreenshots(next);
                                    }}
                                    title="Remove screenshot"
                                    aria-label="Remove screenshot"
                                    className="w-6 h-6 rounded-md bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <input
                                type="text"
                                value={shot.caption || ''}
                                onChange={(e) => {
                                  const next = galleryShots.map((s) =>
                                    s.id === shot.id ? { ...s, caption: e.target.value } : s
                                  );
                                  applyProjectScreenshots(next);
                                }}
                                placeholder="Short caption (e.g. Mobile booking flow)"
                                className="s3d-input w-full px-2.5 py-1.5 text-[11px]"
                              />

                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <div className="inline-flex items-center rounded-lg bg-[#EEF0F4] p-0.5 text-[10px] font-semibold">
                                  {(['auto', 'desktop', 'mobile'] as const).map((dev) => (
                                    <button
                                      key={dev}
                                      type="button"
                                      onClick={() => {
                                        const next = galleryShots.map((s) =>
                                          s.id === shot.id ? { ...s, device: dev } : s
                                        );
                                        applyProjectScreenshots(next);
                                      }}
                                      className={`px-2 py-1 rounded-md capitalize cursor-pointer transition-colors ${
                                        (shot.device || 'auto') === dev
                                          ? 'bg-white text-[#14171F] shadow-xs'
                                          : 'text-[#5B6475] hover:text-[#14171F]'
                                      }`}
                                    >
                                      {dev}
                                    </button>
                                  ))}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => handleMakeCoverScreenshot(idx)}
                                      className="text-[11px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                                    >
                                      Set Cover
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCroppingShotId(shot.id);
                                      setRawUploadedImage(shot.url);
                                      setSelectedCropRatio(shot.device === 'mobile' ? '3:4' : '16:9');
                                    }}
                                    className="text-[11px] font-semibold text-[#5B6475] hover:text-[#14171F] cursor-pointer"
                                  >
                                    Crop
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <label className="border border-dashed border-indigo-300 hover:border-indigo-500 bg-white rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                          <Smartphone className="w-6 h-6 text-[#4F46E5] mb-1.5" />
                          <span className="text-xs font-bold text-[#14171F]">Select one or multiple screenshots</span>
                          <span className="text-[11px] text-[#5B6475] mt-0.5">All uploaded images save in order and appear on the case study page</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={isUploadingShots}
                            onChange={handleMultiScreenshotUpload}
                            className="sr-only"
                          />
                        </label>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        <input
                          type="text"
                          value={newShotUrlInput}
                          onChange={(e) => setNewShotUrlInput(e.target.value)}
                          placeholder="Add screenshot URL (/assets/work/... or https://...)"
                          className="s3d-input sm:col-span-2 w-full px-3 py-2"
                        />
                        <button
                          type="button"
                          onClick={handleAddScreenshotByUrl}
                          className="s3d-btn-secondary w-full py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <LinkIcon className="w-3.5 h-3.5 text-[#4F46E5]" />
                          Add URL
                        </button>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Live Site URL (optional)</label>
                    <input
                      type="text"
                      value={editingProject.liveUrl || ''}
                      onChange={e => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                      placeholder="https://your-live-site.com"
                      className="s3d-input w-full px-3 py-2"
                    />
                    <span className="text-[11px] text-[#5B6475] mt-1 block">
                      Enter a full https:// link to show the Live Site button on cards and details page. Leave blank to hide it.
                    </span>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#4A5264] block mb-1">Pages count (optional)</label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={editingProject.pageCount ?? ''}
                      onChange={e => {
                        const raw = e.target.value.trim();
                        if (!raw) {
                          setEditingProject({ ...editingProject, pageCount: undefined });
                          return;
                        }
                        const parsed = Number.parseInt(raw, 10);
                        setEditingProject({
                          ...editingProject,
                          pageCount: Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
                        });
                      }}
                      placeholder="e.g. 5"
                      className="s3d-input w-full px-3 py-2"
                    />
                    <span className="text-[11px] text-[#5B6475] mt-1 block">
                      Shown on details page only when filled.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Pages Included (one per line, optional)</label>
                  <textarea
                    rows={3}
                    value={pagesInput}
                    onChange={e => setPagesInput(e.target.value)}
                    placeholder={'Home\nAbout\nServices\nContact'}
                    className="s3d-input w-full px-3 py-2 outline-none"
                  />
                  <span className="text-[11px] text-[#5B6475] mt-1 block">
                    Shown inside the project details card. Leave blank if you only want to show the page count or omit pages.
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Short Summary (shown on card &amp; case study)</label>
                  <textarea rows={2} value={editingProject.problem} onChange={e => setEditingProject({ ...editingProject, problem: e.target.value })} placeholder="One clear sentence describing what you built." className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">What Was Built / Features (one per line)</label>
                  <textarea
                    rows={3}
                    value={(editingProject.highlights || []).join('\n')}
                    onChange={e =>
                      setEditingProject({
                        ...editingProject,
                        highlights: e.target.value.split('\n').map(line => line.trim()).filter(Boolean),
                      })
                    }
                    placeholder="Direct booking flow with instant WhatsApp inquiry"
                    className="s3d-input w-full px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Extra Details / Solution (optional)</label>
                  <textarea rows={2} value={editingProject.solution} onChange={e => setEditingProject({ ...editingProject, solution: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Outcome / Result (optional)</label>
                  <input type="text" value={editingProject.result} onChange={e => setEditingProject({ ...editingProject, result: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A5264] block mb-1">Language / Tech Used (comma-separated)</label>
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
                <button type="button" onClick={() => { setEditingProject(null); setIsNewProjectDraft(false); setPagesInput(''); }} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button 
                  type="button"
                  onClick={() => {
                    if (!editingProject.title.trim()) {
                      showToast('Project Name is required before saving.', 'error');
                      return;
                    }
                    const shots = normalizeProjectScreenshots(editingProject);
                    const cleanedLive = getValidLiveUrl(editingProject.liveUrl) || '';
                    const cleanedHero = (editingProject.desktopHeroUrl || '').trim();
                    const cleanedPageCount =
                      typeof editingProject.pageCount === 'number' &&
                      Number.isFinite(editingProject.pageCount) &&
                      editingProject.pageCount > 0
                        ? Math.floor(editingProject.pageCount)
                        : undefined;
                    const seenPageKeys = new Set<string>();
                    const cleanedPages = pagesInput
                      .split(/\n+/)
                      .map(line => line.replace(/^[-*•]\s*/, '').trim())
                      .filter(line => {
                        if (!line) return false;
                        const key = line.toLowerCase();
                        if (seenPageKeys.has(key)) return false;
                        seenPageKeys.add(key);
                        return true;
                      });
                    const toSave: PortfolioProject = {
                      ...editingProject,
                      title: editingProject.title.trim(),
                      liveUrl: cleanedLive,
                      desktopHeroUrl: cleanedHero,
                      pageCount: cleanedPageCount,
                      pages: cleanedPages.length > 0 ? cleanedPages : undefined,
                      screenshots: shots,
                      thumbnailUrl: shots[0]?.url || cleanedHero || '',
                    };
                    const exists = portfolioProjects.some(p => p.id === toSave.id);
                    if (isNewProjectDraft || !exists) {
                      onUpdatePortfolio([toSave, ...portfolioProjects]);
                      showToast('Project published live!', 'success');
                    } else {
                      onUpdatePortfolio(portfolioProjects.map(p => p.id === toSave.id ? toSave : p));
                      showToast('Project updated!', 'success');
                    }
                    setEditingProject(null);
                    setIsNewProjectDraft(false);
                    setPagesInput('');
                  }} 
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {isNewProjectDraft ? 'Publish Project' : 'Save Changes'}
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
                  const baseList = pageSections && pageSections.length > 0 ? pageSections : DEFAULT_PAGE_COPY_BLOCKS;
                  const exists = baseList.some(s => s.id === editingSection.id);
                  onUpdatePageSections(
                    exists
                      ? baseList.map(s => s.id === editingSection.id ? editingSection : s)
                      : [...baseList, editingSection]
                  );
                  setEditingSection(null);
                  showToast('Section copy updated.', 'success');
                }} className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer">Save Section</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* EDITING / DRAFT TESTIMONIAL MODAL WITH PHOTO UPLOAD (D8 / F4 / F7) */}
        {editingTestimonial && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => { setEditingTestimonial(null); setIsNewTestimonialDraft(false); }} className="fixed inset-0 bg-slate-950/40" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 text-left z-10 my-8">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <h4 className="font-display font-bold text-base text-[#14171F]">
                  {isNewTestimonialDraft ? 'Draft Client Review' : 'Edit Client Review'}
                </h4>
                <button type="button" onClick={() => { setEditingTestimonial(null); setIsNewTestimonialDraft(false); }} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-3 text-xs max-h-[65vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#4A5264] block mb-1">Client Name *</label>
                    <input type="text" value={editingTestimonial.author} onChange={e => setEditingTestimonial({ ...editingTestimonial, author: e.target.value })} placeholder="Full Name" className="s3d-input w-full px-3 py-2" />
                  </div>
                  <div>
                    <label className="font-semibold text-[#4A5264] block mb-1">Role</label>
                    <input type="text" value={editingTestimonial.role} onChange={e => setEditingTestimonial({ ...editingTestimonial, role: e.target.value })} placeholder="Founder / Owner" className="s3d-input w-full px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Business / Company</label>
                  <input type="text" value={editingTestimonial.company} onChange={e => setEditingTestimonial({ ...editingTestimonial, company: e.target.value })} placeholder="Company name" className="s3d-input w-full px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Verified Quote *</label>
                  <textarea rows={4} value={editingTestimonial.quote} onChange={e => setEditingTestimonial({ ...editingTestimonial, quote: e.target.value })} placeholder="Enter exact client review..." className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-slate-200/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#14171F]">Client Photos (Auto-resized)</span>
                    <label className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#4F46E5]" /> Upload Photo
                      <input type="file" accept="image/*" onChange={handleTestimonialPhotoUpload} className="sr-only" />
                    </label>
                  </div>
                  {(() => {
                    const photos: string[] = Array.isArray((editingTestimonial as any).photos)
                      ? (editingTestimonial as any).photos
                      : (editingTestimonial as any).photoUrl
                      ? [(editingTestimonial as any).photoUrl]
                      : [];
                    return photos.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {photos.map((src, idx) => (
                          <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200">
                            <img src={src} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                const next = photos.filter((_, i) => i !== idx);
                                setEditingTestimonial({ ...editingTestimonial, photos: next, photoUrl: next[0] || '' } as any);
                              }}
                              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center text-[9px] cursor-pointer"
                            >×</button>
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-[11px] text-[#7C8598]">Optional: add screenshot/photo proof. Visitors can tap to swipe full-screen.</p>;
                  })()}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E6EE]">
                <button type="button" onClick={() => { setEditingTestimonial(null); setIsNewTestimonialDraft(false); }} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingTestimonial.author.trim() || !editingTestimonial.quote.trim()) {
                      showToast('Client Name and Quote are required.', 'error');
                      return;
                    }
                    const exists = testimonials.some(t => t.id === editingTestimonial.id);
                    if (isNewTestimonialDraft || !exists) {
                      onUpdateTestimonials([editingTestimonial, ...testimonials]);
                      showToast('Client review published!', 'success');
                    } else {
                      onUpdateTestimonials(testimonials.map(t => t.id === editingTestimonial.id ? editingTestimonial : t));
                      showToast('Client review updated!', 'success');
                    }
                    setEditingTestimonial(null);
                    setIsNewTestimonialDraft(false);
                  }}
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {isNewTestimonialDraft ? 'Publish Review' : 'Save Review'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* EDITING / DRAFT BLOG MODAL (F4 / F7) */}
        {editingBlog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => { setEditingBlog(null); setIsNewBlogDraft(false); }} className="fixed inset-0 bg-slate-950/40" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-6 w-full max-w-2xl shadow-2xl space-y-4 text-left z-10 my-8">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <h4 className="font-display font-bold text-base text-[#14171F]">
                  {isNewBlogDraft ? 'Draft New Insight Article' : 'Edit Insight Article'}
                </h4>
                <button type="button" onClick={() => { setEditingBlog(null); setIsNewBlogDraft(false); }} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-3 text-xs max-h-[65vh] overflow-y-auto pr-1">
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Article Title *</label>
                  <input type="text" value={editingBlog.title} onChange={e => setEditingBlog({ ...editingBlog, title: e.target.value })} placeholder="Clear, helpful headline..." className="s3d-input w-full px-3 py-2" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-[#4A5264] block mb-1">Author</label>
                    <input type="text" value={editingBlog.author} onChange={e => setEditingBlog({ ...editingBlog, author: e.target.value })} className="s3d-input w-full px-3 py-2" />
                  </div>
                  <div>
                    <label className="font-semibold text-[#4A5264] block mb-1">Read Time</label>
                    <input type="text" value={editingBlog.readTime} onChange={e => setEditingBlog({ ...editingBlog, readTime: e.target.value })} className="s3d-input w-full px-3 py-2" />
                  </div>
                  <div>
                    <label className="font-semibold text-[#4A5264] block mb-1">Published Date</label>
                    <input type="text" value={editingBlog.publishedAt} onChange={e => setEditingBlog({ ...editingBlog, publishedAt: e.target.value })} className="s3d-input w-full px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Short Summary</label>
                  <textarea rows={2} value={editingBlog.excerpt} onChange={e => setEditingBlog({ ...editingBlog, excerpt: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none" />
                </div>
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Full Article Body *</label>
                  <textarea rows={7} value={editingBlog.content} onChange={e => setEditingBlog({ ...editingBlog, content: e.target.value })} className="s3d-input w-full px-3 py-2 outline-none leading-relaxed" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E6EE]">
                <button type="button" onClick={() => { setEditingBlog(null); setIsNewBlogDraft(false); }} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingBlog.title.trim() || !editingBlog.content.trim()) {
                      showToast('Title and Article Body are required.', 'error');
                      return;
                    }
                    const exists = blogs.some(b => b.id === editingBlog.id);
                    if (isNewBlogDraft || !exists) {
                      onUpdateBlogs([editingBlog, ...blogs]);
                      showToast('Article published!', 'success');
                    } else {
                      onUpdateBlogs(blogs.map(b => b.id === editingBlog.id ? editingBlog : b));
                      showToast('Article updated!', 'success');
                    }
                    setEditingBlog(null);
                    setIsNewBlogDraft(false);
                  }}
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {isNewBlogDraft ? 'Publish Article' : 'Save Article'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* FULL LEGAL POLICY EDITOR MODAL + VERSION HISTORY (F5) */}
        {editingLegal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} exit={{ opacity: 0 }} onClick={() => setEditingLegal(null)} className="fixed inset-0 bg-slate-950/50" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-6 w-full max-w-3xl shadow-2xl space-y-4 text-left z-10 my-8 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <div>
                  <h4 className="font-display font-bold text-lg text-[#14171F]">Edit {editingLegal.title}</h4>
                  <p className="text-xs text-[#5B6475]">Previous version is saved automatically before overwriting.</p>
                </div>
                <button type="button" onClick={() => setEditingLegal(null)} className="p-1.5 rounded-xl bg-[#F6F7FA] hover:bg-slate-200 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Policy Title</label>
                  <input type="text" value={editingLegal.title} onChange={e => setEditingLegal({ ...editingLegal, title: e.target.value })} className="s3d-input w-full px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-[#4A5264] block mb-1">Effective / Last Updated Date</label>
                  <input type="text" value={editingLegal.lastUpdated} onChange={e => setEditingLegal({ ...editingLegal, lastUpdated: e.target.value })} className="s3d-input w-full px-3 py-2" />
                </div>
              </div>

              <div className="text-xs space-y-1.5">
                <label className="font-semibold text-[#4A5264] block">Full Policy Content</label>
                <textarea
                  rows={12}
                  value={editingLegal.content}
                  onChange={e => setEditingLegal({ ...editingLegal, content: e.target.value })}
                  className="s3d-input w-full px-4 py-3 leading-relaxed font-sans text-xs outline-none resize-y min-h-[220px]"
                  placeholder="Enter full policy wording..."
                />
              </div>

              {legalHistory.filter(h => h.key === editingLegal.key).length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#F6F7FA] border border-slate-200/70 space-y-2 text-xs">
                  <span className="font-bold text-[#14171F] flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#4F46E5]" /> Saved Version History
                  </span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {legalHistory.filter(h => h.key === editingLegal.key).map(ver => (
                      <div key={ver.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200/60">
                        <span className="text-[#4A5264] truncate">{ver.title} · {new Date(ver.savedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLegal({ key: ver.key, title: ver.title, lastUpdated: ver.lastUpdated, content: ver.content });
                            showToast('Backup loaded into editor — click Save Policy to restore.', 'info');
                          }}
                          className="text-[#4F46E5] font-semibold hover:underline shrink-0 cursor-pointer"
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E6EE]">
                <button type="button" onClick={() => setEditingLegal(null)} className="s3d-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingLegal.content.trim()) {
                      showToast('Policy content cannot be empty — existing policy kept safe.', 'error');
                      return;
                    }
                    const current = legalPages?.[editingLegal.key];
                    if (current?.content?.trim()) {
                      const nextHistory: LegalVersion[] = [
                        {
                          id: `leg-${Date.now()}`,
                          key: editingLegal.key,
                          title: current.title || editingLegal.title,
                          content: current.content,
                          lastUpdated: current.lastUpdated || 'Previous',
                          savedAt: new Date().toISOString(),
                        },
                        ...legalHistory,
                      ];
                      setLegalHistory(nextHistory);
                      saveLegalHistory(nextHistory);
                    }
                    onUpdateLegalPages({
                      ...legalPages,
                      [editingLegal.key]: {
                        title: editingLegal.title.trim() || editingLegal.key,
                        lastUpdated: editingLegal.lastUpdated.trim() || '27 Dec 2026',
                        content: editingLegal.content,
                      },
                    });
                    setEditingLegal(null);
                    showToast(`${editingLegal.title} saved with backup version.`, 'success');
                  }}
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  Save Policy
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* SOFT-DELETE 30-DAY TRASH & RESTORE MODAL (C5) */}
        {showTrashDrawer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setShowTrashDrawer(false)} className="fixed inset-0 bg-slate-950/40" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-6 w-full max-w-xl shadow-2xl space-y-4 text-left z-10 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#E2E6EE] pb-3">
                <div>
                  <h4 className="font-display font-bold text-base text-[#14171F]">Trash (30-Day Restore)</h4>
                  <p className="text-xs text-[#5B6475]">Items stay recoverable for 30 days before auto-clearing.</p>
                </div>
                <button type="button" onClick={() => setShowTrashDrawer(false)} className="p-1.5 rounded-xl bg-[#F6F7FA] cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              {trashItems.length === 0 ? (
                <p className="text-xs text-[#5B6475] py-6 text-center">Trash is empty.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {trashItems.map((item) => (
                    <div key={item.trashId} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F6F7FA] border border-slate-200/70">
                      <div className="min-w-0">
                        <div className="font-bold text-[#14171F] truncate">{item.label}</div>
                        <div className="text-[11px] text-[#7C8598] capitalize">
                          {item.entityType} · Deleted {new Date(item.deletedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => restoreFromTrash(item)}
                        className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3 h-3 text-[#4F46E5]" /> Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* PLAY STORE-STYLE FULL-SCREEN SWIPE PHOTO GALLERY (D8) */}
        {galleryState && (
          <div
            className="fixed inset-0 z-[120] bg-slate-950/92 flex flex-col items-center justify-center p-4 select-none"
            onClick={() => setGalleryState(null)}
            onTouchStart={(e) => { galleryTouchStartX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (galleryTouchStartX.current === null) return;
              const dx = e.changedTouches[0].clientX - galleryTouchStartX.current;
              galleryTouchStartX.current = null;
              if (Math.abs(dx) < 40) return;
              setGalleryState((prev) => {
                if (!prev) return null;
                const nextIdx = dx < 0
                  ? (prev.index + 1) % prev.images.length
                  : (prev.index - 1 + prev.images.length) % prev.images.length;
                return { ...prev, index: nextIdx };
              });
            }}
          >
            <button
              type="button"
              onClick={() => setGalleryState(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close gallery"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative max-w-4xl w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              {galleryState.images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setGalleryState(prev => prev ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length } : null)}
                  className="absolute left-2 sm:left-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              <img
                src={galleryState.images[galleryState.index].src}
                alt={galleryState.images[galleryState.index].caption}
                className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              {galleryState.images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setGalleryState(prev => prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null)}
                  className="absolute right-2 sm:right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
            <div className="mt-4 text-center text-white/90 text-xs font-medium">
              {galleryState.images[galleryState.index].caption} · {galleryState.index + 1} / {galleryState.images.length}
            </div>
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
