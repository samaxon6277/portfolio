'use client';

import React, { useState, useMemo } from 'react';
import { 
  FileText, Sparkles, CheckCircle2, ChevronRight, ChevronLeft, 
  Layers, ShoppingBag, Calendar, ShieldCheck, Globe, Database, 
  RotateCcw, Copy, Download, Printer, AlertTriangle, HelpCircle, Check, 
  DollarSign, Clock, Users, ArrowRight, Eye, Edit3
} from 'lucide-react';
import { useCustomUi } from '../../context/CustomUiContext';
import CustomStepper from '../ui/CustomStepper';
import CustomSelect from '../ui/CustomSelect';
import FormField from '../ui/FormField';
import CustomExportControls from '../ui/CustomExportControls';
import CustomEmptyState from '../ui/CustomEmptyState';
import CustomErrorState from '../ui/CustomErrorState';

interface ScopeFormData {
  // Step 1: Identity & Objectives
  businessName: string;
  businessCategory: string;
  projectType: string;
  mainObjective: string;
  targetAudience: string;
  timelinePreference: string;
  budgetRange: string;

  // Step 2: Architecture & Pages
  pageCount: string;
  selectedPages: string[];
  customPages: string;

  // Step 3: Features & Capabilities
  selectedFeatures: string[];
  selectedIntegrations: string[];
  hasEcommerce: boolean;
  hasBooking: boolean;
  hasAdminPanel: boolean;
  hasMultilingual: boolean;

  // Conditional: E-commerce
  ecommerceProductsCount: string;
  ecommercePaymentGateway: string;
  ecommerceShipping: string;
  ecommerceInventory: string;

  // Conditional: Booking
  bookingType: string;
  bookingStaff: string;
  bookingPayment: string;

  // Conditional: Admin
  adminRoles: string;
  adminCapabilities: string[];

  // Conditional: Multilingual
  targetLanguages: string;
  translationResponsibility: string;

  // Step 4: Assets & Responsibilities
  contentResponsibility: string;
  assetAvailability: string;
  hostingStatus: string;
  excludedItems: string;
  specialRequirements: string;
}

const INITIAL_DATA: ScopeFormData = {
  businessName: '',
  businessCategory: '',
  projectType: 'New website',
  mainObjective: 'Inbound Qualified Lead Generation',
  targetAudience: '',
  timelinePreference: '1–2 Weeks',
  budgetRange: 'From ₹35,000 (Growth Site & Web App)',

  pageCount: 'Match selected pages',
  selectedPages: ['Homepage', 'About Us', 'Services / Offerings', 'Contact'],
  customPages: '',

  selectedFeatures: [],
  selectedIntegrations: [],
  hasEcommerce: false,
  hasBooking: false,
  hasAdminPanel: false,
  hasMultilingual: false,

  ecommerceProductsCount: '1–25 Products',
  ecommercePaymentGateway: 'Stripe & Razorpay',
  ecommerceShipping: 'Flat Rate & Regional Courier Rules',
  ecommerceInventory: 'Basic Stock Count with Out-of-Stock Badges',

  bookingType: 'Service Appointments & Consultations',
  bookingStaff: 'Single Staff / Unified Calendar',
  bookingPayment: 'Free Consultation',

  adminRoles: 'Admin & Content Editor',
  adminCapabilities: ['Edit Page Copy & Images', 'View & Export Inquiries', 'Manage Blog Articles'],

  targetLanguages: 'English, Hindi',
  translationResponsibility: 'Client Provides Final Translations',

  contentResponsibility: 'Hybrid (Client supplies outline, studio edits copy)',
  assetAvailability: 'Logo & brand colors ready, photos needed',
  hostingStatus: 'Domain active, needs HTTPS cloud hosting',
  excludedItems: 'Native mobile app development, ongoing paid ad management, and photography shoots.',
  specialRequirements: ''
};

