import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, Search, Mail, Phone, Check, X,
  ExternalLink, FileText, MessageSquare, Download, Code2
} from 'lucide-react';
import { JobApplication } from '../../types';
import CustomSelect from '../../components/ui/CustomSelect';
import SlidingPillTrack from '../../components/ui/SlidingPillTrack';
import { useCustomUi } from '../../context/CustomUiContext';

interface CareersTabProps {
  jobApplications: JobApplication[];
  onUpdateJobApplication: (updatedApp: JobApplication) => void;
  onDeleteJobApplication: (appId: string) => void;
}

export default function CareersTab({ 
  jobApplications = [], 
  onUpdateJobApplication, 
  onDeleteJobApplication 
}: CareersTabProps) {
  const { showConfirm, showToast } = useCustomUi();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [activeApp, setActiveApp] = useState<JobApplication | null>(null);

  const positionsList = [
    'All', 
    'Digital Growth Consultant',
    'Frontend React Engineer',
    'UI/UX Product Designer',
    'AI & Automation Engineer'
  ];

  const statusesList = [
    { value: 'All', label: 'All Statuses' },
    { value: 'New', label: 'New / Unreviewed' },
    { value: 'Shortlisted', label: 'Shortlisted' },
    { value: 'Interview Scheduled', label: 'Interview Scheduled' },
    { value: 'Hired', label: 'Hired' },
    { value: 'Rejected', label: 'Archived' }
  ];

  const totalApps = jobApplications.length;
  const newApps = jobApplications.filter(a => a.status === 'New').length;
  const shortlistedApps = jobApplications.filter(a => a.status === 'Shortlisted').length;
  const interviewScheduledApps = jobApplications.filter(a => a.status === 'Interview Scheduled').length;
  const hiredApps = jobApplications.filter(a => a.status === 'Hired').length;
  const rejectedApps = jobApplications.filter(a => a.status === 'Rejected').length;

  const getCandidateWhatsAppLink = (whatsappOrPhone: string, candidateName: string, position: string) => {
    const cleanPhone = (whatsappOrPhone || '').replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hi ${candidateName}, this is the SamaXon Talent Team regarding your application for the ${position || 'role'} position.`);
    return `https://wa.me/${cleanPhone}?text=${message}`;
  };

  const getCandidateInterviewEmailLink = (email: string, candidateName: string, position: string) => {
    const subject = encodeURIComponent(`Interview Invitation: ${position || 'Role'} at SamaXon`);
    const body = encodeURIComponent(`Dear ${candidateName},\n\nThank you for applying to SamaXon Digital Solutions. We reviewed your profile and would love to schedule an introductory conversation.\n\nPlease share your availability over the next few days.\n\nBest regards,\nSamaXon Digital Solutions\ncareers@samaxon.site`);
    return `mailto:${email}?subject=${subject}&body=${body}`;
  };

  const filteredApplications = jobApplications.filter(app => {
    const nameStr = app.full_name || '';
    const cityStr = app.city || '';
    const phoneStr = app.phone || '';
    const positionStr = app.position || '';
    const statusStr = app.status || 'New';

    const matchesSearch = 
      nameStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cityStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phoneStr.includes(searchTerm);
    
    const posLower = positionStr.toLowerCase();
    const selLower = selectedPosition.toLowerCase();
    const matchesPosition = selectedPosition === 'All' || posLower === selLower || posLower.includes(selLower) || selLower.includes(posLower);
    const matchesStatus = selectedStatus === 'All' || statusStr === selectedStatus;

    return matchesSearch && matchesPosition && matchesStatus;
  });

  React.useEffect(() => {
    if (activeApp && !filteredApplications.some(a => a.id === activeApp.id)) {
      setActiveApp(null);
    }
  }, [filteredApplications.length, searchTerm, selectedPosition, selectedStatus]);

  const isSafeExternalUrl = (url?: string) => {
    if (!url) return false;
    const trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/');
  };

  const handleUpdateStatus = (app: JobApplication, nextStatus: JobApplication['status']) => {
    onUpdateJobApplication({
      ...app,
      status: nextStatus
    });
    if (activeApp && activeApp.id === app.id) {
      setActiveApp({ ...app, status: nextStatus });
    }
  };

  // Pillowy Soft-3D Status Badges
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-[linear-gradient(135deg,#7CC4FA_0%,#38BDF8_100%)] text-sky-950 shadow-[0_4px_10px_-2px_rgba(56,189,248,0.28)]';
      case 'Shortlisted':
        return 'bg-[linear-gradient(135deg,#FBBF24_0%,#F59E0B_100%)] text-amber-950 shadow-[0_4px_10px_-2px_rgba(245,158,11,0.28)]';
      case 'Interview Scheduled':
        return 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_4px_10px_-2px_rgba(99,85,232,0.3)]';
      case 'Hired':
        return 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_4px_10px_-2px_rgba(16,185,129,0.3)]';
      case 'Rejected':
        return 'bg-[#E9ECF1] text-[#5B6475]';
      default:
        return 'bg-[#E9ECF1] text-[#5B6475]';
    }
  };

  const exportToCSV = () => {
    if (filteredApplications.length === 0) return;
    
    const headers = [
      'ID', 'Full Name', 'Gender', 'Age', 'City', 'Phone', 'WhatsApp', 'Email', 
      'Education', 'Experience', 'Languages', 'Position', 'Expected Salary', 
      'Why Hire', 'Voice Sample Link', 'Resume URL', 'Status', 'Created At'
    ];
    
    const rows = filteredApplications.map(app => [
      app.id,
      `"${(app.full_name || '').replace(/"/g, '""')}"`,
      app.gender || '',
      app.age || '',
      `"${(app.city || '').replace(/"/g, '""')}"`,
      `"${app.phone || ''}"`,
      `"${app.whatsapp || ''}"`,
      app.email || '',
      `"${(app.education || '').replace(/"/g, '""')}"`,
      `"${(app.experience || '').replace(/"/g, '""')}"`,
      `"${(app.languages || '').replace(/"/g, '""')}"`,
      `"${(app.position || '').replace(/"/g, '""')}"`,
      `"${(app.expected_salary || '').replace(/"/g, '""')}"`,
      `"${(app.why_hire || '').replace(/"/g, '""')}"`,
      app.voice_sample_link || '',
      app.resume_url || '',
      app.status || 'New',
      app.created_at || ''
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `samaxon_job_applications_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Candidates exported to CSV', 'success');
  };

  const exportToJSON = () => {
    if (filteredApplications.length === 0) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredApplications, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `samaxon_job_applications_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Candidates exported to JSON', 'success');
  };

  const stageTabs = [
    { id: 'All', label: 'All Applicants', count: totalApps },
    { id: 'New', label: 'New', count: newApps },
    { id: 'Shortlisted', label: 'Shortlisted', count: shortlistedApps },
    { id: 'Interview Scheduled', label: 'Interviewing', count: interviewScheduledApps },
    { id: 'Hired', label: 'Hired', count: hiredApps },
    { id: 'Rejected', label: 'Archived', count: rejectedApps },
  ];

  return (
    <div className="space-y-5 text-left" id="careers-tab-manager">
      
      {/* Top Executive Bento Header */}
      <div className="bg-[#F6F7FA] border border-white/90 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#6355E8] tracking-tight block">Talent & Hiring Pipeline</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171A24] tracking-tight mt-0.5">Job Applications</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={exportToCSV}
            disabled={filteredApplications.length === 0}
            className="px-4 py-2 rounded-full bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white disabled:opacity-40 transition-all text-xs font-semibold cursor-pointer flex items-center gap-1.5 shadow-[0_10px_20px_-6px_rgba(16,185,129,0.35)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={exportToJSON}
            disabled={filteredApplications.length === 0}
            className="px-4 py-2 rounded-full bg-white hover:bg-[#F6F7FA] border border-slate-900/[0.08] text-[#171A24] disabled:opacity-40 transition-all text-xs font-semibold cursor-pointer flex items-center gap-1.5 shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)]"
          >
            <Code2 className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Zero-Glitch Sliding Soft-3D Stage Filter Pill Bar */}
      <SlidingPillTrack
        items={stageTabs.map((stage) => {
          const isActive = selectedStatus === stage.id;
          return {
            id: stage.id,
            label: stage.label,
            badge: (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tabular-nums ${
                  isActive ? 'bg-[#6355E8] text-white' : 'bg-white/80 text-[#5B6475]'
                }`}
              >
                {stage.count}
              </span>
            ),
          };
        })}
        activeId={selectedStatus}
        onChange={setSelectedStatus}
        ariaLabel="Filter applicants by stage"
        insetY={6}
        trackClassName="inline-flex w-fit max-w-full items-center gap-1.5 overflow-x-auto p-1.5 bg-[#E9ECF1] rounded-full border border-slate-900/[0.05] shadow-[inset_0_2px_4px_rgba(15,23,42,0.05)]"
        pillClassName="rounded-full bg-white shadow-[0_4px_12px_-2px_rgba(23,26,36,0.08)]"
        buttonClassName="px-4 py-2 rounded-full text-xs font-semibold gap-2"
        activeButtonClassName="text-[#171A24]"
        inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
      />

      {/* Search and Filters Row */}
      <div className="bg-white border border-slate-900/[0.06] rounded-[24px] p-5 space-y-4 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-6 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#8C96A8]">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search applicants by name, phone, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#E9ECF1] focus:bg-white border border-slate-900/[0.06] focus:border-[#6355E8] text-xs font-semibold text-[#171A24] rounded-[14px] outline-none transition-all placeholder:text-[#8C96A8]"
            />
          </div>

          <div className="md:col-span-3">
            <CustomSelect
              value={selectedPosition}
              onChange={(val) => setSelectedPosition(String(val))}
              options={[
                { value: 'All', label: 'All Positions' },
                ...positionsList.slice(1).map(role => ({ value: role, label: role }))
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <CustomSelect
              value={selectedStatus}
              onChange={(val) => setSelectedStatus(String(val))}
              options={statusesList}
            />
          </div>
        </div>

        <div className="text-xs font-medium text-[#5B6475] flex items-center justify-between">
          <span className="tabular-nums">Showing {filteredApplications.length} matching candidates</span>
          <button 
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedPosition('All');
              setSelectedStatus('All');
            }} 
            className="text-[#6355E8] hover:underline font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Split Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Candidates Listing (Left) */}
        <div className="lg:col-span-6 space-y-3">
          {filteredApplications.length === 0 ? (
            <div className="bg-white border border-slate-900/[0.06] rounded-[24px] p-12 text-center text-[#5B6475] text-xs">
              No matching job applications found.
            </div>
          ) : (
            filteredApplications.map((app) => {
              const isSelected = activeApp?.id === app.id;
              return (
                <div 
                  key={app.id} 
                  onClick={() => setActiveApp(app)}
                  className={`bg-white border transition-all duration-200 rounded-[22px] p-5 cursor-pointer shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] hover:-translate-y-0.5 text-left ${
                    isSelected 
                      ? 'border-[#6355E8] ring-2 ring-[#6355E8]/20' 
                      : 'border-slate-900/[0.06] hover:border-[#6355E8]/40'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#171A24]">
                        {app.full_name}
                      </h4>
                      <span className="text-xs font-medium text-[#6355E8] block mt-0.5">
                        {app.position}
                      </span>
                    </div>
                    <span className={`px-3 py-0.5 text-[11px] font-semibold rounded-full ${getStatusStyle(app.status)}`}>
                      {app.status || 'New'}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-y-2 text-xs text-[#5B6475] border-t border-slate-900/[0.05] pt-3.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>City: <strong className="text-[#171A24]">{app.city}</strong></span>
                      <span>·</span>
                      <span className="tabular-nums">Age: <strong className="text-[#171A24]">{app.age}</strong></span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {new Date(app.created_at || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {(app.whatsapp || app.phone) && (
                        <a
                          href={getCandidateWhatsAppLink(app.whatsapp || app.phone, app.full_name, app.position)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="WhatsApp candidate"
                          className="w-8 h-8 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 rounded-full flex items-center justify-center transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {app.email && (
                        <a
                          href={getCandidateInterviewEmailLink(app.email, app.full_name, app.position)}
                          aria-label="Email candidate"
                          className="w-8 h-8 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 rounded-full flex items-center justify-center transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {isSafeExternalUrl(app.resume_url) && (
                        <a
                          href={app.resume_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open Resume PDF"
                          className="w-8 h-8 bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#171A24] rounded-full flex items-center justify-center transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Details Panel (Right) */}
        <div className="lg:col-span-6 bg-white border border-slate-900/[0.06] rounded-[26px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] overflow-hidden text-left">
          {activeApp ? (
            <div id="jobapp-details-panel">
              <div className="bg-[#F6F7FA] p-6 border-b border-slate-900/[0.06]">
                <span className="text-xs font-semibold text-[#6355E8] block">Candidate Profile</span>
                <h3 className="font-display text-xl font-bold text-[#171A24] tracking-tight mt-0.5">{activeApp.full_name}</h3>
                <p className="text-xs text-[#5B6475] mt-1">{activeApp.position} · {activeApp.city}</p>
                
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  <a 
                    href={getCandidateInterviewEmailLink(activeApp.email, activeApp.full_name, activeApp.position)}
                    className="px-4 py-2 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_8px_18px_-4px_rgba(99,85,232,0.38)] flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Invite to Interview</span>
                  </a>
                  <a 
                    href={getCandidateWhatsAppLink(activeApp?.whatsapp || activeApp?.phone, activeApp.full_name, activeApp.position)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.35)] flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a 
                    href={`tel:${activeApp.phone}`}
                    className="px-4 py-2 rounded-full bg-white border border-slate-900/[0.08] text-[#171A24] hover:bg-[#E9ECF1] flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#6355E8]" />
                    <span>Call</span>
                  </a>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* Resume block */}
                <div className="p-4 bg-[#F6F7FA] border border-slate-900/[0.05] rounded-[20px] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[14px] bg-[#6355E8]/10 flex items-center justify-center text-[#6355E8]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5B6475] block">Curriculum Vitae</span>
                      <p className="text-xs font-bold text-[#171A24]">Candidate Resume Document</p>
                    </div>
                  </div>
                  {activeApp.resume_url ? (
                    <a 
                      href={activeApp.resume_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 bg-white hover:bg-[#E9ECF1] text-[#171A24] text-xs font-semibold rounded-full border border-slate-900/[0.08] flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#6355E8]" />
                      <span>Open Resume</span>
                    </a>
                  ) : (
                    <span className="text-xs text-[#8C96A8] font-medium">No file attached</span>
                  )}
                </div>

                {/* Candidate stats grid */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 bg-[#F6F7FA] rounded-[16px]">
                    <span className="text-[11px] text-[#5B6475] block">Education</span>
                    <strong className="text-[#171A24] font-semibold mt-0.5 block">{activeApp.education}</strong>
                  </div>
                  <div className="p-3.5 bg-[#F6F7FA] rounded-[16px]">
                    <span className="text-[11px] text-[#5B6475] block">Languages</span>
                    <strong className="text-[#171A24] font-semibold mt-0.5 block">{activeApp.languages}</strong>
                  </div>
                  <div className="p-3.5 bg-[#F6F7FA] rounded-[16px]">
                    <span className="text-[11px] text-[#5B6475] block">Age &amp; Profile</span>
                    <strong className="text-[#171A24] font-semibold mt-0.5 block tabular-nums">{activeApp.gender} ({activeApp.age} yrs)</strong>
                  </div>
                  <div className="p-3.5 bg-[#F6F7FA] rounded-[16px]">
                    <span className="text-[11px] text-[#5B6475] block">Expected Compensation</span>
                    <strong className="text-emerald-700 font-semibold mt-0.5 block tabular-nums">{activeApp.expected_salary}</strong>
                  </div>
                </div>

                {activeApp.voice_sample_link && (
                  <div className="p-3.5 bg-[#6355E8]/5 border border-[#6355E8]/15 rounded-[16px]">
                    <span className="text-[11px] text-[#6355E8] block font-semibold">Voice / Portfolio Sample</span>
                    <a 
                      href={activeApp.voice_sample_link} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-xs font-bold text-[#171A24] hover:text-[#6355E8] mt-1 flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#6355E8]" />
                      <span>Open Candidate Sample Link</span>
                    </a>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-semibold text-[#5B6475] block">Experience Summary</span>
                    <p className="text-xs text-[#171A24] mt-1 p-3.5 bg-[#F6F7FA] rounded-[16px] leading-relaxed">
                      {activeApp.experience}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-[#5B6475] block">Candidate Pitch</span>
                    <p className="text-xs text-[#171A24] mt-1 p-3.5 bg-[#F6F7FA] rounded-[16px] leading-relaxed">
                      {activeApp.why_hire}
                    </p>
                  </div>
                </div>

                {/* Decision Controls */}
                <div className="border-t border-slate-900/[0.06] pt-5 space-y-4">
                  <span className="text-xs font-bold text-[#171A24] block">Hiring Stage Controls</span>
                  
                  <div className="flex flex-wrap gap-2">
                    {['New', 'Shortlisted', 'Interview Scheduled'].map((statusOption) => (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() => handleUpdateStatus(activeApp, statusOption as any)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          activeApp.status === statusOption
                            ? 'bg-[#6355E8] text-white shadow-[0_6px_14px_-4px_rgba(99,85,232,0.4)]'
                            : 'bg-[#E9ECF1] hover:bg-[#dfe3eb] text-[#171A24]'
                        }`}
                      >
                        {statusOption}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        showConfirm({
                          title: 'Mark Candidate Hired?',
                          message: `Confirm hiring "${activeApp.full_name}"?`,
                          confirmText: 'Confirm Hire',
                          onConfirm: () => {
                            handleUpdateStatus(activeApp, 'Hired');
                            showToast(`${activeApp.full_name} marked as Hired.`, 'success');
                          }
                        });
                      }}
                      className="px-4 py-2.5 rounded-full bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white text-xs font-semibold shadow-[0_10px_20px_-6px_rgba(16,185,129,0.35)] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Hired</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        showConfirm({
                          title: 'Archive Application?',
                          message: `Move "${activeApp.full_name}" to archived/rejected applications?`,
                          confirmText: 'Archive',
                          onConfirm: () => {
                            handleUpdateStatus(activeApp, 'Rejected');
                            showToast(`${activeApp.full_name} moved to Archived.`, 'info');
                          }
                        });
                      }}
                      className="px-4 py-2.5 rounded-full bg-[#E9ECF1] hover:bg-rose-50 text-[#5B6475] hover:text-rose-600 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                  </div>

                  <div className="bg-rose-50/60 rounded-[16px] p-3.5 border border-rose-200/70 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#5B6475] font-medium">Remove record permanently</span>
                    <button
                      type="button"
                      onClick={() => {
                        showConfirm({
                          title: 'Delete Application?',
                          message: `Permanently delete the application of "${activeApp.full_name}"?`,
                          confirmText: 'Delete',
                          onConfirm: () => {
                            onDeleteJobApplication(activeApp.id);
                            setActiveApp(null);
                            showToast('Application deleted.', 'success');
                          }
                        });
                      }}
                      className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Delete Application
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center px-8 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#F6F7FA] flex items-center justify-center text-[#6355E8]">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-sm text-[#171A24]">Select a Candidate</h4>
                <p className="text-xs text-[#5B6475] max-w-xs leading-relaxed">
                  Click any applicant on the left to review their resume, experience, compensation expectations, and hiring stage.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
