'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  FileText,
  Globe,
  Layers,
  MapPin,
  Sparkles,
  Upload,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import SEO from '../components/SEO';
import { DEFAULT_JOBS } from '../utils/defaultData';
import { JobListing, JobApplication, DepartmentType } from '../types';
import { supabaseService } from '../utils/supabaseService';
import { isSupabaseConfigured } from '../utils/supabase';
import { getWhatsAppInquiryUrl } from '../config/siteConfig';
import { SendButton, SendButtonState } from '../components/ui/SendButton';
import { useCustomUi } from '../context/CustomUiContext';
import CustomSelect from '../components/CustomSelect';
import CustomDropzone from '../components/ui/CustomDropzone';
import SuccessRewardCard from '../components/ui/SuccessRewardCard';
import PageHeroBanner from '../components/ui/PageHeroBanner';

const DEPARTMENTS: { value: 'all' | DepartmentType; label: string }[] = [
  { value: 'all', label: 'All Open Roles' },
  { value: 'Development', label: 'Engineering' },
  { value: 'Design', label: 'UI/UX Design' },
  { value: 'SEO', label: 'SEO & Growth' },
  { value: 'Operations', label: 'Operations' },
  { value: 'Sales', label: 'Strategy & Sales' },
];

export default function Careers() {
  const { showToast } = useCustomUi();
  const [jobsList, setJobsList] = useState<JobListing[]>(() => {
    const sanitizedDefaults = DEFAULT_JOBS.map((j) => ({
      ...j,
      salaryRange: (j.salaryRange || '').replace('₹60,005', '₹60,000'),
    }));
    if (typeof window === 'undefined') return sanitizedDefaults;
    try {
      const storedJobs = localStorage.getItem('samaxon_job_postings');
      if (storedJobs) {
        const parsed: JobListing[] = JSON.parse(storedJobs);
        if (Array.isArray(parsed) && parsed.some((j) => j && j.status === 'Open')) {
          return parsed.map((j) => ({
            ...j,
            salaryRange: (j.salaryRange || '').replace('₹60,005', '₹60,000'),
          }));
        }
      }
      localStorage.setItem('samaxon_job_postings', JSON.stringify(sanitizedDefaults));
    } catch {
      // Fallback to sanitized defaults
    }
    return sanitizedDefaults;
  });
  const [activeDept, setActiveDept] = useState<'all' | DepartmentType>('all');
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Candidate Application Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    positionApplied: '',
    department: 'Development' as DepartmentType,
    experienceYears: '2-4 Years',
    currentRole: '',
    skills: '',
    portfolioUrl: '',
    linkedinUrl: '',
    expectedSalary: '',
    whyJoin: '',
    resumeFileName: '',
    resumeBase64: '',
  });

  const [rawResumeFile, setRawResumeFile] = useState<File | null>(null);
  const [sendButtonState, setSendButtonState] = useState<SendButtonState>('idle');
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitFailed, setSubmitFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});
  const [applyMode, setApplyMode] = useState<'form' | 'resume'>('form');

  const allOpenJobs = jobsList.filter((j) => j.status === 'Open');
  const openJobs = allOpenJobs.filter(
    (j) => activeDept === 'all' || j.department === activeDept
  );
  const availableDepts = DEPARTMENTS.filter(
    (d) => d.value === 'all' || allOpenJobs.some((j) => j.department === d.value)
  );

  const handleSelectRoleToApply = (job: JobListing) => {
    setSelectedJob(job);
    setFormData((prev) => ({
      ...prev,
      positionApplied: job.title,
      department: job.department,
    }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const processSelectedFile = (file: File) => {
    if (file.type !== 'application/pdf') {
      showToast('Ye file PDF nahi hai. Sirf PDF file upload karo (4MB se chhoti).', 'error');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showToast('Ye file thodi badi hai. 4MB se chhoti PDF upload karo.', 'error');
      return;
    }

    setRawResumeFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        resumeFileName: file.name,
        resumeBase64: reader.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processSelectedFile(file);
  };

  // uploadResumePDF returns a placeholder samaxon.site/resumes/... URL when
  // storage is unavailable or the upload fails. That link is dead, so it
  // must be treated as a failed upload — never submitted or shown as saved.
  const isRealResumeUrl = (url: string) =>
    Boolean(url) && !url.startsWith('https://samaxon.site/resumes/');

  const failSubmit = (message: string) => {
    setSubmitFailed(true);
    setFormError(message);
    setSendButtonState('error');
    setTimeout(() => setSendButtonState('idle'), 2500);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitFailed(false);

    // Resume-only mode: just the PDF, no name/WhatsApp/details.
    if (applyMode === 'resume') {
      if (!rawResumeFile) {
        setFormError('Please add your PDF resume first — drag & drop it above, or click to browse.');
        setSendButtonState('error');
        setTimeout(() => setSendButtonState('idle'), 2500);
        return;
      }
      setSendButtonState('processing');
      try {
        const uploadedUrl = await supabaseService.uploadResumePDF(rawResumeFile).catch(() => '');
        if (!isRealResumeUrl(uploadedUrl)) {
          failSubmit(
            'Sorry, your resume could not be uploaded just now, so your application has not been submitted. Please check your connection and try again, or send your CV to us on WhatsApp below.'
          );
          return;
        }
        const finalResumeData = uploadedUrl;
        const appliedRole =
          formData.positionApplied || selectedJob?.title || 'General Application';
        const newApplication: JobApplication = {
          id: `app-${Date.now()}`,
          full_name: 'Resume Upload (details in CV)',
          gender: 'Not Specified',
          age: '',
          city: '',
          phone: '',
          whatsapp: '',
          email: '',
          education: 'See attached resume',
          experience: '',
          languages: '',
          position: appliedRole,
          expected_salary: 'Open',
          why_hire: `Resume-only application — ${rawResumeFile.name}`,
          voice_sample_link: '',
          resume_url: finalResumeData,
          status: 'New',
          created_at: new Date().toISOString(),
        };
        const dbSaved = isSupabaseConfigured
          ? await supabaseService.upsertJobApplication(newApplication).catch(() => false)
          : false;
        if (!dbSaved) {
          failSubmit(
            'Sorry, we could not save your application just now — it has not reached us yet. Please try again, or send your CV to us on WhatsApp below.'
          );
          return;
        }
        setSendButtonState('success');
        setTimeout(() => setApplicationSubmitted(true), 600);
      } catch {
        failSubmit(
          'Sorry, something went wrong while submitting — your application has not reached us yet. Please try again, or send your CV to us on WhatsApp below.'
        );
      }
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errs: Record<string, boolean> = {
      fullName: !formData.fullName.trim(),
      email: !formData.email.trim() || !emailRegex.test(formData.email.trim()),
      phone: !formData.phone.trim(),
      city: !formData.city.trim(),
      skills: !formData.skills.trim(),
      whyJoin: !formData.whyJoin.trim(),
      portfolioUrl: !formData.portfolioUrl.trim(),
    };
    setFieldErrors(errs);

    if (errs.fullName || errs.email || errs.phone) {
      setFormError('Please fill in your full name, a valid email address, and WhatsApp/phone number.');
      setSendButtonState('error');
      setTimeout(() => setSendButtonState('idle'), 2500);
      return;
    }

    if (errs.city || errs.skills || errs.whyJoin) {
      setFormError('Please complete your city, core skills, and a brief note on a recent project.');
      setSendButtonState('error');
      setTimeout(() => setSendButtonState('idle'), 2500);
      return;
    }

    let normalizedPortfolioUrl = formData.portfolioUrl.trim();
    if (!normalizedPortfolioUrl) {
      setFormError('Please share your GitHub, portfolio, or Figma link.');
      setSendButtonState('error');
      setTimeout(() => setSendButtonState('idle'), 2500);
      return;
    }
    if (!/^https?:\/\//i.test(normalizedPortfolioUrl)) {
      normalizedPortfolioUrl = `https://${normalizedPortfolioUrl}`;
    }

    const appliedRole = formData.positionApplied || selectedJob?.title || 'General Builder Application';
    setSendButtonState('processing');

    try {
      let finalResumeData = '';
      if (rawResumeFile) {
        const uploadedUrl = await supabaseService.uploadResumePDF(rawResumeFile).catch(() => '');
        if (!isRealResumeUrl(uploadedUrl)) {
          failSubmit(
            'Sorry, your resume could not be uploaded just now, so your application has not been submitted (we did not want to save a broken resume link). Please try again, or send your CV to us on WhatsApp below.'
          );
          return;
        }
        finalResumeData = uploadedUrl;
      }

      const newApplication: JobApplication = {
        id: `app-${Date.now()}`,
        full_name: formData.fullName.trim(),
        gender: 'Not Specified',
        age: '',
        city: formData.city.trim() || 'India',
        phone: formData.phone.trim(),
        whatsapp: formData.phone.trim(),
        email: formData.email.trim(),
        education: formData.skills.trim() || 'Portfolio Provided',
        experience: formData.experienceYears,
        languages: 'English, Hindi',
        position: appliedRole,
        expected_salary: formData.expectedSalary.trim() || 'Open',
        why_hire: `${formData.whyJoin.trim()}${normalizedPortfolioUrl ? ` | Portfolio: ${normalizedPortfolioUrl}` : ''}`,
        voice_sample_link: normalizedPortfolioUrl,
        resume_url: finalResumeData,
        status: 'New',
        created_at: new Date().toISOString(),
      };

      const dbSaved = isSupabaseConfigured
        ? await supabaseService.upsertJobApplication(newApplication).catch(() => false)
        : false;
      if (!dbSaved) {
        failSubmit(
          'Sorry, we could not save your application just now — it has not reached us yet. Please check your connection and try again, or send your details and CV to us on WhatsApp below.'
        );
        return;
      }

      setSendButtonState('success');
      setTimeout(() => {
        setApplicationSubmitted(true);
      }, 600);
    } catch {
      failSubmit(
        'Sorry, something went wrong while submitting — your application has not reached us yet. Please try again, or send your details and CV to us on WhatsApp below.'
      );
    }
  };

  return (
    <div
      className="min-h-screen bg-[#EEF0F4] text-[#171A24] pb-8 sm:pb-10 space-y-12 sm:space-y-14 text-left overflow-x-clip"
      id="careers-viewport"
    >
      <SEO
        title="Careers at SamaXon Digital Solutions — Join Our Engineering & Design Studio"
        description="Explore open remote and Delhi-NCR roles at SamaXon Digital Solutions. We hire practical React/TypeScript engineers, UI/UX product designers, and technical SEO specialists."
        canonicalPath="/careers"
      />

      {/* Full-Bleed Deep-Blue Hero Header */}
      <PageHeroBanner maxWidthClass="max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.14] border border-white/[0.18] text-white text-[12px] font-semibold inline-flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
                <span>Careers &amp; Talent Network</span>
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.14] text-[12px] font-semibold text-[#D6E3FF]">
                Remote-First &middot; Delhi-NCR Studio
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-[-0.03em] leading-[1.12]">
              Build calm, fast software with{' '}
              <span className="text-[#9EC1FF]">zero agency bloat.</span>
            </h1>

            <p className="text-[16px] text-[#C7D7FF] leading-relaxed max-w-2xl">
              SamaXon is a founder-led studio collaborating with remote specialists on clean typography, fast loading sites, and practical web tools.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#open-positions"
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#F1F5FF] text-[#0B1736] font-bold px-6 py-3.5 text-[14px] transition-colors"
              >
                <span>View Open Positions ({allOpenJobs.length})</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </a>
              <a
                href="#application-form"
                className="inline-flex items-center gap-2 rounded-full bg-white/[0.10] hover:bg-white/[0.16] border border-white/[0.18] text-white font-semibold px-6 py-3.5 text-[14px] transition-colors"
              >
                <span>Submit General Application</span>
              </a>
            </div>
          </div>

          {/* Right Culture & Perks Cards on Deep Blue */}
          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-white/[0.07] p-4 sm:p-5 border border-white/[0.14] space-y-3">
              {[
                {
                  title: 'Ship Real Code, Not Slide Decks',
                  desc: 'Work directly with founders on React 19, TypeScript, Tailwind, and AI automation pipelines.',
                  badge: '• Craft First',
                  pill: 'soft-pill-indigo',
                },
                {
                  title: 'Async & Remote-Friendly Workflow',
                  desc: 'Clear sprint specs, flexible hours, and zero redundant status meetings.',
                  badge: '• Remote / NCR',
                  pill: 'soft-pill-sky',
                },
                {
                  title: 'Transparent Compensation & Bonuses',
                  desc: 'Competitive monthly retainers or full-time pay plus sprint delivery bonuses.',
                  badge: '• On-Time Pay',
                  pill: 'soft-pill-mint',
                },
              ].map((perk) => (
                <div
                  key={perk.title}
                  className={`${perk.pill} rounded-[18px] p-4 flex items-start justify-between gap-3`}
                >
                  <div className="space-y-1">
                    <div className="text-[14px] font-bold">{perk.title}</div>
                    <p className="text-[12px] opacity-90 leading-relaxed text-white">{perk.desc}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white text-[#171A24] text-[11px] font-bold shrink-0">
                    {perk.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageHeroBanner>

      {/* =====================================================================
          2. OPEN ROLES DIRECTORY WITH RECESSED DEPARTMENT FILTER TRACK
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24" id="open-positions">
        <div className="bento-surface p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="section-eyebrow block">Open Roles</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24]">
                Current opportunities at SamaXon.
              </h2>
            </div>

            {/* Department Filter Pill Bar (only departments with open roles) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {availableDepts.map((dept) => {
                const active = activeDept === dept.value;
                const count =
                  dept.value === 'all'
                    ? allOpenJobs.length
                    : allOpenJobs.filter((j) => j.department === dept.value).length;
                return (
                  <button
                    key={dept.value}
                    type="button"
                    onClick={() => setActiveDept(dept.value)}
                    className={`px-4 py-2 rounded-full text-[12.5px] font-semibold transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer ${
                      active
                        ? 'soft-inset-active text-[#171A24]'
                        : 'soft-pill text-[#5B6475] hover:text-[#171A24]'
                    }`}
                  >
                    {`${dept.label} (${count})`}
                  </button>
                );
              })}
            </div>
          </div>

          {openJobs.length === 0 ? (
            <div className="soft-card p-10 text-center space-y-3">
              <div className="text-lg font-bold text-[#171A24]">
                No open roles in this specific department right now.
              </div>
              <p className="text-[14px] text-[#5B6475] max-w-md mx-auto">
                We are always happy to meet talented builders. Switch to &ldquo;All Open Roles&rdquo; or submit a general application below.
              </p>
              <button
                type="button"
                onClick={() => setActiveDept('all')}
                className="soft-pill px-5 py-2.5 text-[13px] cursor-pointer"
              >
                Show All Open Roles
              </button>
            </div>
          ) : (
            <div className={`grid grid-cols-1 gap-6 ${openJobs.length === 1 ? '' : 'md:grid-cols-2'}`}>
              {openJobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                return (
                  <div
                    key={job.id}
                    className={`soft-card soft-card-hover p-6 sm:p-7 flex flex-col justify-between space-y-6 ${
                      isSelected ? 'ring-2 ring-[#5146D6]/35' : ''
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="soft-pill-indigo px-3 py-1 rounded-full text-[11.5px] font-semibold">
                          {job.department}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#5B6475]">
                            {job.type}
                          </span>
                          <span className="soft-pill-inset px-3 py-1 text-[11.5px] font-semibold text-[#171A24]">
                            {job.location}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-xl font-bold text-[#171A24]">{job.title}</h3>
                        <p className="text-[14px] text-[#5B6475] leading-relaxed">
                          {job.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 p-3.5 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.05]">
                        <div>
                          <span className="text-[11px] font-semibold text-[#8C96A8] block">
                            Experience
                          </span>
                          <span className="text-[13.5px] font-bold text-[#171A24]">
                            {job.experienceLevel}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-[#8C96A8] block">
                            Compensation
                          </span>
                          <span className="text-[13.5px] font-bold text-[#10B981]">
                            {job.salaryRange}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[12px] font-semibold text-[#8C96A8] block">
                          Key Requirements
                        </span>
                        <ul className="space-y-1.5">
                          {job.requirements.map((req) => (
                            <li
                              key={req}
                              className="flex items-start gap-2 text-[13px] text-[#171A24]"
                            >
                              <CheckCircle2
                                className="w-4 h-4 text-[#5146D6] shrink-0 mt-0.5"
                                strokeWidth={1.9}
                              />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectRoleToApply(job)}
                      className="soft-cta-dark w-full py-3 text-[13.5px] cursor-pointer"
                    >
                      <span>Apply for {job.title}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          3. CANDIDATE APPLICATION QUESTIONNAIRE & PDF RESUME DROPZONE
         ===================================================================== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-24" id="application-form" ref={formRef}>
        <div className="bento-surface p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-5">
            <div className="space-y-1">
              <span className="section-eyebrow block">Candidate Application</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171A24]">
                {selectedJob ? `Apply for ${selectedJob.title}` : 'Submit Your Builder Profile'}
              </h2>
              <p className="text-[14px] text-[#5B6475]">
                Share links to real things you have built or designed. We review every portfolio personally.
              </p>
            </div>

            {selectedJob && (
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="soft-pill px-3.5 py-1.5 text-[12px] self-start cursor-pointer"
              >
                <span>Switch Role</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {applicationSubmitted ? (
            <SuccessRewardCard
              badge="Builder Profile Logged"
              title="Application received!"
              subtitle={
                applyMode === 'resume'
                  ? 'Thank you! Your resume has been logged for our team review. If your profile aligns with our current sprint needs, we will reach out using the contact details in your CV within 3–5 business days.'
                  : `Thank you, ${formData.fullName}. Your portfolio and resume have been logged for our team review. If your work aligns with our current sprint needs, we will reach out within 3–5 business days.`
              }
              metadataItems={[
                {
                  label: 'Role Applied',
                  value: formData.positionApplied || selectedJob?.title || 'Builder Application',
                },
                { label: 'Experience Tier', value: formData.experienceYears },
              ]}
              secondaryAction={{
                label: 'Submit Another Application',
                onClick: () => {
                  setApplicationSubmitted(false);
                  setSendButtonState('idle');
                  setRawResumeFile(null);
                  setFormData({
                    fullName: '',
                    email: '',
                    phone: '',
                    city: '',
                    positionApplied: '',
                    department: 'Development',
                    experienceYears: '2-4 Years',
                    currentRole: '',
                    skills: '',
                    portfolioUrl: '',
                    linkedinUrl: '',
                    expectedSalary: '',
                    whyJoin: '',
                    resumeFileName: '',
                    resumeBase64: '',
                  });
                },
              }}
            />
          ) : (
            <form onSubmit={handleSubmitApplication} noValidate className="space-y-5">
              {formError && (
                <div className="p-3.5 rounded-[14px] bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-medium space-y-2">
                  <p>{formError}</p>
                  {submitFailed && (
                    <a
                      href={getWhatsAppInquiryUrl(
                        `Hello SamaXon, I tried to apply on the Careers page${formData.positionApplied ? ` for ${formData.positionApplied}` : ''} but it did not save.${formData.fullName ? ` My name is ${formData.fullName}.` : ''} I will share my CV here.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#5146D6] hover:underline"
                    >
                      <span>Send your CV on WhatsApp instead</span>
                    </a>
                  )}
                </div>
              )}

              {/* Apply mode toggle: full form OR resume-only */}
              <div
                role="tablist"
                aria-label="How would you like to apply?"
                className="grid grid-cols-2 gap-1.5 p-1.5 rounded-[18px] bg-[#E9ECF1] border border-slate-900/[0.06] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.05)]"
              >
                {(
                  [
                    { id: 'form', title: 'Fill the Form', sub: 'Details + optional CV' },
                    { id: 'resume', title: 'Resume Only', sub: 'Just upload your PDF' },
                  ] as const
                ).map((tab) => {
                  const active = applyMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setApplyMode(tab.id);
                        setFormError('');
                      }}
                      className={`px-3 py-2.5 rounded-[14px] text-center cursor-pointer transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.98] ${
                        active
                          ? 'bg-[linear-gradient(135deg,#6C60EB,#5146D6)] text-white shadow-[0_10px_22px_-8px_rgba(81,70,214,0.55)]'
                          : 'text-[#5B6475] hover:bg-white/70 hover:text-[#171A24]'
                      }`}
                    >
                      <span className="block text-[13px] font-bold leading-tight">{tab.title}</span>
                      <span className={`block text-[11px] leading-tight mt-0.5 ${active ? 'text-white/85' : 'text-[#8C96A8]'}`}>
                        {tab.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {applyMode === 'resume' ? (
                <div className="space-y-4">
                  <p className="text-[13px] text-[#5B6475] leading-relaxed">
                    No form, no details — just drop your PDF resume below and hit submit.
                    We will read your name and contact details from your CV.
                  </p>
                  <CustomDropzone
                    accept="application/pdf"
                    maxSizeMB={4}
                    label="Your Resume / CV (PDF, Max 4MB)"
                    sublabel="Drag & drop your PDF resume here, or click to browse"
                    selectedFile={rawResumeFile}
                    onFilesSelected={(files) => {
                      if (files[0]) processSelectedFile(files[0]);
                    }}
                    onClear={() => {
                      setRawResumeFile(null);
                      setFormData((prev) => ({ ...prev, resumeFileName: '', resumeBase64: '' }));
                    }}
                  />
                  <div className="pt-1">
                    <SendButton
                      type="submit"
                      state={sendButtonState}
                      idleText="Submit Resume"
                      processingText="Uploading Resume..."
                      successText="Resume Logged!"
                      errorText="Please Add Your PDF"
                      size="lg"
                      fullWidth
                    />
                  </div>
                </div>
              ) : (
              <>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cand-name" className="text-[13px] font-semibold text-[#171A24] block">
                    Full Name *
                  </label>
                  <input
                    id="cand-name"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => {
                      if (formError) setFormError('');
                      if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: false }));
                      setFormData({ ...formData, fullName: e.target.value });
                    }}
                    placeholder="e.g. Aayush Sharma"
                    className={`soft-input ${fieldErrors.fullName ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-email" className="text-[13px] font-semibold text-[#171A24] block">
                    Email Address *
                  </label>
                  <input
                    id="cand-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      if (formError) setFormError('');
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: false }));
                      setFormData({ ...formData, email: e.target.value });
                    }}
                    placeholder="you@example.com"
                    className={`soft-input ${fieldErrors.email ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-phone" className="text-[13px] font-semibold text-[#171A24] block">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    id="cand-phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => {
                      if (formError) setFormError('');
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: false }));
                      setFormData({ ...formData, phone: e.target.value });
                    }}
                    placeholder="+91 98765 43210"
                    className={`soft-input ${fieldErrors.phone ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-city" className="text-[13px] font-semibold text-[#171A24] block">
                    Current City *
                  </label>
                  <input
                    id="cand-city"
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => {
                      if (fieldErrors.city) setFieldErrors((p) => ({ ...p, city: false }));
                      setFormData({ ...formData, city: e.target.value });
                    }}
                    placeholder="e.g. Noida, Delhi, Bangalore"
                    className={`soft-input ${fieldErrors.city ? '!border-rose-400 !ring-2 !ring-rose-200' : ''}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <CustomSelect
                    id="cand-role"
                    label="Role Applying For"
                    required
                    value={formData.positionApplied || selectedJob?.title || (allOpenJobs[0]?.title ?? 'General Application')}
                    onChange={(val) => setFormData({ ...formData, positionApplied: String(val) })}
                    options={[
                      ...allOpenJobs.map((j) => ({ value: j.title, label: j.title })),
                      { value: 'General Application', label: 'General Application (Future Roles)' },
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <CustomSelect
                    label="Years of Experience"
                    value={formData.experienceYears}
                    onChange={(val) => setFormData({ ...formData, experienceYears: val })}
                    options={[
                      { value: '0-1 Years', label: '0–1 Years (Strong Portfolio)' },
                      { value: '1-2 Years', label: '1–2 Years' },
                      { value: '2-4 Years', label: '2–4 Years' },
                      { value: '4-7 Years', label: '4–7 Years' },
                      { value: '7+ Years', label: '7+ Years (Lead / Principal)' },
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-portfolio" className="text-[13px] font-semibold text-[#171A24] block">
                    GitHub / Live Portfolio / Figma URL *
                  </label>
                  <input
                    id="cand-portfolio"
                    type="text"
                    required
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    placeholder="https://github.com/yourhandle"
                    className="soft-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-salary" className="text-[13px] font-semibold text-[#171A24] block">
                    Expected Monthly Compensation (INR)
                  </label>
                  <input
                    id="cand-salary"
                    type="text"
                    value={formData.expectedSalary}
                    onChange={(e) => setFormData({ ...formData, expectedSalary: e.target.value })}
                    placeholder="e.g. ₹65,000 / mo"
                    className="soft-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cand-skills" className="text-[13px] font-semibold text-[#171A24] block">
                  Core Stack &amp; Tools (Comma Separated) *
                </label>
                <input
                  id="cand-skills"
                  type="text"
                  required
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="React, TypeScript, Tailwind CSS, Node.js, Figma, Technical SEO..."
                  className="soft-input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cand-why" className="text-[13px] font-semibold text-[#171A24] block">
                  Tell us about the best project you have shipped recently *
                </label>
                <textarea
                  id="cand-why"
                  rows={3}
                  required
                  value={formData.whyJoin}
                  onChange={(e) => setFormData({ ...formData, whyJoin: e.target.value })}
                  placeholder="Share what you built, your specific technical or design contribution, and the live link if available..."
                  className="soft-input resize-none"
                />
              </div>

              {/* Tactile Soft-3D PDF Resume Dropzone — Single Clean Header */}
              <div className="space-y-1.5">
                <CustomDropzone
                  accept="application/pdf"
                  maxSizeMB={4}
                  label="Resume / CV (PDF, Max 4MB — Optional if portfolio link provided)"
                  sublabel="Drag & drop your PDF resume here, or click to browse"
                  selectedFile={rawResumeFile}
                  onFilesSelected={(files) => {
                    if (files[0]) processSelectedFile(files[0]);
                  }}
                  onClear={() => {
                    setRawResumeFile(null);
                    setFormData((prev) => ({
                      ...prev,
                      resumeFileName: '',
                      resumeBase64: '',
                    }));
                  }}
                />
              </div>

              <div className="pt-2">
                <SendButton
                  type="submit"
                  state={sendButtonState}
                  idleText="Submit Builder Application"
                  processingText="Uploading Profile..."
                  successText="Application Logged!"
                  errorText="Please Check Required Fields"
                  size="lg"
                  fullWidth
                />
              </div>
              </>
              )}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