export default function WebsiteProjectScopeBuilder() {
  const { showToast, showConfirm } = useCustomUi();
  const SCOPE_DRAFT_KEY = 'samaxon_scope_builder_draft_v1';
  const [formData, setFormData] = useState<ScopeFormData>(() => {
    try {
      const saved = localStorage.getItem(SCOPE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return { ...INITIAL_DATA, ...parsed };
      }
    } catch {}
    return INITIAL_DATA;
  });
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [activeView, setActiveView] = useState<'editor' | 'preview'>('editor');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(SCOPE_DRAFT_KEY, JSON.stringify(formData));
      const label = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setSavedAt(label);
      showToast('Scope draft saved in your browser.', 'success');
    } catch {
      showToast('Could not save draft in browser storage.', 'error');
    }
  };

  const clearFieldError = (key: string) => {
    setValidationErrors(prev => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const steps = [
    { id: 'identity', label: '1. Basics', description: 'Business & Goal' },
    { id: 'sitemap', label: '2. Pages', description: 'Site Structure' },
    { id: 'features', label: '3. Features', description: 'Tools & Add-ons' },
    { id: 'responsibilities', label: '4. Boundaries', description: 'Assets & Limits' },
    { id: 'review', label: '5. Scope Doc', description: 'Review & Export' }
  ];

  const standardPagesList = [
    'Homepage',
    'About Us',
    'Services / Offerings',
    'Work / Case Studies',
    'Pricing Plans',
    'Contact',
    'Blog & Guides',
    'Client Reviews',
    'FAQ',
    'Careers',
    'Privacy Policy & Terms'
  ];

  const standardFeaturesList = [
    'Instant Lead Alerts (WhatsApp / Email)',
    'Mobile-Friendly Responsive Layout',
    'Fast Page Load Setup',
    'Custom Visual Styling',
    'Interactive Quote / ROI Calculator',
    'Search & Filters',
    'Light / Dark Theme Option',
    'Interactive Service Preview'
  ];

  const standardIntegrationsList = [
    'Google Analytics 4',
    'Google Search Console',
    'WhatsApp Business Link',
    'Telegram Alert Notifications',
    'Stripe / Razorpay Checkout',
    'Database Lead Storage',
    'Custom CRM Webhooks'
  ];

  const togglePageSelection = (page: string) => {
    setFormData(prev => ({
      ...prev,
      selectedPages: prev.selectedPages.includes(page)
        ? prev.selectedPages.filter(p => p !== page)
        : [...prev.selectedPages, page]
    }));
    clearFieldError('selectedPages');
  };

  const toggleFeatureSelection = (feat: string) => {
    setFormData(prev => ({
      ...prev,
      selectedFeatures: prev.selectedFeatures.includes(feat)
        ? prev.selectedFeatures.filter(f => f !== feat)
        : [...prev.selectedFeatures, feat]
    }));
  };

  const toggleIntegrationSelection = (integ: string) => {
    setFormData(prev => ({
      ...prev,
      selectedIntegrations: prev.selectedIntegrations.includes(integ)
        ? prev.selectedIntegrations.filter(i => i !== integ)
        : [...prev.selectedIntegrations, integ]
    }));
  };

  // Validation
  const validateStep = (stepIndex: number): boolean => {
    const errors: Record<string, string> = {};

    if (stepIndex === 0) {
      if (!formData.businessName.trim()) {
        errors.businessName = 'Enter the client or project business name.';
      }
      if (!formData.businessCategory.trim()) {
        errors.businessCategory = 'Select or enter the primary industry/category.';
      }
      if (!formData.targetAudience.trim()) {
        errors.targetAudience = 'Describe the target customer or user profile.';
      }
    }

    if (stepIndex === 1) {
      if (formData.selectedPages.length === 0 && !formData.customPages.trim()) {
        errors.selectedPages = 'Select at least one page or list custom pages.';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        setActiveView('preview');
      }
    } else {
      showToast('Please resolve the required fields before continuing.', 'warning');
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleReset = () => {
    showConfirm({
      title: 'Reset Project Scope Builder?',
      message: 'All questionnaire responses will be cleared. Do you wish to restart?',
      confirmText: 'Reset All',
      cancelText: 'Continue Editing',
      onConfirm: () => {
        setFormData(INITIAL_DATA);
        setCurrentStep(0);
        setActiveView('editor');
        setValidationErrors({});
        showToast('Scope builder cleared.', 'info');
      }
    });
  };

  // Generate Scope Document (Markdown)
  const generatedScopeMarkdown = useMemo(() => {
    const allPages = [
      ...formData.selectedPages,
      ...formData.customPages.split('\n').map(p => p.trim()).filter(Boolean)
    ];
    const pageSummary =
      formData.pageCount === 'Match selected pages'
        ? `${allPages.length} ${allPages.length === 1 ? 'page' : 'pages'}`
        : `${allPages.length} listed ${allPages.length === 1 ? 'page' : 'pages'} (estimated range: ${formData.pageCount})`;

    const milestones = formData.timelinePreference.includes('48')
      ? [
          '- **Stage 1: Initial Preview & Structure** (0–48 Hours) -> First Review',
          '- **Stage 2: Revisions & Feature Build** (Days 3–5) -> Second Review',
          '- **Stage 3: Testing & Launch** (Days 6–7) -> Go-Live Sign-Off'
        ]
      : formData.timelinePreference.includes('1–2')
        ? [
            '- **Stage 1: Design Preview & Structure** (Days 1–3) -> First Review',
            '- **Stage 2: Full Build & Selected Integrations** (Days 4–9) -> Second Review',
            '- **Stage 3: Testing, Fixes & Launch** (Days 10–14) -> Go-Live Sign-Off'
          ]
        : formData.timelinePreference.includes('3–4')
          ? [
              '- **Stage 1: Planning & Design Direction** (Week 1) -> First Review',
              '- **Stage 2: Page & Feature Build** (Weeks 2–3) -> Second Review',
              '- **Stage 3: Testing, Revisions & Launch** (Week 4) -> Go-Live Sign-Off'
            ]
          : [
              '- **Stage 1: Discovery & Design Preview** (Dates to be agreed) -> First Review',
              '- **Stage 2: Page & Feature Build** (Dates to be agreed) -> Second Review',
              '- **Stage 3: Testing & Launch** (Dates to be agreed) -> Go-Live Sign-Off'
            ];

    const discoveryPoints: string[] = [];
    if (formData.hasEcommerce) {
      discoveryPoints.push('Confirm payment provider account status and shipping rules.');
    }
    if (formData.hasBooking) {
      discoveryPoints.push('Confirm booking hours, time slots, and calendar rules.');
    }
    if (formData.hasMultilingual) {
      discoveryPoints.push('Confirm which languages launch first and who supplies translations.');
    }
    discoveryPoints.push('Confirm domain registrar details to plan launch DNS updates.');
    discoveryPoints.push('Confirm the email address that should receive contact form inquiries.');

    let md = `# Website Project Scope\n`;
    md += `**Client / Business:** ${formData.businessName.trim() || '[Not entered yet]'}\n`;
    md += `**Industry:** ${formData.businessCategory.trim() || '[Not entered yet]'}\n`;
    md += `**Project Type:** ${formData.projectType}\n`;
    md += `**Target Timeline:** ${formData.timelinePreference}\n`;
    md += `**Estimated Budget:** ${formData.budgetRange}\n`;
    md += `**Date Prepared:** ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}\n\n`;
    md += `---\n\n`;

    md += `## 1. Summary & Main Goal\n`;
    md += `This scope outlines a ${formData.projectType.toLowerCase()} for **${formData.businessName.trim() || 'the Client'}** focused on: **${formData.mainObjective}**.\n\n`;
    md += `- **Main Goal:** ${formData.mainObjective}\n`;
    md += `- **Target Audience:** ${formData.targetAudience.trim() || 'Not specified yet.'}\n\n`;

    md += `## 2. Included Pages (${allPages.length})\n`;
    md += `Planned scope: **${pageSummary}**.\n\n`;
    if (allPages.length > 0) {
      allPages.forEach((page, idx) => {
        md += `${idx + 1}. **${page}**\n`;
      });
    } else {
      md += `- No pages selected yet.\n`;
    }
    md += `\n`;

    md += `## 3. Selected Features\n`;
    if (formData.selectedFeatures.length > 0) {
      formData.selectedFeatures.forEach(feat => {
        md += `- **${feat}**\n`;
      });
    } else {
      md += `- No extra feature modules selected.\n`;
    }
    md += `\n`;

    if (formData.hasEcommerce) {
      md += `### Online Store Details\n`;
      md += `- **Catalog Size:** ${formData.ecommerceProductsCount}\n`;
      md += `- **Payment Option:** ${formData.ecommercePaymentGateway}\n`;
      md += `- **Shipping Rules:** ${formData.ecommerceShipping}\n`;
      md += `- **Inventory Tracking:** ${formData.ecommerceInventory}\n\n`;
    }

    if (formData.hasBooking) {
      md += `### Booking Details\n`;
      md += `- **Booking Type:** ${formData.bookingType}\n`;
      md += `- **Calendar Setup:** ${formData.bookingStaff}\n`;
      md += `- **Payment Option:** ${formData.bookingPayment}\n\n`;
    }

    if (formData.hasAdminPanel) {
      md += `### Admin Panel Details\n`;
      md += `- **User Roles:** ${formData.adminRoles}\n`;
      md += `- **Included Actions:** ${formData.adminCapabilities.join(', ')}\n\n`;
    }

    if (formData.hasMultilingual) {
      md += `### Multi-Language Details\n`;
      md += `- **Languages:** ${formData.targetLanguages}\n`;
      md += `- **Translations:** ${formData.translationResponsibility}\n\n`;
    }

    md += `## 4. Selected Integrations\n`;
    if (formData.selectedIntegrations.length > 0) {
      formData.selectedIntegrations.forEach(integ => {
        md += `- **${integ}**\n`;
      });
    } else {
      md += `- No third-party integrations selected.\n`;
    }
    md += `\n`;

    md += `## 5. Content, Assets & Hosting\n`;
    md += `- **Copywriting:** ${formData.contentResponsibility}\n`;
    md += `- **Brand Assets:** ${formData.assetAvailability}\n`;
    md += `- **Hosting:** ${formData.hostingStatus}\n\n`;

    md += `## 6. Out of Scope (Not Included)\n`;
    md += `${formData.excludedItems.trim() || 'None listed yet.'}\n\n`;

    md += `## 7. Client Responsibilities\n`;
    md += `1. Provide domain access when ready to launch.\n`;
    md += `2. Share any required third-party account access safely.\n`;
    md += `3. Assign one point of contact to review and approve milestones.\n\n`;

    md += `## 8. Suggested Milestones\n`;
    md += `${milestones.join('\n')}\n\n`;

    md += `## 9. Questions to Confirm Before Starting\n`;
    discoveryPoints.forEach((pt, idx) => {
      md += `${idx + 1}. ${pt}\n`;
    });
    md += `\n`;

    md += `---\n*Draft created with SamaXon Project Scope Builder (https://samaxon.site/tools/website-project-scope-builder). Review and confirm all items before signing.*\n`;
    return md;
  }, [formData]);

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(formData, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `website-project-scope-${Date.now()}.json`);
    dlAnchor.click();
    showToast('Project scope JSON exported.', 'success');
  };

  const handleExportMarkdown = () => {
    const blob = new Blob([generatedScopeMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `website-project-scope-${Date.now()}.md`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Markdown scope downloaded.', 'success');
  };

  const handleExportTxt = () => {
    const textContent = generatedScopeMarkdown.replace(/#/g, '').replace(/\*\*/g, '');
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `website-project-scope-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Plain text scope downloaded.', 'success');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in text-[#151821]" id="project-scope-builder-tool">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-[32px] soft-bento-card relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-[#6355E8]/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6355E8]/10 border border-[#6355E8]/20 text-[#6355E8] text-xs font-mono font-bold uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Scope Builder</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView(activeView === 'editor' ? 'preview' : 'editor')}
                className="px-3.5 py-2 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                {activeView === 'editor' ? <Eye className="w-3.5 h-3.5 text-[#6355E8]" /> : <Edit3 className="w-3.5 h-3.5 text-[#6355E8]" />}
                <span>{activeView === 'editor' ? 'Preview Scope' : 'Edit Inputs'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                aria-label="Reset all inputs"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#151821]">
            Website Project Scope Builder
          </h2>
          <p className="text-xs sm:text-sm text-[#5A6275] max-w-3xl leading-relaxed">
            Organize your project requirements into a clear, shareable scope document listing deliverables, features, integrations, and timeline notes.
          </p>
        </div>
      </div>

      {/* Stepper Navigation */}
      <CustomStepper
        steps={steps}
        currentStep={currentStep}
        onStepClick={(step) => {
          setCurrentStep(step);
          setActiveView('editor');
        }}
        allowStepClick={true}
      />

      {/* Workspace Area */}
      {activeView === 'preview' || currentStep === 4 ? (
        /* Preview / Result Mode */
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl soft-card-elevated">
            <div>
              <h3 className="font-display text-base font-bold text-[#151821]">
                Website Project Scope Document
              </h3>
              <p className="text-xs text-[#5A6275]">
                Draft built strictly from your entries and selections.
              </p>
            </div>

            <CustomExportControls
              onExportMarkdown={handleExportMarkdown}
              onExportJson={handleExportJson}
              onExportTxt={handleExportTxt}
              onPrint={() => window.print()}
              copyText={generatedScopeMarkdown}
              copyLabel="Copy Scope Document"
            />
          </div>

          <div className="p-6 sm:p-10 rounded-3xl soft-bento-card text-[#151821] leading-relaxed space-y-4">
            <div data-lenis-prevent className="space-y-2.5 soft-input p-6 rounded-2xl overflow-y-auto max-h-[600px] text-xs sm:text-sm">
              {generatedScopeMarkdown.split('\n').map((line, i) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={i} className="h-1.5" />;
                if (trimmed === '---') return <hr key={i} className="border-slate-200 my-3" />;
                if (trimmed.startsWith('# ')) {
                  return <h3 key={i} className="font-display text-lg font-bold text-[#151821] pt-1">{trimmed.slice(2)}</h3>;
                }
                if (trimmed.startsWith('## ')) {
                  return <h4 key={i} className="font-display text-sm sm:text-base font-bold text-[#6355E8] pt-3">{trimmed.slice(3)}</h4>;
                }
                if (trimmed.startsWith('### ')) {
                  return <h5 key={i} className="font-bold text-xs sm:text-sm text-[#151821] pt-2">{trimmed.slice(4)}</h5>;
                }
                const renderInline = (text: string) =>
                  text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, idx) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={idx} className="font-semibold text-[#151821]">{part.slice(2, -2)}</strong>;
                    }
                    if (part.startsWith('*') && part.endsWith('*')) {
                      return <em key={idx} className="italic text-[#5A6275]">{part.slice(1, -1)}</em>;
                    }
                    return <span key={idx}>{part}</span>;
                  });
                if (trimmed.startsWith('- ')) {
                  return <div key={i} className="pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-[#6355E8]">{renderInline(trimmed.slice(2))}</div>;
                }
                return <p key={i} className="text-[#151821]">{renderInline(trimmed)}</p>;
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={() => {
                setActiveView('editor');
                setCurrentStep(3);
              }}
              className="px-5 py-2.5 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Step 4: Boundaries</span>
            </button>
          </div>
        </div>
      ) : (
        /* Editor Mode */
        <div className="p-6 sm:p-8 rounded-3xl soft-bento-card space-y-8 animate-fade-in">
          {/* STEP 1: Foundation */}
          {currentStep === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-black/[0.06] pb-4">
                <h3 className="font-display text-lg font-bold text-[#151821]">
                  Step 1: Project Identity & Business Foundation
                </h3>
                <p className="text-xs text-[#5A6275] mt-1">
                  Define the core entity, strategic ambition, and delivery parameters.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  label="Business or Brand Name"
                  required
                  error={validationErrors.businessName}
                  description="Legal or commercial name of the client business."
                >
                  <input
                    type="text"
                    value={formData.businessName}
                    onChange={(e) => {
                      setFormData({ ...formData, businessName: e.target.value });
                      clearFieldError('businessName');
                    }}
                    placeholder="e.g. Royal Mirage Luxury Banquets"
                    className="w-full h-11 px-3.5 text-xs soft-input rounded-xl focus:outline-none"
                  />
                </FormField>

                <FormField
                  label="Industry & Sector"
                  required
                  error={validationErrors.businessCategory}
                  description="Primary business type."
                >
                  <input
                    type="text"
                    value={formData.businessCategory}
                    onChange={(e) => {
                      setFormData({ ...formData, businessCategory: e.target.value });
                      clearFieldError('businessCategory');
                    }}
                    placeholder="e.g. Hospitality & Event Venues"
                    className="w-full h-11 px-3.5 text-xs soft-input rounded-xl focus:outline-none"
                  />
                </FormField>

                <CustomSelect
                  label="Project Type"
                  value={formData.projectType}
                  onChange={(val) => setFormData({ ...formData, projectType: val })}
                  options={[
                    { value: 'New website', label: 'New Website' },
                    { value: 'Website redesign', label: 'Website Redesign' },
                    { value: 'Landing page', label: 'Landing Page' },
                    { value: 'E-commerce website', label: 'Online Store' },
                    { value: 'Booking website', label: 'Booking & Reservations Website' },
                    { value: 'Corporate website', label: 'Company Website' },
                    { value: 'Web application', label: 'Custom Web Application' },
                    { value: 'CMS website', label: 'Blog / Editable Content Website' }
                  ]}
                />

                <CustomSelect
                  label="Main Website Goal"
                  value={formData.mainObjective}
                  onChange={(val) => setFormData({ ...formData, mainObjective: val })}
                  options={[
                    { value: 'Inbound Qualified Lead Generation', label: 'Generate Leads & Inquiries' },
                    { value: 'Direct Checkout & Online Sales', label: 'Sell Products Online' },
                    { value: 'Client Appointment & Table Reservations', label: 'Take Bookings & Appointments' },
                    { value: 'Brand Credibility & Information', label: 'Share Company Info & Credibility' },
                    { value: 'Product Catalog & Quote Requests', label: 'Catalog & Quote Requests' }
                  ]}
                />

                <div className="md:col-span-2">
                  <FormField
                    label="Target Customers"
                    required
                    error={validationErrors.targetAudience}
                    description="Who will visit the site and what do they need?"
                  >
                    <textarea
                      rows={2}
                      value={formData.targetAudience}
                      onChange={(e) => {
                        setFormData({ ...formData, targetAudience: e.target.value });
                        clearFieldError('targetAudience');
                      }}
                      placeholder="e.g. Families and event planners looking for clear pricing and quick availability."
                      className="w-full p-3 text-xs soft-input rounded-xl focus:outline-none"
                    />
                  </FormField>
                </div>

                <CustomSelect
                  label="Target Delivery Timeline"
                  value={formData.timelinePreference}
                  onChange={(val) => setFormData({ ...formData, timelinePreference: val })}
                  options={[
                    { value: '48-Hour Rapid Delivery', label: '48-Hour Demo & 1 Week Launch', badge: 'Express' },
                    { value: '1–2 Weeks', label: '1–2 Weeks' },
                    { value: '3–4 Weeks', label: '3–4 Weeks' },
                    { value: 'Flexible / Discovery First', label: 'Flexible / Planning First' }
                  ]}
                />

                <CustomSelect
                  label="Estimated Budget (INR)"
                  value={formData.budgetRange}
                  onChange={(val) => setFormData({ ...formData, budgetRange: val })}
                  options={[
                    { value: 'From ₹15,000 (Launch Website)', label: 'From ₹15,000 (Launch Website)' },
                    { value: 'From ₹35,000 (Growth Site & Web App)', label: 'From ₹35,000 (Growth Site & Web App)' },
                    { value: 'From ₹80,000 (Apps & AI Systems)', label: 'From ₹80,000 (Apps & AI Systems)' },
                    { value: 'Custom Quote (Multi-Platform)', label: 'Custom Quote (Multi-Platform)' }
                  ]}
                />
              </div>
            </div>
          )}

          {/* STEP 2: Architecture & Pages */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-black/[0.06] pb-4">
                <h3 className="font-display text-lg font-bold text-[#151821]">
                  Step 2: Information Architecture & Page Inventory
                </h3>
                <p className="text-xs text-[#5A6275] mt-1">
                  Select core templates and specify required structural pages.
                </p>
              </div>

              <div className="space-y-4">
                <CustomSelect
                  label="Estimated Total Page Count"
                  value={formData.pageCount}
                  onChange={(val) => setFormData({ ...formData, pageCount: val })}
                  options={[
                    { value: 'Match selected pages', label: `Match selected pages (${formData.selectedPages.length + formData.customPages.split('\n').map(p => p.trim()).filter(Boolean).length})` },
                    { value: '1–3 Pages', label: '1–3 Pages' },
                    { value: '4–10 Pages', label: '4–10 Pages' },
                    { value: '10–25 Pages', label: '10–25 Pages' },
                    { value: '25+ Pages', label: '25+ Pages' }
                  ]}
                />

                <div>
                  <label className="block text-xs font-bold text-[#151821] uppercase tracking-wider mb-2">
                    Select Included Pages
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {standardPagesList.map(page => {
                      const isSelected = formData.selectedPages.includes(page);
                      return (
                        <button
                          key={page}
                          type="button"
                          onClick={() => togglePageSelection(page)}
                          className={`p-3 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'soft-pill-primary text-white'
                              : 'soft-card-elevated text-[#151821] hover:border-[#6355E8]/30'
                          }`}
                        >
                          <span className="truncate">{page}</span>
                          {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {validationErrors.selectedPages && (
                    <p className="text-xs text-rose-600 font-medium mt-2" role="alert">
                      {validationErrors.selectedPages}
                    </p>
                  )}
                </div>

                <FormField
                  label="Custom Pages (One per line)"
                  description="List any extra pages specific to this project."
                >
                  <textarea
                    rows={3}
                    value={formData.customPages}
                    onChange={(e) => {
                      setFormData({ ...formData, customPages: e.target.value });
                      clearFieldError('selectedPages');
                    }}
                    placeholder="e.g. Booking Page&#10;Menu Page&#10;Photo Gallery"
                    className="w-full p-3 text-xs soft-input rounded-xl focus:outline-none"
                  />
                </FormField>
              </div>
            </div>
          )}

          {/* STEP 3: Features & Conditional Logic */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-black/[0.06] pb-4">
                <h3 className="font-display text-lg font-bold text-[#151821]">
                  Step 3: Functional Modules & Third-Party Integrations
                </h3>
                <p className="text-xs text-[#5A6275] mt-1">
                  Activate custom capability modules and external SaaS connections.
                </p>
              </div>

              {/* Core Features */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-[#151821] uppercase tracking-wider">
                  Core Interactive Features
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {standardFeaturesList.map(feat => {
                    const isSelected = formData.selectedFeatures.includes(feat);
                    return (
                      <button
                        key={feat}
                        type="button"
                        onClick={() => toggleFeatureSelection(feat)}
                        className={`p-3 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'soft-pill-primary text-white'
                            : 'soft-card-elevated text-[#151821] hover:border-[#6355E8]/30'
                        }`}
                      >
                        <span>{feat}</span>
                        {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Major Conditional Modules */}
              <div className="p-4 rounded-2xl soft-input space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#151821] block">
                  Complex Modules (Select to reveal specific questions)
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    type="button"
                    aria-pressed={formData.hasEcommerce}
                    onClick={() => setFormData({ ...formData, hasEcommerce: !formData.hasEcommerce })}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer text-center transition-all ${
                      formData.hasEcommerce ? 'soft-pill-primary text-white border-transparent' : 'soft-card-elevated text-[#151821] border-white/80'
                    }`}
                  >
                    <ShoppingBag className={`w-5 h-5 ${formData.hasEcommerce ? 'text-white' : 'text-[#6355E8]'}`} />
                    <span className="text-xs font-bold">E-Commerce</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={formData.hasBooking}
                    onClick={() => setFormData({ ...formData, hasBooking: !formData.hasBooking })}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer text-center transition-all ${
                      formData.hasBooking ? 'soft-pill-primary text-white border-transparent' : 'soft-card-elevated text-[#151821] border-white/80'
                    }`}
                  >
                    <Calendar className={`w-5 h-5 ${formData.hasBooking ? 'text-white' : 'text-[#6355E8]'}`} />
                    <span className="text-xs font-bold">Reservations</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={formData.hasAdminPanel}
                    onClick={() => setFormData({ ...formData, hasAdminPanel: !formData.hasAdminPanel })}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer text-center transition-all ${
                      formData.hasAdminPanel ? 'soft-pill-primary text-white border-transparent' : 'soft-card-elevated text-[#151821] border-white/80'
                    }`}
                  >
                    <Database className={`w-5 h-5 ${formData.hasAdminPanel ? 'text-white' : 'text-[#6355E8]'}`} />
                    <span className="text-xs font-bold">Admin Portal</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={formData.hasMultilingual}
                    onClick={() => setFormData({ ...formData, hasMultilingual: !formData.hasMultilingual })}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer text-center transition-all ${
                      formData.hasMultilingual ? 'soft-pill-primary text-white border-transparent' : 'soft-card-elevated text-[#151821] border-white/80'
                    }`}
                  >
                    <Globe className={`w-5 h-5 ${formData.hasMultilingual ? 'text-white' : 'text-[#6355E8]'}`} />
                    <span className="text-xs font-bold">Multilingual</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Questions: E-commerce */}
              {formData.hasEcommerce && (
                <div className="p-5 rounded-2xl soft-card-elevated border border-amber-200 space-y-4 animate-fade-in">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
                    <ShoppingBag className="w-4 h-4 text-amber-600" />
                    <span>E-Commerce Scope Specifics</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CustomSelect
                      label="Initial SKU / Product Quantity"
                      value={formData.ecommerceProductsCount}
                      onChange={(val) => setFormData({ ...formData, ecommerceProductsCount: val })}
                      options={[
                        { value: '1–25 Products', label: '1–25 Products' },
                        { value: '26–100 Products', label: '26–100 Products' },
                        { value: '100–500 Products', label: '100–500 Products' },
                        { value: '500+ Large Inventory', label: '500+ Large Inventory' }
                      ]}
                    />
                    <CustomSelect
                      label="Payment Processing Gateway"
                      value={formData.ecommercePaymentGateway}
                      onChange={(val) => setFormData({ ...formData, ecommercePaymentGateway: val })}
                      options={[
                        { value: 'Stripe & Razorpay', label: 'Stripe & Razorpay (Cards, UPI, Netbanking)' },
                        { value: 'PayPal & Stripe', label: 'PayPal & Stripe (Global Credit Cards)' },
                        { value: 'Cash On Delivery / Offline Invoice', label: 'Cash on Delivery with Phone Verification' }
                      ]}
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Questions: Booking */}
              {formData.hasBooking && (
                <div className="p-5 rounded-2xl soft-card-elevated border border-sky-200 space-y-4 animate-fade-in">
                  <div className="flex items-center gap-2 text-sky-900 font-bold text-xs uppercase tracking-wider">
                    <Calendar className="w-4 h-4 text-sky-600" />
                    <span>Reservation & Booking Parameters</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CustomSelect
                      label="Booking Nature"
                      value={formData.bookingType}
                      onChange={(val) => setFormData({ ...formData, bookingType: val })}
                      options={[
                        { value: 'Service Appointments & Consultations', label: 'Service Appointments (Time-slot based)' },
                        { value: 'Banquet & Venue Full-Day Reservations', label: 'Banquet / Venue (Date-range or Hall based)' },
                        { value: 'Multi-seat Workshop / Event Tickets', label: 'Event Ticketing with Capacity Caps' }
                      ]}
                    />
                    <CustomSelect
                      label="Staff & Resource Allocation"
                      value={formData.bookingStaff}
                      onChange={(val) => setFormData({ ...formData, bookingStaff: val })}
                      options={[
                        { value: 'Single Staff / Unified Calendar', label: 'Single Unified Venue Calendar' },
                        { value: 'Multi-staff / Individual Specialists', label: 'Multi-Staff Routing' }
                      ]}
                    />
                  </div>
                </div>
              )}

              {/* Third-party Integrations */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-[#151821] uppercase tracking-wider">
                  Third-Party Integrations
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {standardIntegrationsList.map(integ => {
                    const isSelected = formData.selectedIntegrations.includes(integ);
                    return (
                      <button
                        key={integ}
                        type="button"
                        onClick={() => toggleIntegrationSelection(integ)}
                        className={`p-3 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'soft-pill-primary text-white'
                            : 'soft-card-elevated text-[#151821] hover:border-[#6355E8]/30'
                        }`}
                      >
                        <span className="truncate">{integ}</span>
                        {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Responsibilities & Boundaries */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-black/[0.06] pb-4">
                <h3 className="font-display text-lg font-bold text-[#151821]">
                  Step 4: Asset Responsibilities & Out-of-Scope Exclusions
                </h3>
                <p className="text-xs text-[#5A6275] mt-1">
                  Clarify client vs agency duties to avoid scope creep.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <CustomSelect
                  label="Content & Copywriting"
                  value={formData.contentResponsibility}
                  onChange={(val) => setFormData({ ...formData, contentResponsibility: val })}
                  options={[
                    { value: 'Hybrid (Client supplies outline, studio edits copy)', label: 'Hybrid (Client outline + studio edits)' },
                    { value: 'Client provides all final copy', label: 'Client provides all final copy' },
                    { value: 'Studio writes copy from client notes', label: 'Studio writes copy from notes' }
                  ]}
                />

                <CustomSelect
                  label="Brand Assets & Photos"
                  value={formData.assetAvailability}
                  onChange={(val) => setFormData({ ...formData, assetAvailability: val })}
                  options={[
                    { value: 'Logo & brand colors ready, photos needed', label: 'Logo ready, photos needed' },
                    { value: 'Complete brand pack ready', label: 'Complete brand pack ready' },
                    { value: 'Needs logo and brand design too', label: 'Needs logo & design too' }
                  ]}
                />

                <CustomSelect
                  label="Hosting Setup"
                  value={formData.hostingStatus}
                  onChange={(val) => setFormData({ ...formData, hostingStatus: val })}
                  options={[
                    { value: 'Domain active, needs HTTPS cloud hosting', label: 'Domain active, needs cloud hosting' },
                    { value: 'Client has existing hosting', label: 'Client has existing hosting' },
                    { value: 'New project, needs domain and hosting', label: 'Needs domain & hosting' }
                  ]}
                />

                <div className="md:col-span-2">
                  <FormField
                    label="Explicit Out-of-Scope Exclusions"
                    description="Items specifically NOT included in this engagement to avoid misunderstandings."
                  >
                    <textarea
                      rows={3}
                      value={formData.excludedItems}
                      onChange={(e) => setFormData({ ...formData, excludedItems: e.target.value })}
                      placeholder="e.g. Mobile app development (iOS/Android), ongoing ad spend, content migration for legacy 500 blog posts."
                      className="w-full p-3 text-xs soft-input rounded-xl focus:outline-none"
                    />
                  </FormField>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-black/[0.06]">
            {currentStep > 0 ? (
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-5 py-2.5 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            ) : <div />}

            <div className="flex flex-wrap items-center gap-2.5">
              {savedAt && (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                  Saved {savedAt}
                </span>
              )}
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-4 py-2.5 rounded-xl soft-pill-secondary text-[#151821] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="px-6 py-2.5 rounded-xl soft-pill-primary text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2"
              >
                <span>{currentStep === 3 ? 'Generate Scope Document' : 'Continue'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
