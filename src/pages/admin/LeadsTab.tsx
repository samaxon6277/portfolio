import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, FileSpreadsheet, Eye, Trash2, Check,
  User, MessageSquare, Mail, Code2, X, EyeOff, Bell, Link2, Copy
} from 'lucide-react';
import { Lead } from '../../types';
import CustomSelect from '../../components/ui/CustomSelect';
import SlidingPillTrack from '../../components/ui/SlidingPillTrack';
import { useCustomUi } from '../../context/CustomUiContext';
import {
  classifyLeads,
  formatLeadAlertWhatsAppUrl,
  isAuditTicketRecord,
  setHiddenLeadId,
} from '../../utils/leadClassification';
import { getLocalLeadAlertConfig } from '../../utils/leadAlertConfig';

interface LeadsTabProps {
  leads: Lead[];
  onUpdateLead: (updatedLead: Lead) => void;
  onDeleteLead: (leadId: string) => void;
}

export default function LeadsTab({ leads, onUpdateLead, onDeleteLead }: LeadsTabProps) {
  const { showToast, showConfirm } = useCustomUi();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [cleanViewOnly, setCleanViewOnly] = useState(true);
  const [hiddenVersion, setHiddenVersion] = useState(0);
  const [showDemoGenerator, setShowDemoGenerator] = useState(false);
  const [demoClientName, setDemoClientName] = useState('');
  const [demoScope, setDemoScope] = useState('Website Demo');

  const buildClientDemoUrl = (name: string, scope: string) => {
    const slug = (name || 'your-business')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'client-demo';
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://samaxon.site';
    return `${base}/select-direction?client=${encodeURIComponent(slug)}&name=${encodeURIComponent((name || '').trim())}&scope=${encodeURIComponent(scope)}`;
  };

  const statusDisplayLabel = (status?: string) => {
    const s = (status || 'new').toLowerCase();
    if (s === 'new') return 'New';
    if (s === 'contacted') return 'Talked';
    if (s === 'negotiating') return 'Demo sent';
    if (s === 'won') return 'Won / Closed';
    if (s === 'lost') return 'Closed';
    return 'New';
  };

  const getLeadPriority = (lead: any) => lead.priority || 'medium';
  const getLeadNotes = (lead: any) => lead.internalNotes || '';

  // Audit tickets live in Admin → Audit Leads, never mixed with regular inquiries
  const nonAuditLeads = leads.filter(l => !isAuditTicketRecord(l));
  const classifications = React.useMemo(
    () => classifyLeads(nonAuditLeads),
    [leads, hiddenVersion]
  );

  const testOrDupCount = nonAuditLeads.filter(l => {
    const c = classifications.get(l.id);
    return c && (c.isTest || c.isDuplicate || c.isHidden);
  }).length;

  const visiblePool = cleanViewOnly
    ? nonAuditLeads.filter(l => {
        const c = classifications.get(l.id);
        return !c || (!c.isTest && !c.isDuplicate && !c.isHidden);
      })
    : nonAuditLeads;

  const totalCount = visiblePool.length;
  const newCount = visiblePool.filter(l => l.status === 'new').length;
  const contactedCount = visiblePool.filter(l => l.status === 'contacted').length;
  const negotiatingCount = visiblePool.filter(l => l.status === 'negotiating').length;
  const wonCount = visiblePool.filter(l => l.status === 'won').length;
  const lostCount = visiblePool.filter(l => l.status === 'lost').length;

  const alertDestination = getLocalLeadAlertConfig().destinationWhatsApp || '+91 80768 74034';

  const getWhatsAppLink = (phone: string, clientName: string, serviceNeeded?: string) => {
    const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
    const withCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const message = encodeURIComponent(
      `Namaste ${clientName} ji! Main SamaXon Digital Solutions se baat kar raha hoon. Aapki ${serviceNeeded || 'project'} inquiry mili thi. Kya hum 48-hour live demo ke baare mein 2 minute baat kar sakte hain?`
    );
    return `https://wa.me/${withCountry}?text=${message}`;
  };

  const getEmailLink = (email: string, clientName: string) => {
    const subject = encodeURIComponent(`Regarding your SamaXon Project Inquiry`);
    const body = encodeURIComponent(`Hi ${clientName},\n\nThank you for reaching out to SamaXon Digital Solutions regarding your project. We would love to discuss your requirements and 48-hour live demo.\n\nBest regards,\nSamaXon Digital Solutions`);
    return `mailto:${email}?subject=${subject}&body=${body}`;
  };

  const servicesList = [
    'All',
    'Web Development',
    'App Development',
    'Brand & UI/UX Identity',
    'Conversion Creative Systems',
    'AI & Workflow Automations',
    'Custom Telegram & WhatsApp Bots',
    'Admin & Operations Dashboards',
    'Technical SEO, AEO & Speed Optimization'
  ];

  const matchesNormalizedService = (raw: string | undefined, filter: string) => {
    if (filter === 'All') return true;
    const a = (raw || '').toLowerCase().trim();
    const f = filter.toLowerCase().trim();
    if (a === f || a.includes(f) || f.includes(a)) return true;
    if (f.includes('web') && (a.includes('website') || a.includes('starter') || a.includes('growth') || a.includes('landing'))) return true;
    if (f.includes('app') && a.includes('app')) return true;
    if (f.includes('seo') && (a.includes('seo') || a.includes('audit') || a.includes('speed'))) return true;
    if (f.includes('automation') && (a.includes('auto') || a.includes('bot') || a.includes('ai'))) return true;
    if (f.includes('brand') && (a.includes('brand') || a.includes('logo') || a.includes('design'))) return true;
    return false;
  };

  const statusesList = [
    { value: 'All', label: 'All Statuses' },
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Talked' },
    { value: 'negotiating', label: 'Demo sent' },
    { value: 'won', label: 'Won' },
    { value: 'lost', label: 'Closed' }
  ];
  const prioritiesList = ['All', 'low', 'medium', 'high', 'urgent'];

  const filteredLeads = visiblePool.filter(lead => {
    const matchesSearch = 
      (lead.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.businessName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.phone || '').includes(searchTerm) ||
      (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.city || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesService = matchesNormalizedService(lead.serviceNeeded, selectedService);
    const matchesStatus = selectedStatus === 'All' || (lead.status || 'new').toLowerCase() === selectedStatus;
    const matchesPriority = selectedPriority === 'All' || getLeadPriority(lead) === selectedPriority;

    return matchesSearch && matchesService && matchesStatus && matchesPriority;
  });

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Business', 'Phone', 'Email', 'City', 'Service', 'Problem', 'Timeline', 'Budget', 'Status', 'Priority', 'Notes', 'Created At'];
    const rows = filteredLeads.map(lead => [
      lead.id,
      `"${(lead.name || '').replace(/"/g, '""')}"`,
      `"${(lead.businessName || '').replace(/"/g, '""')}"`,
      `'${lead.phone}`,
      lead.email,
      lead.city,
      lead.serviceNeeded,
      `"${lead.currentProblem?.replace(/"/g, '""') || ''}"`,
      lead.desiredTimeline,
      `"${(lead.budgetRange || '').replace(/"/g, '""')}"`,
      lead.status,
      getLeadPriority(lead),
      `"${(getLeadNotes(lead) || '').replace(/"/g, '""')}"`,
      lead.createdAt
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `samaxon_leads_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Leads exported as CSV', 'success');
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLeads, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `samaxon_leads_export_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Leads exported as JSON', 'success');
  };

  const handleSaveDetail = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLead) {
      onUpdateLead(editingLead);
      setEditingLead(null);
      showToast('Lead details saved.', 'success');
    }
  };

  // Pillowy Soft-3D Status Badges: New (Sky), Contacted (Indigo), Qualified/Won (Mint), Follow-up (Amber), Closed (Muted Slate)
  const getStatusBadge = (status: string) => {
    switch ((status || 'new').toLowerCase()) {
      case 'new':
        return 'bg-[linear-gradient(135deg,#7CC4FA_0%,#38BDF8_100%)] text-sky-950 shadow-[0_4px_10px_-2px_rgba(56,189,248,0.28)]';
      case 'contacted':
        return 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_4px_10px_-2px_rgba(99,85,232,0.3)]';
      case 'negotiating':
        return 'bg-[linear-gradient(135deg,#FBBF24_0%,#F59E0B_100%)] text-amber-950 shadow-[0_4px_10px_-2px_rgba(245,158,11,0.28)]';
      case 'won':
        return 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_4px_10px_-2px_rgba(16,185,129,0.3)]';
      case 'lost':
        return 'bg-[#E9ECF1] text-[#5B6475]';
      default:
        return 'bg-[#E9ECF1] text-[#5B6475]';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch ((priority || 'medium').toLowerCase()) {
      case 'low':
        return 'bg-[#E9ECF1] text-[#5B6475]';
      case 'medium':
        return 'bg-sky-500/10 text-sky-700';
      case 'high':
        return 'bg-amber-500/15 text-amber-800 font-bold';
      case 'urgent':
        return 'bg-rose-500/15 text-rose-700 font-bold';
      default:
        return 'bg-[#E9ECF1] text-[#5B6475]';
    }
  };

  const stageTabs = [
    { id: 'All', label: 'All Inquiries', count: totalCount },
    { id: 'new', label: 'New', count: newCount },
    { id: 'contacted', label: 'Talked', count: contactedCount },
    { id: 'negotiating', label: 'Demo sent', count: negotiatingCount },
    { id: 'won', label: 'Won', count: wonCount },
    { id: 'lost', label: 'Closed', count: lostCount },
  ];

  return (
    <div className="space-y-5 text-left" id="leads-tab-manager">
      
      {/* Top Executive Bento Header */}
      <div className="bg-[#F6F7FA] border border-white/90 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#6355E8] tracking-tight block">Client Acquisition Pipeline</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171A24] tracking-tight mt-0.5">Client Inquiries & Briefs</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowDemoGenerator(prev => !prev)}
            className="px-4 py-2 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Demo Link Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setCleanViewOnly(prev => !prev)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
              cleanViewOnly
                ? 'bg-[#EEF2FF] text-[#4F46E5] border-indigo-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {cleanViewOnly ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>
              {cleanViewOnly
                ? `Clean View (${testOrDupCount} Test/Dup Hidden)`
                : `Showing All (incl. ${testOrDupCount} Test/Dup)`}
            </span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            aria-label="Export filtered records as CSV"
            className="px-4 py-2 rounded-full bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white text-xs font-semibold shadow-[0_10px_20px_-6px_rgba(16,185,129,0.35)] hover:-translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            aria-label="Export filtered records as JSON"
            className="px-4 py-2 rounded-full bg-white hover:bg-[#F6F7FA] border border-slate-900/[0.08] text-[#171A24] text-xs font-semibold shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* CLIENT DEMO LINK GENERATOR (D9) */}
      {showDemoGenerator && (
        <div className="bg-white border border-indigo-200 rounded-[24px] p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base text-[#171A24]">Client Named Demo Link Generator</h3>
              <p className="text-xs text-[#5B6475]">Type a client name to generate a personal preview link you can send on WhatsApp.</p>
            </div>
            <button type="button" onClick={() => setShowDemoGenerator(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              value={demoClientName}
              onChange={(e) => setDemoClientName(e.target.value)}
              placeholder="Client or Business Name (e.g. Sharma Dental)"
              className="s3d-input px-3.5 py-2.5 font-semibold"
            />
            <input
              type="text"
              value={demoScope}
              onChange={(e) => setDemoScope(e.target.value)}
              placeholder="Scope (e.g. Website Demo)"
              className="s3d-input px-3.5 py-2.5 font-semibold"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const url = buildClientDemoUrl(demoClientName, demoScope);
                  navigator.clipboard?.writeText(url);
                  showToast('Named client demo link copied!', 'success');
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#5146D6] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Demo Link
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Namaste ${demoClientName || 'ji'}! Aapka personalised ${demoScope} link ready hai: ${buildClientDemoUrl(demoClientName, demoScope)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold flex items-center justify-center gap-1.5 shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Share
              </a>
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F6F7FA] border border-slate-200 font-mono text-[11px] text-[#4F46E5] break-all">
            {buildClientDemoUrl(demoClientName, demoScope)}
          </div>
        </div>
      )}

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
        ariaLabel="Filter leads by stage"
        insetY={6}
        trackClassName="inline-flex w-fit max-w-full items-center gap-1.5 overflow-x-auto p-1.5 bg-[#E9ECF1] rounded-full border border-slate-900/[0.05] shadow-[inset_0_2px_4px_rgba(15,23,42,0.05)]"
        pillClassName="rounded-full bg-white shadow-[0_4px_12px_-2px_rgba(23,26,36,0.08)]"
        buttonClassName="px-4 py-2 rounded-full text-xs font-semibold gap-2"
        activeButtonClassName="text-[#171A24]"
        inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
      />

      {/* Filters & Search Bento Card */}
      <div className="bg-white border border-slate-900/[0.06] rounded-[24px] p-5 space-y-4 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-5 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#8C96A8]">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search by client name, company, phone, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#E9ECF1] focus:bg-white border border-slate-900/[0.06] focus:border-[#6355E8] text-xs font-semibold text-[#171A24] rounded-[14px] outline-none transition-all placeholder:text-[#8C96A8]"
            />
          </div>

          <div className="md:col-span-3">
            <CustomSelect
              value={selectedService}
              onChange={(val) => setSelectedService(String(val))}
              options={[
                { value: 'All', label: 'All Capabilities' },
                ...servicesList.slice(1).map(srv => ({ value: srv, label: srv }))
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <CustomSelect
              value={selectedStatus}
              onChange={(val) => setSelectedStatus(String(val))}
              options={statusesList}
            />
          </div>

          <div className="md:col-span-2">
            <CustomSelect
              value={selectedPriority}
              onChange={(val) => setSelectedPriority(String(val))}
              options={[
                { value: 'All', label: 'All Priorities' },
                ...prioritiesList.slice(1).map(pr => ({ value: pr, label: `${pr.charAt(0).toUpperCase() + pr.slice(1)} Priority` }))
              ]}
            />
          </div>
        </div>

        <div className="text-xs font-medium text-[#5B6475] flex items-center justify-between pt-1">
          <span className="tabular-nums">Showing {filteredLeads.length} matching inquiries</span>
          <button 
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedService('All');
              setSelectedStatus('All');
              setSelectedPriority('All');
            }} 
            className="text-[#6355E8] hover:underline font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Main Leads List / Table Bento */}
      <div className="bg-white border border-slate-900/[0.06] rounded-[26px] overflow-hidden shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
        
        {/* Mobile & Tablet Card Stack (< 768px) — ZERO Horizontal Clipping */}
        <div className="block md:hidden p-3.5 space-y-3">
          {filteredLeads.length === 0 ? (
            <div className="text-center py-10 px-4 text-[#5B6475] text-xs bg-[#F6F7FA] rounded-[18px] space-y-2.5">
              <p className="font-semibold text-sm text-[#171A24]">
                {cleanViewOnly && testOrDupCount > 0
                  ? `${testOrDupCount} inquiries are hidden by Clean View`
                  : 'No matching client inquiries found'}
              </p>
              <p className="max-w-sm mx-auto">
                {cleanViewOnly && testOrDupCount > 0
                  ? 'All stored records are currently flagged as test, duplicate, or hidden.'
                  : 'Try clearing your search or filters, or submit a test inquiry from the public contact page.'}
              </p>
              {cleanViewOnly && testOrDupCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCleanViewOnly(false)}
                  className="mt-1 px-4 py-2 rounded-full bg-[#5146D6] text-white text-xs font-semibold cursor-pointer"
                >
                  Show All {leads.length} Inquiries
                </button>
              )}
            </div>
          ) : (
            filteredLeads.map((lead) => {
              const priority = getLeadPriority(lead);
              const cls = classifications.get(lead.id);
              return (
                <div key={lead.id} className="bg-[#F6F7FA] border border-slate-900/[0.06] rounded-[20px] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-[#171A24] text-sm">{lead.name}</h4>
                        {cls?.isTest && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-mono font-bold uppercase">
                            TEST
                          </span>
                        )}
                        {cls?.isDuplicate && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-mono font-bold uppercase">
                            DUPLICATE
                          </span>
                        )}
                        {cls?.isHidden && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-mono font-bold uppercase">
                            HIDDEN
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5B6475] mt-0.5">{lead.businessName}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 text-[10px] font-mono uppercase rounded-full shrink-0 ${getPriorityBadge(priority)}`}>
                      {priority}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 bg-white border border-slate-900/[0.06] text-[#171A24] font-semibold rounded-full">
                      {lead.serviceNeeded}
                    </span>
                    {lead.city && (
                      <span className="text-[#5B6475]">
                        · {lead.city}
                      </span>
                    )}
                    <span className={`ml-auto px-3 py-0.5 font-semibold rounded-full text-[11px] ${getStatusBadge(lead.status)}`}>
                      {statusDisplayLabel(lead.status)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-900/[0.06]">
                    <div className="flex items-center gap-1.5">
                      {lead.phone && (
                        <a
                          href={getWhatsAppLink(lead.phone, lead.name, lead.serviceNeeded)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Reply in Hinglish on WhatsApp"
                          className="w-9 h-9 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 rounded-full flex items-center justify-center transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </a>
                      )}
                      {lead.email && (
                        <a
                          href={getEmailLink(lead.email, lead.name)}
                          aria-label="Send Client Email"
                          className="w-9 h-9 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 rounded-full flex items-center justify-center transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      )}
                      <a
                        href={formatLeadAlertWhatsAppUrl(alertDestination, {
                          type: (lead.serviceNeeded || '').toLowerCase().includes('partner') ? 'Partner' : 'Contact',
                          name: lead.name,
                          contact: lead.phone,
                          email: lead.email,
                          subject: lead.serviceNeeded,
                          notes: lead.message || lead.currentProblem,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Send 1-Tap WhatsApp Alert to Owner"
                        className="w-9 h-9 bg-indigo-500/10 hover:bg-indigo-500/20 text-[#6355E8] rounded-full flex items-center justify-center transition-colors"
                      >
                        <Bell className="w-4 h-4" />
                      </a>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingLead({ ...lead })}
                        className="px-3.5 py-1.5 bg-white hover:bg-[#E9ECF1] border border-slate-900/[0.08] text-[#171A24] rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#6355E8]" />
                        <span>Inspect</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Hide or restore lead"
                        onClick={() => {
                          const nextHidden = !cls?.isHidden;
                          setHiddenLeadId(lead.id, nextHidden);
                          setHiddenVersion(v => v + 1);
                          showToast(nextHidden ? 'Lead hidden from clean view.' : 'Lead restored to clean view.', 'info');
                        }}
                        className="w-9 h-9 bg-white hover:bg-amber-50 border border-slate-900/[0.06] text-[#5B6475] hover:text-amber-700 rounded-full flex items-center justify-center cursor-pointer"
                      >
                        {cls?.isHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete Lead"
                        onClick={() => {
                          showConfirm({
                            title: 'Delete Inquiry?',
                            message: `Permanently delete inquiry from ${lead.name}?`,
                            confirmText: 'Delete',
                            onConfirm: () => {
                              onDeleteLead(lead.id);
                              showToast(`Deleted inquiry from ${lead.name}.`, 'success');
                            }
                          });
                        }}
                        className="w-9 h-9 bg-white hover:bg-rose-50 border border-slate-900/[0.06] text-[#5B6475] hover:text-rose-600 rounded-full flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (>= 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead>
              <tr className="border-b border-slate-900/[0.06] bg-[#F6F7FA] text-[#5B6475] font-semibold">
                <th className="py-3.5 px-5">Client & Company</th>
                <th className="py-3.5 px-5">Requested Service</th>
                <th className="py-3.5 px-5">Location</th>
                <th className="py-3.5 px-5 text-center">Priority</th>
                <th className="py-3.5 px-5">Pipeline Stage</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.05]">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-14 px-6 text-[#5B6475]">
                    <div className="space-y-2.5 max-w-md mx-auto">
                      <p className="font-display font-bold text-base text-[#171A24]">
                        {cleanViewOnly && testOrDupCount > 0
                          ? `${testOrDupCount} inquiries are hidden by Clean View`
                          : 'No matching client inquiries found'}
                      </p>
                      <p className="text-xs text-[#5B6475]">
                        {cleanViewOnly && testOrDupCount > 0
                          ? 'Clean View filters out test, duplicate, and manually hidden submissions so only real prospects show here.'
                          : 'Adjust your search, priority, or stage filters — or new inquiries submitted via samaxon.site will appear here automatically.'}
                      </p>
                      {cleanViewOnly && testOrDupCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setCleanViewOnly(false)}
                          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5146D6] hover:brightness-105 text-white text-xs font-semibold cursor-pointer transition-all"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Show All {leads.length} Stored Inquiries
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const priority = getLeadPriority(lead);
                  const cls = classifications.get(lead.id);
                  return (
                    <tr key={lead.id} className="hover:bg-[#F6F7FA]/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-[#171A24] text-sm">{lead.name}</span>
                            {cls?.isTest && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-mono font-bold uppercase">
                                TEST
                              </span>
                            )}
                            {cls?.isDuplicate && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-mono font-bold uppercase">
                                DUPLICATE
                              </span>
                            )}
                            {cls?.isHidden && (
                              <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-mono font-bold uppercase">
                                HIDDEN
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#5B6475] mt-0.5">{lead.businessName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-3 py-1 bg-[#F6F7FA] border border-slate-900/[0.06] text-[#171A24] text-xs font-semibold rounded-full">
                          {lead.serviceNeeded}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#5B6475] font-medium">
                        {lead.city}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <span className={`px-2.5 py-0.5 text-[10px] font-mono uppercase rounded-full ${getPriorityBadge(priority)}`}>
                          {priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className={`px-3 py-1 text-[11px] font-semibold rounded-full inline-block ${getStatusBadge(lead.status)}`}>
                          {statusDisplayLabel(lead.status)}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {lead.phone && (
                            <a
                              href={getWhatsAppLink(lead.phone, lead.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Chat on WhatsApp"
                              className="w-8 h-8 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 rounded-full flex items-center justify-center transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {lead.email && (
                            <a
                              href={getEmailLink(lead.email, lead.name)}
                              aria-label="Send Client Email"
                              className="w-8 h-8 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 rounded-full flex items-center justify-center transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => setEditingLead({ ...lead })}
                            className="px-3.5 py-1.5 bg-[#F6F7FA] hover:bg-[#E9ECF1] border border-slate-900/[0.07] text-[#171A24] rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#6355E8]" />
                            <span>Inspect</span>
                          </button>

                          <a
                            href={formatLeadAlertWhatsAppUrl(alertDestination, {
                              type: (lead.serviceNeeded || '').toLowerCase().includes('partner') ? 'Partner' : 'Contact',
                              name: lead.name,
                              contact: lead.phone,
                              email: lead.email,
                              subject: lead.serviceNeeded,
                              notes: lead.message || lead.currentProblem,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Send 1-Tap WhatsApp Alert to Owner"
                            title="1-Tap WhatsApp Alert"
                            className="w-8 h-8 bg-indigo-500/10 hover:bg-indigo-500/20 text-[#6355E8] rounded-full flex items-center justify-center transition-colors"
                          >
                            <Bell className="w-3.5 h-3.5" />
                          </a>

                          <button
                            type="button"
                            aria-label="Hide or restore lead"
                            title={classifications.get(lead.id)?.isHidden ? 'Restore lead' : 'Soft-hide from clean view'}
                            onClick={() => {
                              const nextHidden = !classifications.get(lead.id)?.isHidden;
                              setHiddenLeadId(lead.id, nextHidden);
                              setHiddenVersion(v => v + 1);
                              showToast(nextHidden ? 'Lead hidden from clean view.' : 'Lead restored to clean view.', 'info');
                            }}
                            className="w-8 h-8 bg-[#F6F7FA] hover:bg-amber-50 text-[#5B6475] hover:text-amber-700 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                          >
                            {classifications.get(lead.id)?.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            type="button"
                            aria-label="Delete Lead"
                            onClick={() => {
                              showConfirm({
                                title: 'Delete Inquiry?',
                                message: `Permanently delete inquiry from ${lead.name}?`,
                                confirmText: 'Delete',
                                onConfirm: () => {
                                  onDeleteLead(lead.id);
                                  showToast(`Deleted inquiry from ${lead.name}.`, 'success');
                                }
                              });
                            }}
                            className="w-8 h-8 bg-[#F6F7FA] hover:bg-rose-50 text-[#5B6475] hover:text-rose-600 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Elevated Slide-Over Detail Drawer */}
      <AnimatePresence>
        {editingLead && (
          <div className="fixed inset-0 z-50 flex justify-end p-2 sm:p-4" id="lead-editor-drawer-overlay">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingLead(null)}
              className="absolute inset-0 bg-slate-950/35 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              data-lenis-prevent
              className="relative w-full max-w-xl bg-white rounded-[28px] border border-slate-900/[0.08] h-full shadow-[0_24px_64px_-12px_rgba(23,26,36,0.22)] flex flex-col justify-between overflow-y-auto"
              id="lead-editor-drawer"
            >
              <div>
                <div className="bg-[#F6F7FA] p-6 border-b border-slate-900/[0.06] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-[#6355E8] block">Client Inquiry Dossier</span>
                    <h3 className="font-display text-xl font-bold text-[#171A24] tracking-tight mt-0.5">{editingLead.name}</h3>
                    <p className="text-xs text-[#5B6475]">{editingLead.businessName} · {editingLead.city}</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setEditingLead(null)}
                    aria-label="Close drawer"
                    className="w-9 h-9 rounded-full bg-white hover:bg-[#E9ECF1] border border-slate-900/[0.06] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Direct Contact Channels */}
                  <div className="bg-[#F6F7FA] border border-slate-900/[0.06] rounded-[20px] p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] font-semibold text-[#5B6475] block">Email Address</span>
                        <a href={getEmailLink(editingLead.email, editingLead.name)} className="text-xs font-bold text-[#171A24] hover:text-[#6355E8] break-all block mt-0.5">
                          {editingLead.email}
                        </a>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#5B6475] block">WhatsApp / Phone</span>
                        <a href={getWhatsAppLink(editingLead.phone, editingLead.name)} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#6355E8] hover:underline block mt-0.5 tabular-nums">
                          {editingLead.phone}
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-900/[0.06]">
                      {editingLead.phone && (
                        <a
                          href={getWhatsAppLink(editingLead.phone, editingLead.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 px-3 rounded-full bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_8px_18px_-4px_rgba(16,185,129,0.35)]"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>WhatsApp Client</span>
                        </a>
                      )}
                      {editingLead.email && (
                        <a
                          href={getEmailLink(editingLead.email, editingLead.name)}
                          className="py-2.5 px-3 rounded-full bg-white border border-slate-900/[0.08] text-[#171A24] hover:bg-[#E9ECF1] text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#6355E8]" />
                          <span>Send Email</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Scope & Budget Diagnostics */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-[#171A24] border-b border-slate-900/[0.06] pb-2">Project Scope & Budget</h4>
                    
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="p-3 rounded-[16px] bg-[#F6F7FA]">
                        <span className="text-[11px] text-[#5B6475] block">Requested Service</span>
                        <span className="font-bold text-[#171A24] mt-0.5 block">{editingLead.serviceNeeded}</span>
                      </div>
                      <div className="p-3 rounded-[16px] bg-[#F6F7FA]">
                        <span className="text-[11px] text-[#5B6475] block">Target Timeline</span>
                        <span className="font-bold text-[#6355E8] mt-0.5 block">{editingLead.desiredTimeline}</span>
                      </div>
                      <div className="col-span-2 p-3 rounded-[16px] bg-[#F6F7FA]">
                        <span className="text-[11px] text-[#5B6475] block">Estimated Budget Range</span>
                        <span className="font-bold text-[#171A24] text-sm mt-0.5 block tabular-nums">
                          {(editingLead as any).estimated_min_price
                            ? `₹${(editingLead as any).estimated_min_price.toLocaleString('en-IN')} - ₹${((editingLead as any).estimated_max_price || 0).toLocaleString('en-IN')}`
                            : editingLead.budgetRange}
                        </span>
                      </div>
                    </div>

                    {editingLead.currentProblem && (
                      <div className="p-4 rounded-[18px] bg-[#F6F7FA] border border-slate-900/[0.05] space-y-1">
                        <span className="text-[11px] font-semibold text-[#5B6475] block">Client Problem Statement</span>
                        <p className="text-xs text-[#171A24] leading-relaxed">
                          {editingLead.currentProblem}
                        </p>
                      </div>
                    )}

                    {editingLead.message && (
                      <div className="p-4 rounded-[18px] bg-[#F6F7FA] border border-slate-900/[0.05] space-y-1">
                        <span className="text-[11px] font-semibold text-[#5B6475] block">Additional Notes</span>
                        <p className="text-xs text-[#171A24] leading-relaxed">
                          {editingLead.message}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Pipeline Controls */}
                  <div className="border-t border-slate-900/[0.06] pt-5 space-y-4">
                    <h4 className="text-xs font-bold text-[#171A24]">Pipeline Controls</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-[#5B6475] block mb-1.5">Priority</label>
                        <CustomSelect
                          value={getLeadPriority(editingLead)}
                          onChange={(val) => setEditingLead({ ...editingLead, ...{ priority: val } })}
                          options={prioritiesList.slice(1).map(pr => ({ value: pr, label: `${pr.charAt(0).toUpperCase() + pr.slice(1)} Priority` }))}
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-[#5B6475] block mb-1.5">Pipeline Status</label>
                        <CustomSelect
                          value={editingLead.status}
                          onChange={(val) => setEditingLead({ ...editingLead, status: val as any })}
                          options={statusesList.slice(1)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#5B6475] block mb-1.5">Internal Team Notes</label>
                      <textarea
                        data-lenis-prevent
                        value={getLeadNotes(editingLead)}
                        onChange={(e) => setEditingLead({ ...editingLead, ...{ internalNotes: e.target.value } })}
                        placeholder="Add discovery call notes, demo links, or follow-up dates..."
                        rows={4}
                        className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white border border-slate-900/[0.06] focus:border-[#6355E8] text-xs text-[#171A24] rounded-[16px] outline-none placeholder:text-[#8C96A8] leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#F6F7FA] border-t border-slate-900/[0.06] p-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="px-5 py-2.5 rounded-full bg-white hover:bg-[#E9ECF1] border border-slate-900/[0.08] text-[#5B6475] hover:text-[#171A24] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveDetail}
                  className="px-6 py-2.5 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold shadow-[0_10px_22px_-6px_rgba(99,85,232,0.4)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
